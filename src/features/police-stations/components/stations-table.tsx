"use client";

import { useMemo } from "react";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Columns3, MoreHorizontal, PencilLine, Power } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AccountStatusBadge } from "@/components/shared/status-badge";
import { useTablePreferencesStore } from "@/stores/table-preferences-store";
import { cn, formatDate, readId } from "@/lib/utils";
import type { PoliceStation } from "@/types/entities";

interface StationsTableProps {
  stations: PoliceStation[];
  onEdit: (station: PoliceStation) => void;
  onToggleStatus: (station: PoliceStation) => void;
  isRefreshing?: boolean;
}

/**
 * جدول مراكز الشرطة المتجاوب باستخدام TanStack Table:
 * - على الجوال (< md): بطاقات مكدّسة واضحة بلا تمرير أفقي.
 * - على التابلت والحاسوب (≥ md): جدول مضغوط متوازن.
 */
export function StationsTable({
  stations,
  onEdit,
  onToggleStatus,
  isRefreshing = false,
}: StationsTableProps) {
  const columnVisibility = useTablePreferencesStore(
    (state) => state.columnVisibility.policeStations,
  );
  const setColumnVisibility = useTablePreferencesStore((state) => state.setColumnVisibility);

  const columns = useMemo<ColumnDef<PoliceStation>[]>(
    () => [
      {
        id: "station_name",
        header: "اسم المركز",
        enableHiding: false,
        cell: ({ row }) => (
          <span className="block max-w-[200px] truncate font-semibold text-ink">
            {row.original.station_name}
          </span>
        ),
      },
      {
        id: "area",
        header: "المنطقة",
        cell: ({ row }) => (
          <span className="block max-w-[140px] truncate text-sm">{row.original.area}</span>
        ),
      },
      {
        id: "phone_number",
        header: "رقم الهاتف",
        cell: ({ row }) => (
          <span className="ltr-nums whitespace-nowrap text-sm">{row.original.phone_number}</span>
        ),
      },
      {
        id: "address",
        header: "العنوان",
        cell: ({ row }) => (
          <span className="block max-w-[180px] truncate text-sm text-muted">
            {row.original.address || "—"}
          </span>
        ),
      },
      {
        id: "notes",
        header: "ملاحظات",
        cell: ({ row }) => (
          <span className="block max-w-[180px] truncate text-sm text-muted">
            {row.original.notes || "—"}
          </span>
        ),
      },
      {
        id: "status",
        header: "الحالة",
        cell: ({ row }) => <AccountStatusBadge active={Boolean(row.original.is_active)} />,
      },
      {
        id: "created_at",
        header: "تاريخ الإضافة",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted">
            {formatDate(row.original.created_at)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        enableHiding: false,
        cell: ({ row }) => (
          <div className="text-end">
            <StationActionsMenu
              station={row.original}
              onEdit={onEdit}
              onToggleStatus={onToggleStatus}
            />
          </div>
        ),
      },
    ],
    [onEdit, onToggleStatus],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- واجهة TanStack Table لا تُحفظ تلقائيًا بواسطة React Compiler، وهذا متوقع
  const table = useReactTable({
    data: stations,
    columns,
    getRowId: (row, index) => readId(row) ?? `station-row-${index}`,
    state: { columnVisibility },
    onColumnVisibilityChange: (updater) => setColumnVisibility("policeStations", updater),
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
  });

  return (
    <div>
      <div className="flex items-center justify-between gap-2 border-b border-line/60 px-3 py-2.5 sm:px-4">
        <p className="min-w-0 truncate text-[11px] text-muted">
          {isRefreshing ? "جارٍ تحديث النتائج…" : "المراكز النشطة والمعطلة وفق ما يعيده الخادم"}
        </p>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="hidden shrink-0 md:inline-flex">
              <Columns3 aria-hidden />
              الأعمدة
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-56">
            <p className="mb-2 text-xs font-semibold text-muted">إظهار الأعمدة</p>
            <div className="space-y-1.5">
              {table
                .getAllLeafColumns()
                .filter((column) => column.getCanHide())
                .map((column) => (
                  <label
                    key={column.id}
                    className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 text-sm hover:bg-app"
                  >
                    <Checkbox
                      checked={column.getIsVisible()}
                      onCheckedChange={(checked) => column.toggleVisibility(Boolean(checked))}
                    />
                    <span className="text-ink">{columnLabel(column.id)}</span>
                  </label>
                ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* عرض البطاقات على الجوال (< md) */}
      <div
        className={cn(
          "divide-y divide-line transition-opacity duration-150 md:hidden",
          isRefreshing && "opacity-60",
        )}
      >
        {stations.map((station, index) => {
          const id = readId(station) ?? `station-card-${index}`;
          return (
            <div key={id} className="space-y-1.5 p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{station.station_name}</p>
                  <p className="truncate text-[11px] text-muted">{station.area}</p>
                </div>
                <StationActionsMenu
                  station={station}
                  onEdit={onEdit}
                  onToggleStatus={onToggleStatus}
                />
              </div>
              {station.address ? (
                <p className="truncate text-xs text-muted">{station.address}</p>
              ) : null}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <AccountStatusBadge active={Boolean(station.is_active)} />
                <span className="ltr-nums text-xs text-ink">{station.phone_number}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* عرض الجدول على التابلت والحاسوب (≥ md) */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className={cn("transition-opacity duration-150", isRefreshing && "opacity-60")}>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function StationActionsMenu({
  station,
  onEdit,
  onToggleStatus,
}: {
  station: PoliceStation;
  onEdit: (station: PoliceStation) => void;
  onToggleStatus: (station: PoliceStation) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`إجراءات ${station.station_name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onEdit(station)}>
          <PencilLine aria-hidden />
          تعديل البيانات
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive={station.is_active} onSelect={() => onToggleStatus(station)}>
          <Power aria-hidden />
          {station.is_active ? "تعطيل المركز" : "تفعيل المركز"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function columnLabel(id: string): string {
  const labels: Record<string, string> = {
    area: "المنطقة",
    phone_number: "رقم الهاتف",
    address: "العنوان",
    notes: "ملاحظات",
    status: "الحالة",
    created_at: "تاريخ الإضافة",
  };
  return labels[id] ?? id;
}
