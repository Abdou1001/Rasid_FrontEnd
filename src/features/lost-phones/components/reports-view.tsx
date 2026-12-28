"use client";

import { useMemo, useState } from "react";
import { Plus, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { ReportCreateDialog } from "@/features/lost-phones/components/report-create-dialog";
import { ReportsFilters } from "@/features/lost-phones/components/reports-filters";
import { ReportsTable } from "@/features/lost-phones/components/reports-table";
import { useReportsList } from "@/features/lost-phones/hooks/use-reports";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useFiltersStore } from "@/stores/filters-store";
import type { LostPhoneListParams } from "@/types/entities";

const PAGE_SIZE = 10;

export function ReportsView() {
  const filters = useFiltersStore((state) => state.reports);
  const page = useFiltersStore((state) => state.reportsPage);
  const setFilters = useFiltersStore((state) => state.setReportsFilters);
  const setPage = useFiltersStore((state) => state.setReportsPage);
  const resetFilters = useFiltersStore((state) => state.resetReportsFilters);
  const [createOpen, setCreateOpen] = useState(false);

  const debouncedSearch = useDebouncedValue(filters.search, 400);

  const params = useMemo<LostPhoneListParams>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
      status: filters.status === "all" ? undefined : filters.status,
      created_from: filters.createdFrom || undefined,
      created_to: filters.createdTo || undefined,
    }),
    [page, debouncedSearch, filters.status, filters.createdFrom, filters.createdTo],
  );

  const reportsQuery = useReportsList(params);
  const reports = reportsQuery.data?.items ?? [];
  const pagination = reportsQuery.data?.pagination;

  const hasActiveFilters =
    debouncedSearch.trim() !== "" ||
    filters.status !== "all" ||
    filters.createdFrom !== "" ||
    filters.createdTo !== "";

  return (
    <div className="surface-card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-ink">كل البلاغات</h2>
            <p className="text-xs text-muted">
              تشمل البلاغات المخفية والمنتهية والمحذوفة منطقيًا (endpoint إداري)
            </p>
          </div>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus aria-hidden />
            إضافة بلاغ
          </Button>
        </div>

        <ReportsFilters
          value={filters}
          onChange={setFilters}
          disabled={reportsQuery.isFetching && reportsQuery.isPending}
        />
      </div>

      {reportsQuery.isPending ? (
        <TableSkeleton rows={PAGE_SIZE} columns={6} />
      ) : reportsQuery.isError ? (
        <ErrorState error={reportsQuery.error} onRetry={() => void reportsQuery.refetch()} />
      ) : reports.length === 0 ? (
        <EmptyState
          icon={Smartphone}
          title={hasActiveFilters ? "لا توجد بلاغات مطابقة" : "لا توجد بلاغات"}
          description={
            hasActiveFilters
              ? "جرّب تغيير كلمة البحث أو الفلاتر."
              : "لم يُسجَّل أي بلاغ بعد. يمكنك إضافة بلاغ من زر «إضافة بلاغ»."
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                مسح الفلاتر
              </Button>
            ) : (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus aria-hidden />
                إضافة بلاغ
              </Button>
            )
          }
        />
      ) : (
        <>
          <ReportsTable
            reports={reports}
            isRefreshing={reportsQuery.isFetching && !reportsQuery.isPending}
          />
          {pagination ? (
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              disabled={reportsQuery.isFetching}
            />
          ) : null}
        </>
      )}

      <ReportCreateDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
