"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** حدّ خطأ داخل منطقة اللوحة — يحافظ على التخطيط بدل إسقاط الصفحة كلها. */
export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="surface-card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertTriangle className="size-6" aria-hidden />
      </span>
      <div className="space-y-1">
        <p className="font-semibold text-ink">تعذّر عرض هذا القسم</p>
        <p className="max-w-md text-sm text-muted">
          حدث خطأ أثناء تحميل المحتوى. أعد المحاولة أو انتقل إلى قسم آخر من القائمة.
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={reset}>
        إعادة المحاولة
      </Button>
    </div>
  );
}
