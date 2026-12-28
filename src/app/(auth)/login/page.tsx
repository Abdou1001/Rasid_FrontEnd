import type { Metadata } from "next";
import { Suspense } from "react";
import { ShieldCheck, Smartphone, Store } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
};

const HIGHLIGHTS = [
  { icon: Smartphone, title: "بلاغات الهواتف", description: "متابعة كل البلاغات وحالاتها وصورها" },
  { icon: Store, title: "حسابات المحلات", description: "إضافة المحلات وتفعيلها وإيقافها" },
  { icon: ShieldCheck, title: "صلاحيات إدارية", description: "دخول مقتصر على حسابات الأدمن" },
];

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* لوحة الهوية — تظهر على الشاشات الكبيرة فقط */}
      <section className="relative hidden overflow-hidden bg-primary p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #AAC0E1 0, transparent 45%), radial-gradient(circle at 80% 70%, #AAC0E1 0, transparent 40%)",
          }}
        />
        <Logo variant="light" />

        <div className="relative space-y-6">
          <div className="space-y-3">
            <h1 className="text-3xl font-extrabold leading-snug">
              لوحة الإدارة
              <br />
              <span className="text-secondary">رصد · متابعة · تحقّق</span>
            </h1>
            <p className="max-w-sm text-sm leading-relaxed text-secondary">
              منصة راصد تربط محلات الهواتف بمراكز الشرطة لمتابعة البلاغات عن الأجهزة المفقودة
              والتحقق منها قبل الشراء أو الصيانة.
            </p>
          </div>

          <ul className="space-y-3">
            {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="space-y-0.5">
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-xs text-secondary">{description}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-secondary/80">
          راصد © {new Date().getFullYear()} — جميع الحقوق محفوظة
        </p>
      </section>

      {/* نموذج الدخول */}
      <section className="flex items-center justify-center bg-app px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex justify-center lg:hidden">
            <Logo />
          </div>

          <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
            <div className="mb-6 space-y-1.5 text-center">
              <h2 className="text-xl font-bold text-ink">تسجيل الدخول إلى لوحة الإدارة</h2>
              <p className="text-sm text-muted">أدخل بيانات حساب الأدمن للمتابعة</p>
            </div>

            <Suspense
              fallback={
                <div className="space-y-4" aria-busy="true">
                  <div className="h-16 animate-pulse rounded-lg bg-app" />
                  <div className="h-16 animate-pulse rounded-lg bg-app" />
                  <div className="h-11 animate-pulse rounded-lg bg-app" />
                </div>
              }
            >
              <LoginForm />
            </Suspense>
          </div>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
            بالدخول أنت توافق على سياسة الاستخدام. تُسجَّل العمليات الإدارية في سجل التدقيق.
          </p>
        </div>
      </section>
    </main>
  );
}
