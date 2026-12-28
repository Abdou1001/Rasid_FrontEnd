import { Loader2 } from "lucide-react";
import { Logo } from "@/components/brand/logo";

/** شاشة تحقق من الجلسة — تمنع وميض المحتوى قبل تأكيد الصلاحية. */
export function AuthLoadingScreen({ label = "جارٍ التحقق من الجلسة…" }: { label?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-app" role="status" aria-live="polite">
      <Logo />
      <span className="flex items-center gap-2 text-sm text-muted">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        {label}
      </span>
    </div>
  );
}
