"use client";

import dynamic from "next/dynamic";
import { RefreshCw, Smartphone, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { MonthYearPicker } from "@/features/analytics/components/month-year-picker";
import { getMonthName } from "@/features/analytics/monthly-contract";
import { useMonthlyStatistics } from "@/hooks/dashboard/useMonthlyStatistics";
import { useFiltersStore } from "@/stores/filters-store";
import { cn, formatNumber } from "@/lib/utils";

// الرسم يُحمَّل ديناميكيًا لتقليل حجم الحزمة الأولية
const MonthlyChart = dynamic(() => import("@/features/analytics/components/monthly-chart"), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full" />,
});

export function MonthlyStatisticsSection() {
  const year = useFiltersStore((state) => state.analyticsYear);
  const month = useFiltersStore((state) => state.analyticsMonth);
  const setAnalyticsPeriod = useFiltersStore((state) => state.setAnalyticsPeriod);

  const monthlyQuery = useMonthlyStatistics(year, month);
  const stats = monthlyQuery.data;

  return (
    <Card>
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle>الإحصائيات الشهرية</CardTitle>
          <CardDescription>
            البلاغات المضافة والمحلات المسجلة خلال شهر {getMonthName(month)} {year}
          </CardDescription>
        </div>
        <MonthYearPicker
          year={year}
          month={month}
          onYearChange={(nextYear) => setAnalyticsPeriod(nextYear, month)}
          onMonthChange={(nextMonth) => setAnalyticsPeriod(year, nextMonth)}
          disabled={monthlyQuery.isFetching}
        />
      </CardHeader>

      <CardContent className="space-y-4">
        {monthlyQuery.isPending ? (
          <div className="space-y-3" aria-busy="true">
            <div className="grid gap-3 sm:grid-cols-2">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
            <Skeleton className="h-64 w-full" />
          </div>
        ) : monthlyQuery.isError ? (
          <ErrorState error={monthlyQuery.error} onRetry={() => void monthlyQuery.refetch()} />
        ) : stats ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <MetricTile
                label="بلاغات مضافة خلال الشهر"
                value={stats.phonesAdded}
                icon={Smartphone}
                tone="primary"
              />
              <MetricTile
                label="محلات مسجلة خلال الشهر"
                value={stats.usersAdded}
                icon={Store}
                tone="success"
              />
            </div>

            <MonthlyChart stats={stats} />
          </>
        ) : null}

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => void monthlyQuery.refetch()}
            disabled={monthlyQuery.isFetching}
          >
            <RefreshCw className={monthlyQuery.isFetching ? "animate-spin" : undefined} aria-hidden />
            تحديث
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function MetricTile({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: typeof Smartphone;
  tone: "primary" | "success";
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-line bg-app/60 px-4 py-3">
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p
          className={cn(
            "text-2xl font-extrabold",
            tone === "primary" ? "text-primary" : "text-success",
          )}
        >
          {formatNumber(value)}
        </p>
      </div>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-lg",
          tone === "primary" ? "bg-primary-50 text-primary" : "bg-success-soft text-success",
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
    </div>
  );
}
