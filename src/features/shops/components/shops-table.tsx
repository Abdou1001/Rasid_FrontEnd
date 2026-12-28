"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Columns3, KeyRound, MoreHorizontal, Power, Store, UserRoundX } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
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
import { AccountStatusBadge, RoleBadge } from "@/components/shared/status-badge";
import { usePrefetchShop } from "@/hooks/users/useOneShop";
import { useTablePreferencesStore } from "@/stores/table-preferences-store";
import { cn, formatDate, readId } from "@/lib/utils";
import type { Shop } from "@/types/entities";

interface ShopsTableProps {
  shops: Shop[];
  onToggleStatus: (shop: Shop) => void;
  onChangePassword: (shop: Shop) => void;
  busyId?: string | null;
  isRefreshing?: boolean;
}

/**
 * جدول المحلات المتجاوب باستخدام TanStack Table:
 * - على الجوال (< md): بطاقات مكدّسة واضحة بلا تمرير أفقي.
 * - على التابلت والحاسوب (≥ md): جدول مضغوط متوازن.
 */
export function ShopsTable({
  shops,
  onToggleStatus,
  onChangePassword,
  busyId,
  isRefreshing = false,
}: ShopsTableProps) {
  const columnVisibility = useTablePreferencesStore((state) => state.columnVisibility.shops);
  const setColumnVisibility = useTablePreferencesStore((state) => state.setColumnVisibility);
  const prefetchShop = usePrefetchShop();

  const columns = useMemo<ColumnDef<Shop>[]>(
    () => [
      {
        id: "shop",
        header: "المحل",
        enableHiding: false,
        cell: ({ row }) => {
          const shop = row.original;
          const id = readId(shop) ?? "";
          return (
            <div className="flex min-w-0 max-w-[210px] items-center gap-2.5 xl:max-w-[250px]">
              <Avatar className="size-8 shrink-0 text-[11px]">
                <Store className="size-4" aria-hidden />
              </Avatar>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/shops/${id}`}
                  title={shop.shop_name}
                  onMouseEnter={() => prefetchShop(id)}
                  onFocus={() => prefetchShop(id)}
                  className="block truncate font-semibold text-ink hover:text-primary hover:underline"
                >
                  {shop.shop_name}
                </Link>
                <span className="block truncate text-[11px] text-muted">{shop.address ?? "—"}</span>
              </div>
            </div>
          );
        },
      },
      {
        id: "owner_name",
        header: "المالك",
        cell: ({ row }) => (
          <span className="block max-w-[140px] truncate text-sm">
            {row.original.owner_name ?? "—"}
          </span>
        ),
      },
      {
        id: "phone",
        header: "الهاتف",
        cell: ({ row }) => (
          <span className="ltr-nums whitespace-nowrap text-sm">{row.original.phone ?? "—"}</span>
        ),
      },
      {
        id: "area",
        header: "المنطقة",
        cell: ({ row }) => (
          <span className="block max-w-[130px] truncate text-sm">{row.original.area ?? "—"}</span>
        ),
      },
      {
        id: "status",
        header: "الحالة",
        cell: ({ row }) => <AccountStatusBadge active={Boolean(row.original.status)} />,
      },
      {
        id: "role",
        header: "الدور",
        cell: ({ row }) => <RoleBadge role={row.original.role} />,
      },
      {
        id: "created_at",
        header: "تاريخ الإنشاء",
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
          const shop = row.original;
          const id = readId(shop) ?? "";
          const isBusy = busyId === id;
          return (
            <div className="text-end">
              <ShopActionsMenu
                shop={shop}
                id={id}
                isBusy={isBusy}
                onToggleStatus={onToggleStatus}
                onChangePassword={onChangePassword}
                prefetchShop={prefetchShop}
              />
            </div>
          );
        },
      },
    ],
    [busyId, onChangePassword, onToggleStatus, prefetchShop],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- واجهة TanStack Table لا تُحفظ تلقائيًا بواسطة React Compiler، وهذا متوقع
  const table = useReactTable({
    data: shops,
    columns,
    getRowId: (row, index) => readId(row) ?? `shop-row-${index}`,
    state: { columnVisibility },
    onColumnVisibilityChange: (updater) => setColumnVisibility("shops", updater),
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
  });

  return (
    <div>
      <div className="flex items-center justify-between gap-2 border-b border-line/60 px-3 py-2.5 sm:px-4">
        <p className="min-w-0 truncate text-[11px] text-muted">
          {isRefreshing ? "جارٍ تحديث النتائج…" : "الترتيب وفق ما يعيده الخادم"}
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
        {shops.map((shop, index) => {
          const id = readId(shop) ?? `shop-card-${index}`;
          const isBusy = busyId === id;
          return (
            <div key={id} className="flex items-start gap-3 p-3.5">
              <Avatar className="size-9 shrink-0 text-[11px]">
                <Store className="size-4" aria-hidden />
              </Avatar>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/shops/${id}`}
                      className="block truncate text-sm font-semibold text-ink hover:text-primary"
                    >
                      {shop.shop_name}
                    </Link>
                    <p className="truncate text-[11px] text-muted">
                      {shop.owner_name ?? "—"} {shop.area ? `· ${shop.area}` : ""}
                    </p>
                  </div>
                  <ShopActionsMenu
                    shop={shop}
                    id={id}
                    isBusy={isBusy}
                    onToggleStatus={onToggleStatus}
                    onChangePassword={onChangePassword}
                    prefetchShop={prefetchShop}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <AccountStatusBadge active={Boolean(shop.status)} />
                  <RoleBadge role={shop.role} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted">
                  <span className="ltr-nums">{shop.phone ?? "—"}</span>
                  <span className="whitespace-nowrap">{formatDate(shop.created_at)}</span>
                </div>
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
            {table.getRowModel().rows.map((row) => {
              const id = readId(row.original) ?? "";
              return (
                <TableRow key={row.id} data-state={busyId === id ? "selected" : undefined}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ShopActionsMenu({
  shop,
  id,
  isBusy,
  onToggleStatus,
  onChangePassword,
  prefetchShop,
}: {
  shop: Shop;
  id: string;
  isBusy: boolean;
  onToggleStatus: (shop: Shop) => void;
  onChangePassword: (shop: Shop) => void;
  prefetchShop: (id: string | undefined) => void;
}) {
  const isAdminAccount = shop.role === "admin";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`إجراءات ${shop.shop_name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link
            href={`/shops/${id}`}
            onMouseEnter={() => prefetchShop(id)}
            onFocus={() => prefetchShop(id)}
          >
            <Store aria-hidden />
            عرض التفاصيل
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => onChangePassword(shop)}>
          <KeyRound aria-hidden />
          تغيير كلمة المرور
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          destructive={shop.status && !isAdminAccount}
          onSelect={() => onToggleStatus(shop)}
          disabled={isBusy || isAdminAccount}
        >
          {shop.status ? <UserRoundX aria-hidden /> : <Power aria-hidden />}
          {isAdminAccount
            ? "لا يمكن إيقاف الأدمن"
            : shop.status
              ? "إيقاف الحساب"
              : "تفعيل الحساب"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function columnLabel(id: string): string {
  const labels: Record<string, string> = {
    owner_name: "المالك",
    phone: "الهاتف",
    area: "المنطقة",
    status: "الحالة",
    role: "الدور",
    created_at: "تاريخ الإنشاء",
  };
  return labels[id] ?? id;
}
