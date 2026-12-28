import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BarChart3, Shield, Store } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatisticsSection } from "@/features/dashboard/components/statistics-section";
import { MonthlyStatisticsSection } from "@/features/analytics/components/monthly-statistics-section";

export const metadata: Metadata = {
  title: "لوحة المؤشرات",
};

const QUICK_LINKS = [
  {
    href: "/reports",
    label: "إدارة البلاغات",
    description: "مراجعة كل البلاغات وتغيير الحالات",
    icon: BarChart3,
  },
  {
    href: "/shops",
    label: "إدارة المحلات",
    description: "إضافة محل، تفعيل أو إيقاف الحسابات",
    icon: Store,
  },
  {
    href: "/police-stations",
    label: "مراكز الشرطة",
    description: "إدارة الأقسام وحالاتها",
    icon: Shield,
  },
];

export default function DashboardHomePage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="لوحة المؤشرات"
        description="نظرة شاملة على البلاغات والمحلات ومراكز الشرطة في منصة راصد"
      />

      <StatisticsSection />
      <MonthlyStatisticsSection />

      <section className="grid gap-3 sm:grid-cols-3" aria-label="اختصارات">
        {QUICK_LINKS.map(({ href, label, description, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group surface-card flex items-center gap-3 p-4 transition-colors hover:border-secondary hover:bg-surface"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary">
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-ink">{label}</span>
              <span className="block truncate text-xs text-muted">{description}</span>
            </span>
            <ArrowLeft
              className="size-4 shrink-0 text-muted transition-transform group-hover:-translate-x-0.5"
              aria-hidden
            />
          </Link>
        ))}
      </section>
    </div>
  );
}
