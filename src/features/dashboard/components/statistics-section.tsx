"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { StatisticsGrid, StatisticsGridSkeleton } from "@/features/dashboard/components/statistics-grid";
import { useDashboardStatistics } from "@/features/dashboard/hooks/use-dashboard-queries";

export function StatisticsSection() {
  const statisticsQuery = useDashboardStatistics();

  if (statisticsQuery.isPending) return <StatisticsGridSkeleton />;

  if (statisticsQuery.isError) {
    return (
      <div className="surface-card">
        <ErrorState
          error={statisticsQuery.error}
          title="تعذّر تحميل الإحصائيات"
          onRetry={() => void statisticsQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <StatisticsGrid stats={statisticsQuery.data} />
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] text-muted">
          تُخزَّن الإحصائيات مؤقتًا في الخادم لمدة 5 دقائق، لذلك قد لا تعكس التغييرات اللحظية.
        </p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void statisticsQuery.refetch()}
          disabled={statisticsQuery.isFetching}
        >
          <RefreshCw className={statisticsQuery.isFetching ? "animate-spin" : undefined} aria-hidden />
          تحديث
        </Button>
      </div>
    </div>
  );
}
