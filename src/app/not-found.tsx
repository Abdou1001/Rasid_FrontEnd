import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-app p-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-app text-muted ring-1 ring-line">
        <FileQuestion className="size-7" aria-hidden />
      </span>
      <div className="space-y-1">
        <h1 className="text-xl font-bold text-ink">الصفحة غير موجودة</h1>
        <p className="text-sm text-muted">الرابط الذي فتحته غير صحيح أو تم نقل الصفحة.</p>
      </div>
      <Button asChild variant="outline">
        <Link href="/">العودة إلى لوحة المؤشرات</Link>
      </Button>
    </main>
  );
}
