"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** حدّ الخطأ العام — لا يعرض تفاصيل تقنية للمستخدم. */
export default function GlobalErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-app p-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertTriangle className="size-7" aria-hidden />
      </span>
      <div className="space-y-1">
        <h1 className="text-lg font-bold text-ink">حدث خطأ غير متوقع</h1>
        <p className="max-w-md text-sm text-muted">
          تعذّر عرض هذه الصفحة. يمكنك إعادة المحاولة، وإن تكرّر الخطأ فأبلغ فريق الدعم.
        </p>
        {error.digest ? (
          <p className="ltr-nums text-[11px] text-muted/70">معرّف الخطأ: {error.digest}</p>
        ) : null}
      </div>
      <Button onClick={reset}>إعادة المحاولة</Button>
    </main>
  );
}
