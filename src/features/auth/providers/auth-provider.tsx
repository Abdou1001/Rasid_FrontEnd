"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AUTHENTICATED_EVENT, UNAUTHORIZED_EVENT } from "@/lib/api-client";
import { normalizeError } from "@/lib/errors";
import { queryKeys } from "@/lib/query-keys";
import { getMe, logout as logoutRequest } from "@/api/auth.api";
import { useFiltersStore } from "@/stores/filters-store";
import type { AdminAccount } from "@/types/entities";

export type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"
  | "forbidden"
  | "error";

interface AuthContextValue {
  status: AuthStatus;
  account: AdminAccount | null;
  error: unknown;
  refetch: () => void;
  signOut: () => Promise<void>;
  isSigningOut: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** مسارات لا تُفعّل فيها مصادقة تلقائية ولا تُحمى. */
const PUBLIC_PATHS = ["/login"];

/**
 * مزوّد مصادقة واحد للمصادقة:
 * - يقرأ الجلسة مرة واحدة من `GET /auth/me` (لا تكرار في كل مكوّن).
 * - لا يقرأ الـ HTTP-only Cookie من JavaScript.
 * - يرفض أي حساب لا يحمل `role === "admin"`.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [sessionExpired, setSessionExpired] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const forcedLogoutRef = useRef(false);

  const isPublicPath = PUBLIC_PATHS.some((path) => pathname?.startsWith(path));

  const meQuery = useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: ({ signal }) => getMe(signal),
    enabled: !isPublicPath && !sessionExpired,
    retry: false,
    staleTime: 5 * 60_000,
    gcTime: 10 * 60_000,
  });

  // عند أي 401 من أي طلب: تُفرَّغ الجلسة والكاش الخاص وتُوجَّه الواجهة إلى /login
  useEffect(() => {
    function handleUnauthorized() {
      setSessionExpired(true);
      queryClient.clear();
      useFiltersStore.getState().resetAll();
    }
    function handleAuthenticated() {
      // جلسة جديدة صالحة: يُعاد تفعيل التحقق ولا يبقى أثر 401 السابق
      forcedLogoutRef.current = false;
      setSessionExpired(false);
    }

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    window.addEventListener(AUTHENTICATED_EVENT, handleAuthenticated);
    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
      window.removeEventListener(AUTHENTICATED_EVENT, handleAuthenticated);
    };
  }, [queryClient]);

  const account = meQuery.data ?? null;
  const isAdmin = account?.role === "admin";

  // حساب بدور غير admin: لا يُسمح له بالبقاء، وتُمسح جلسته
  useEffect(() => {
    if (!account || isAdmin || forcedLogoutRef.current) return;
    forcedLogoutRef.current = true;
    void logoutRequest().catch(() => undefined);
  }, [account, isAdmin]);

  const signOut = useCallback(async () => {
    setIsSigningOut(true);
    try {
      await logoutRequest();
    } catch {
      // حتى لو فشل الطلب، تُمسح الحالة المحلية ولا تُعرض بيانات الإدارة
    } finally {
      setSessionExpired(true);
      queryClient.clear();
      useFiltersStore.getState().resetAll();
      setIsSigningOut(false);
      router.replace("/login");
      router.refresh();
    }
  }, [queryClient, router]);

  const errorInfo = useMemo(
    () => (meQuery.isError ? normalizeError(meQuery.error) : null),
    [meQuery.isError, meQuery.error],
  );

  const status = useMemo<AuthStatus>(() => {
    // الجلسة المؤكدة تسبق أي أثر سابق لانتهاء جلسة قديمة
    if (account) return isAdmin ? "authenticated" : "forbidden";

    if (errorInfo) {
      if (errorInfo.isUnauthorized) return "unauthenticated";
      if (errorInfo.isForbidden) return "forbidden";
      return "error";
    }

    if (sessionExpired) return "unauthenticated";
    if (meQuery.isPending) return "loading";

    return "unauthenticated";
  }, [sessionExpired, meQuery.isPending, errorInfo, account, isAdmin]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      account,
      error: meQuery.error,
      refetch: () => {
        setSessionExpired(false);
        forcedLogoutRef.current = false;
        void meQuery.refetch();
      },
      signOut,
      isSigningOut,
    }),
    [status, account, meQuery, signOut, isSigningOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth يجب أن يُستخدم داخل AuthProvider");
  }
  return context;
}

export const useAuth = useAuthContext;
