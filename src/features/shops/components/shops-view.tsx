"use client";

import { useMemo, useState } from "react";
import { Plus, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { CreateShopDialog } from "@/features/shops/components/create-shop-dialog";
import { ShopPasswordDialog } from "@/features/shops/components/shop-password-dialog";
import { ShopStatusDialog } from "@/features/shops/components/shop-status-dialog";
import { ShopsFilters } from "@/features/shops/components/shops-filters";
import { ShopsTable } from "@/features/shops/components/shops-table";
import { useShopsList } from "@/features/shops/hooks/use-shops";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useFiltersStore } from "@/stores/filters-store";
import type { Shop, ShopListParams } from "@/types/entities";

const PAGE_SIZE = 10;

export function ShopsView() {
  const filters = useFiltersStore((state) => state.shops);
  const page = useFiltersStore((state) => state.shopsPage);
  const setFilters = useFiltersStore((state) => state.setShopsFilters);
  const setPage = useFiltersStore((state) => state.setShopsPage);
  const resetFilters = useFiltersStore((state) => state.resetShopsFilters);
  const [createOpen, setCreateOpen] = useState(false);
  const [statusTarget, setStatusTarget] = useState<Shop | null>(null);
  const [passwordTarget, setPasswordTarget] = useState<Shop | null>(null);

  const debouncedSearch = useDebouncedValue(filters.search, 400);

  const params = useMemo<ShopListParams>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
      status: filters.status === "all" ? undefined : filters.status,
      role: filters.role === "all" ? undefined : filters.role,
      created_from: filters.createdFrom || undefined,
      created_to: filters.createdTo || undefined,
    }),
    [page, debouncedSearch, filters.status, filters.role, filters.createdFrom, filters.createdTo],
  );

  const shopsQuery = useShopsList(params);
  const shops = shopsQuery.data?.items ?? [];
  const pagination = shopsQuery.data?.pagination;

  const hasActiveFilters =
    debouncedSearch.trim() !== "" ||
    filters.status !== "all" ||
    filters.role !== "all" ||
    filters.createdFrom !== "" ||
    filters.createdTo !== "";

  return (
    <div className="surface-card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-ink">حسابات المحلات</h2>
            <p className="text-xs text-muted">بحث وفلترة وترقيم من الخادم</p>
          </div>
          <Button onClick={() => setCreateOpen(true)} size="sm">
            <Plus aria-hidden />
            إضافة محل
          </Button>
        </div>

        <ShopsFilters
          value={filters}
          onChange={setFilters}
          disabled={shopsQuery.isFetching && shopsQuery.isPending}
        />
      </div>

      {shopsQuery.isPending ? (
        <TableSkeleton rows={PAGE_SIZE} columns={7} />
      ) : shopsQuery.isError ? (
        <ErrorState error={shopsQuery.error} onRetry={() => void shopsQuery.refetch()} />
      ) : shops.length === 0 ? (
        <EmptyState
          icon={Store}
          title={hasActiveFilters ? "لا توجد نتائج مطابقة" : "لا توجد محلات مسجلة"}
          description={
            hasActiveFilters
              ? "جرّب تعديل كلمة البحث أو الفلاتر أو مسحها."
              : "ابدأ بإضافة أول محل من زر «إضافة محل»."
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                مسح الفلاتر
              </Button>
            ) : (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus aria-hidden />
                إضافة محل
              </Button>
            )
          }
        />
      ) : (
        <>
          <ShopsTable
            shops={shops}
            onToggleStatus={setStatusTarget}
            onChangePassword={setPasswordTarget}
            isRefreshing={shopsQuery.isFetching && !shopsQuery.isPending}
          />
          {pagination ? (
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              disabled={shopsQuery.isFetching}
            />
          ) : null}
        </>
      )}

      <CreateShopDialog open={createOpen} onOpenChange={setCreateOpen} />
      {statusTarget ? (
        <ShopStatusDialog shop={statusTarget} onClose={() => setStatusTarget(null)} />
      ) : null}
      {passwordTarget ? (
        <ShopPasswordDialog shop={passwordTarget} onClose={() => setPasswordTarget(null)} />
      ) : null}
    </div>
  );
}
