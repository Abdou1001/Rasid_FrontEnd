"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { changePassword } from "@/api/auth.api";
import { normalizeError } from "@/lib/errors";
import type { ChangeAdminPasswordPayload } from "@/types/entities";

/** PATCH /auth/change-password — تغيير كلمة مرور الأدمن الحالي (§2.5). */
export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangeAdminPasswordPayload) => changePassword(payload),
    onSuccess: () => {
      toast.success("تم تغيير كلمة المرور بنجاح");
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}
