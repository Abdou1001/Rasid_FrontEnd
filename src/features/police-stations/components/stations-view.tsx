"use client";

import { useMemo, useState } from "react";
import { Building2, Plus, RotateCcw, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { SearchInput } from "@/components/shared/search-input";
import { TableSkeleton } from "@/components/shared/table-skeleton";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { StationFormDialog } from "@/features/police-stations/components/station-form-dialog";
import { StationsTable } from "@/features/police-stations/components/stations-table";
import {
  usePoliceStationsList,
  useTogglePoliceStationStatus,
} from "@/features/police-stations/hooks/use-police-stations";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useFiltersStore, type StationsFilterState } from "@/stores/filters-store";
import { readId } from "@/lib/utils";
import type { PoliceStation, PoliceStationListParams } from "@/types/entities";

const PAGE_SIZE = 10;

export function StationsView() {
  const filters = useFiltersStore((state) => state.stations);
  const page = useFiltersStore((state) => state.stationsPage);
  const setFilters = useFiltersStore((state) => state.setStationsFilters);
  const setPage = useFiltersStore((state) => state.setStationsPage);
  const resetFilters = useFiltersStore((state) => state.resetStationsFilters);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<PoliceStation | null>(null);
  const [toggleTarget, setToggleTarget] = useState<PoliceStation | null>(null);

  const debouncedSearch = useDebouncedValue(filters.search, 400);
  const debouncedArea = useDebouncedValue(filters.area, 400);
  const toggleMutation = useTogglePoliceStationStatus();

  const params = useMemo<PoliceStationListParams>(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
      area: debouncedArea.trim() || undefined,
      is_active: filters.status === "all" ? undefined : filters.status,
    }),
    [page, debouncedSearch, debouncedArea, filters.status],
  );

  const stationsQuery = usePoliceStationsList(params);
  const stations = stationsQuery.data?.items ?? [];
  const pagination = stationsQuery.data?.pagination;
  const hasActiveFilters =
    debouncedSearch.trim() !== "" || debouncedArea.trim() !== "" || filters.status !== "all";

  return (
    <div className="surface-card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-line p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-ink">مراكز وأقسام الشرطة</h2>
            <p className="text-xs text-muted">النشط والمعطّل في قائمة واحدة</p>
          </div>
          <Button
            size="sm"
            onClick={() => {
              setEditTarget(null);
              setFormOpen(true);
            }}
          >
            <Plus aria-hidden />
            إضافة مركز
          </Button>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <SearchInput
            value={filters.search}
            onChange={(search) => setFilters({ ...filters, search })}
            placeholder="بحث باسم المركز أو رقم الهاتف…"
            label="بحث في مراكز الشرطة"
          />

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="station-filter-area" className="text-[11px] text-muted">
                المنطقة
              </Label>
              <Input
                id="station-filter-area"
                value={filters.area}
                onChange={(event) => setFilters({ ...filters, area: event.target.value })}
                placeholder="عدن…"
                className="h-9 w-full sm:w-32"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="station-filter-status" className="text-[11px] text-muted">
                الحالة
              </Label>
              <Select
                value={filters.status}
                onValueChange={(status) =>
                  setFilters({ ...filters, status: status as StationsFilterState["status"] })
                }
              >
                <SelectTrigger id="station-filter-status" className="h-9 w-full sm:w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  <SelectItem value="true">نشط</SelectItem>
                  <SelectItem value="false">معطّل</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {hasActiveFilters ? (
              <Button
                variant="ghost"
                size="sm"
                className="col-span-2 h-9 sm:col-span-1"
                onClick={resetFilters}
              >
                <RotateCcw aria-hidden />
                مسح
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {stationsQuery.isPending ? (
        <TableSkeleton rows={PAGE_SIZE} columns={5} />
      ) : stationsQuery.isError ? (
        <ErrorState error={stationsQuery.error} onRetry={() => void stationsQuery.refetch()} />
      ) : stations.length === 0 ? (
        <EmptyState
          icon={hasActiveFilters ? Shield : Building2}
          title={hasActiveFilters ? "لا توجد مراكز مطابقة" : "لا توجد مراكز مسجلة"}
          description={
            hasActiveFilters
              ? "جرّب تعديل البحث أو الفلاتر."
              : "أضف أول مركز شرطة لتتمكن من إدارة بياناته وحالته."
          }
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                مسح الفلاتر
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={() => {
                  setEditTarget(null);
                  setFormOpen(true);
                }}
              >
                <Plus aria-hidden />
                إضافة مركز
              </Button>
            )
          }
        />
      ) : (
        <>
          <StationsTable
            stations={stations}
            onEdit={(station) => {
              setEditTarget(station);
              setFormOpen(true);
            }}
            onToggleStatus={setToggleTarget}
            isRefreshing={stationsQuery.isFetching && !stationsQuery.isPending}
          />

          {pagination ? (
            <Pagination
              pagination={pagination}
              onPageChange={setPage}
              disabled={stationsQuery.isFetching}
            />
          ) : null}
        </>
      )}

      {formOpen ? (
        <StationFormDialog
          key={readId(editTarget) ?? "new-station"}
          station={editTarget}
          onClose={() => setFormOpen(false)}
        />
      ) : null}

      <ConfirmDialog
        open={toggleTarget !== null}
        onOpenChange={(open) => (open ? undefined : setToggleTarget(null))}
        title={toggleTarget?.is_active ? "تعطيل مركز الشرطة" : "تفعيل مركز الشرطة"}
        destructive={Boolean(toggleTarget?.is_active)}
        description={
          <div className="space-y-2">
            <p>
              {toggleTarget?.is_active
                ? "لن يظهر المركز كجهة نشطة في التطبيق، ويمكن تفعيله لاحقًا."
                : "سيظهر المركز كجهة نشطة أمام المحلات."}
            </p>
            <p className="rounded-lg bg-app px-3 py-2 text-xs text-ink">
              {toggleTarget?.station_name}
            </p>
            <p className="text-[11px]">
              وفق التوثيق، هذا الـ endpoint يبدّل الحالة دون إرسال body.
            </p>
          </div>
        }
        confirmLabel={toggleTarget?.is_active ? "تأكيد التعطيل" : "تأكيد التفعيل"}
        pending={toggleMutation.isPending}
        onConfirm={async () => {
          if (!toggleTarget) return;
          await toggleMutation.mutateAsync({ id: readId(toggleTarget) ?? "" });
        }}
      />
    </div>
  );
}
