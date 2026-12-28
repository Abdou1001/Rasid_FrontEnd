import {
  CheckCircle2,
  Radar,
  Smartphone,
  Store,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatNumber } from "@/lib/utils";
import type { DashboardStatistics } from "@/types/entities";

type Tone = "primary" | "success" | "warning" | "info";

interface StatDefinition {
  key: keyof DashboardStatistics;
  label: string;
  icon: LucideIcon;
  tone: Tone;
}

/** البطاقات الأربع المطابقة لاستجابة GET /dashboard/statistics الفعلية. */
export const STAT_DEFINITIONS: StatDefinition[] = [
  { key: "totalPhones", label: "إجمالي البلاغات", icon: Smartphone, tone: "primary" },
  { key: "lostPhones", label: "هواتف مفقودة", icon: Radar, tone: "warning" },
  { key: "foundPhones", label: "تم العثور عليها", icon: CheckCircle2, tone: "success" },
  { key: "totalUsers", label: "إجمالي المحلات", icon: Store, tone: "info" },
];

const TONE_STYLES: Record<Tone, { iconBg: string; iconColor: string }> = {
  primary: { iconBg: "bg-primary-50", iconColor: "text-primary" },
  success: { iconBg: "bg-success-soft", iconColor: "text-success" },
  warning: { iconBg: "bg-warning-soft", iconColor: "text-warning" },
  info: { iconBg: "bg-info-soft", iconColor: "text-info" },
};

export function StatisticsGrid({ stats }: { stats: DashboardStatistics }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {STAT_DEFINITIONS.map(({ key, label, icon: Icon, tone }) => {
        const styles = TONE_STYLES[tone];
        return (
          <Card key={key} className="p-4 transition-shadow hover:shadow-raised">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="text-xs font-medium text-muted">{label}</p>
                <p className="text-2xl font-extrabold tracking-tight text-ink">
                  {formatNumber(stats[key])}
                </p>
              </div>
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-lg",
                  styles.iconBg,
                )}
              >
                <Icon className={cn("size-5", styles.iconColor)} aria-hidden />
              </span>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export function StatisticsGridSkeleton() {
  return (
    <div
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
      aria-busy="true"
      aria-label="جارٍ تحميل الإحصائيات"
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-7 w-16" />
            </div>
            <Skeleton className="size-10 rounded-lg" />
          </div>
        </Card>
      ))}
    </div>
  );
}
