import type { Metadata } from "next";
import Link from "next/link";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";

export const metadata: Metadata = {
  title: "منع الوصول",
};

/** 403 — جلسة صالحة لكنها لا تحمل دور الأدمن. */
export default function ForbiddenPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-app p-6 text-center">
      <Logo />
      <div className="max-w-md space-y-3 rounded-2xl border border-line bg-white p-8 shadow-card">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-danger-soft text-danger">
          <ShieldX className="size-7" aria-hidden />
        </span>
        <h1 className="text-xl font-bold text-ink">لا تملك صلاحية الوصول</h1>
        <p className="text-sm leading-relaxed text-muted">
          هذه اللوحة مخصّصة لحسابات الإدارة فقط. الحساب الحالي لا يحمل دور
          <span className="font-semibold text-ink"> admin</span>، ولا يمكنه عرض بيانات الإدارة.
        </p>
        <div className="pt-2">
          <Button asChild>
            <Link href="/login">العودة إلى تسجيل الدخول</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
