"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { AuthLoadingScreen } from "@/features/auth/components/auth-loading-screen";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { normalizeError } from "@/lib/errors";

/**
 * حماية مسارات لوحة الإدارة على مستوى تجربة الاستخدام.
 * الحماية الحقيقية في الـ Backend؛ هذا يمنع عرض واجهة بلا جلسة صالحة.
 */
export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { status, account, error, refetch, signOut, isSigningOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [isSlow, setIsSlow] = useState(false);

  // شبكة أمان: لا تبقى الشاشة معلّقة إلى ما لا نهاية إن لم يصل رد التحقق
  useEffect(() => {
    if (status !== "loading") return;
    const timeout = setTimeout(() => setIsSlow(true), 10_000);
    return () => clearTimeout(timeout);
  }, [status]);

  useEffect(() => {
    if (status === "unauthenticated") {
      const next = pathname && pathname !== "/" ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
    }
    if (status === "forbidden") {
      router.replace("/forbidden");
    }
  }, [status, router, pathname]);

  if (status === "loading") {
    if (isSlow) {
      return (
        <div className="flex min-h-dvh items-center justify-center bg-app p-6">
          <div className="w-full max-w-md rounded-xl border border-line bg-white p-6 text-center shadow-card">
            <p className="font-semibold text-ink">تأخّر التحقق من الجلسة</p>
            <p className="mt-1 text-sm text-muted">
              لم يصل رد من الخادم في الوقت المتوقع. أعد المحاولة أو سجّل الدخول من جديد.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Button variant="outline" size="sm" onClick={refetch}>
                إعادة المحاولة
              </Button>
              <Button size="sm" asChild>
                <a href="/login">صفحة الدخول</a>
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return <AuthLoadingScreen />;
  }

  if (status === "unauthenticated" || status === "forbidden") {
    return <AuthLoadingScreen />;
  }

  if (status === "error") {
    const normalized = normalizeError(error);
    return (
      <div className="flex min-h-dvh items-center justify-center bg-app p-6">
        <div className="w-full max-w-md rounded-xl border border-line bg-white p-6 shadow-card">
          <ErrorState
            error={error}
            title={normalized.isNetworkError ? "تعذّر الاتصال بالخادم" : "تعذّر التحقق من الجلسة"}
            onRetry={refetch}
          />
          <div className="mt-2 flex justify-center">
            <Button variant="outline" size="sm" loading={isSigningOut} onClick={() => void signOut()}>
              <ShieldAlert aria-hidden />
              تسجيل الخروج
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!account) return <AuthLoadingScreen />;

  return <>{children}</>;
}
