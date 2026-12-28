"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { adminLogin, getMe, logout } from "@/api/auth.api";
import { AUTHENTICATED_EVENT } from "@/lib/api-client";
import { AppError, normalizeError } from "@/lib/errors";
import { queryKeys } from "@/lib/query-keys";
import type { AdminAccount } from "@/types/entities";
import type { LoginValues } from "@/features/auth/schemas/login-schema";

/**
 * تسجيل دخول الأدمن:
 * 1) POST /auth/admin-login (الخادم يضع Cookie HTTP-only)
 * 2) GET /auth/me للتأكد من الجلسة والدور
 * 3) إن لم يكن admin تُمسح الجلسة ويُرفض الدخول
 */
export function useAdminLogin() {
  const queryClient = useQueryClient();

  return useMutation<AdminAccount, AppError, LoginValues>({
    mutationFn: async (values) => {
      try {
        await adminLogin({ phone: values.phone.trim(), password: values.password });
      } catch (error) {
        throw normalizeError(error);
      }

      let account: AdminAccount;
      try {
        account = await getMe();
      } catch (error) {
        throw normalizeError(error);
      }

      if (account?.role !== "admin") {
        await logout().catch(() => undefined);
        throw new AppError({
          message: "هذا الحساب لا يملك صلاحية الدخول إلى لوحة الإدارة.",
          statusCode: 403,
        });
      }

      return account;
    },
    onSuccess: (account) => {
      queryClient.setQueryData(queryKeys.auth.me(), account);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(AUTHENTICATED_EVENT));
      }
    },
  });
}
