"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Columns3, ExternalLink, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReportFlags, ReportStatusBadge } from "@/components/shared/status-badge";
import { RemoteImage } from "@/components/shared/remote-image";
import { usePrefetchReport } from "@/hooks/lost-phones/useOneReport";
import { useTablePreferencesStore } from "@/stores/table-preferences-store";
import { cn, formatDate, getReportImages, readId } from "@/lib/utils";
import type { LostPhone } from "@/types/entities";

interface ReportsTableProps {
  reports: LostPhone[];
  isRefreshing?: boolean;
}

/**
 * جدول البلاغات المتجاوب باستخدام TanStack Table:
 * - على الجوال (< md): بطاقات مكدّسة واضحة بلا تمرير أفقي.
 * - على التابلت والحاسوب (≥ md): جدول مضغوط متوازن يتّسع مع الشريط الجانبي.
 */
export function ReportsTable({ reports, isRefreshing = false }: ReportsTableProps) {
  const columnVisibility = useTablePreferencesStore((state) => state.columnVisibility.reports);
  const setColumnVisibility = useTablePreferencesStore((state) => state.setColumnVisibility);
  const prefetchReport = usePrefetchReport();

  const columns = useMemo<ColumnDef<LostPhone>[]>(
    () => [
      {
        id: "device",
        header: "الجهاز",
        enableHiding: false,
        cell: ({ row }) => {
          const report = row.original;
          const id = readId(report) ?? "";
          const thumbnail = getReportImages(report)[0]?.url;
          const title = `${report.brand} ${report.model}`;
          return (
            <div className="flex min-w-0 max-w-[210px] items-center gap-2.5 xl:max-w-[260px]">
              <span className="relative size-9 shrink-0 overflow-hidden rounded-md border border-line bg-app">
                {thumbnail ? (
                  <RemoteImage src={thumbnail} alt={title} sizes="36px" />
                ) : (
                  <span className="flex size-full items-center justify-center text-muted">
                    <ImageOff className="size-4" aria-hidden />
                  </span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/reports/${id}`}
                  title={title}
                  onMouseEnter={() => prefetchReport(id)}
                  onFocus={() => prefetchReport(id)}
                  className="block truncate text-sm font-semibold text-ink hover:text-primary hover:underline"
                >
                  {title}
                </Link>
                <span className="block truncate text-[11px] text-muted">
                  {report.user?.shop_name ?? "—"}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        id: "imei",
        header: "IMEI",
        cell: ({ row }) => {
          const report = row.original;
          return (
            <div className="ltr-nums space-y-0.5 text-xs">
              <p className="text-ink">{report.imei || "—"}</p>
              {report.imei2 ? <p className="text-muted">{report.imei2}</p> : null}
            </div>
          );
        },
      },
      {
        id: "serial",
        header: "الرقم التسلسلي",
        cell: ({ row }) => (
          <span className="ltr-nums block max-w-[130px] truncate text-xs text-ink">
            {row.original.serial_number || "—"}
          </span>
        ),
      },
      {
        id: "color",
        header: "اللون / السعة",
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-ink">
            {[row.original.color, row.original.storage].filter(Boolean).join(" · ") || "—"}
          </span>
        ),
      },
      {
        id: "status",
        header: "الحالة",
        cell: ({ row }) => <ReportStatusBadge status={row.original.status} />,
      },
      {
        id: "flags",
        header: "مؤشرات",
        cell: ({ row }) => <ReportFlags report={row.original} />,
      },
      {
        id: "created_at",
        header: "تاريخ البلاغ",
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
        cell: ({ row }) => {
          const id = readId(row.original) ?? "";
          return (
            <div className="text-end">
              <Button variant="ghost" size="icon-sm" asChild aria-label="عرض التفاصيل">
                <Link
                  href={`/reports/${id}`}
                  onMouseEnter={() => prefetchReport(id)}
                  onFocus={() => prefetchReport(id)}
                >
                  <ExternalLink />
                </Link>
              </Button>
            </div>
          );
        },
      },
    ],
    [prefetchReport],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- واجهة TanStack Table لا تُحفظ تلقائيًا بواسطة React Compiler، وهذا متوقع
  const table = useReactTable({
    data: reports,
    columns,
    getRowId: (row, index) => readId(row) ?? `report-row-${index}`,
    state: { columnVisibility },
    onColumnVisibilityChange: (updater) => setColumnVisibility("reports", updater),
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
  });

  return (
    <div>
      {/* شريط أعلى الجدول — صف واحد متوازن على جميع المقاسات */}
      <div className="flex items-center justify-between gap-2 border-b border-line/60 px-3 py-2.5 sm:px-4">
        <p className="min-w-0 truncate text-[11px] text-muted">
          {isRefreshing ? "جارٍ تحديث النتائج…" : "الترتيب: الأحدث أولًا وفق ما يعيده الخادم"}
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
        {reports.map((report, index) => {
          const id = readId(report) ?? `report-card-${index}`;
          const thumbnail = getReportImages(report)[0]?.url;
          const title = `${report.brand} ${report.model}`;
          const specs = [report.color, report.storage].filter(Boolean).join(" · ");

          return (
            <Link
              key={id}
              href={`/reports/${id}`}
              onFocus={() => prefetchReport(id)}
              className="flex gap-3 p-3.5 transition-colors hover:bg-app/60"
            >
              <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-line bg-app">
                {thumbnail ? (
                  <RemoteImage src={thumbnail} alt={title} sizes="48px" />
                ) : (
                  <span className="flex size-full items-center justify-center text-muted">
                    <ImageOff className="size-4" aria-hidden />
                  </span>
                )}
              </span>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{title}</p>
                    <p className="truncate text-[11px] text-muted">
                      {report.user?.shop_name ?? "—"}
                    </p>
                  </div>
                  <ExternalLink className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <ReportStatusBadge status={report.status} />
                  <ReportFlags report={report} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-muted">
                  <span>{specs || (report.imei ? `IMEI: ${report.imei}` : "—")}</span>
                  <span className="whitespace-nowrap">{formatDate(report.created_at)}</span>
                </div>
              </div>
            </Link>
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

function columnLabel(id: string): string {
  const labels: Record<string, string> = {
    imei: "IMEI",
    serial: "الرقم التسلسلي",
    color: "اللون / السعة",
    status: "الحالة",
    flags: "المؤشرات",
    created_at: "تاريخ البلاغ",
  };
  return labels[id] ?? id;
}
