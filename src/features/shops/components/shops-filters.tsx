"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchInput } from "@/components/shared/search-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DEFAULT_SHOPS_FILTERS, type ShopsFilterState } from "@/stores/filters-store";

export { DEFAULT_SHOPS_FILTERS, type ShopsFilterState };

interface ShopsFiltersProps {
  value: ShopsFilterState;
  onChange: (value: ShopsFilterState) => void;
  disabled?: boolean;
}

export function ShopsFilters({ value, onChange, disabled = false }: ShopsFiltersProps) {
  const isDirty =
    value.search !== "" ||
    value.status !== "all" ||
    value.role !== "all" ||
    value.createdFrom !== "" ||
    value.createdTo !== "";

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <SearchInput
          value={value.search}
          onChange={(search) => onChange({ ...value, search })}
          placeholder="بحث باسم المحل أو المالك أو الهاتف…"
          label="بحث في المحلات"
        />

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filter-status" className="text-[11px] text-muted">
              حالة الحساب
            </Label>
            <Select
              value={value.status}
              onValueChange={(status) =>
                onChange({ ...value, status: status as ShopsFilterState["status"] })
              }
              disabled={disabled}
            >
              <SelectTrigger id="filter-status" className="h-9 w-full sm:w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="true">نشط</SelectItem>
                <SelectItem value="false">موقوف</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="filter-role" className="text-[11px] text-muted">
              الدور
            </Label>
            <Select
              value={value.role}
              onValueChange={(role) => onChange({ ...value, role: role as ShopsFilterState["role"] })}
              disabled={disabled}
            >
              <SelectTrigger id="filter-role" className="h-9 w-full sm:w-28">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="user">محل</SelectItem>
                <SelectItem value="admin">أدمن</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isDirty ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onChange(DEFAULT_SHOPS_FILTERS)}
              className="col-span-2 h-9 sm:col-span-1"
              disabled={disabled}
            >
              <RotateCcw aria-hidden />
              مسح الفلاتر
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="created-from" className="text-[11px] text-muted">
            مسجل من تاريخ
          </Label>
          <Input
            id="created-from"
            type="date"
            value={value.createdFrom}
            max={value.createdTo || undefined}
            onChange={(event) => onChange({ ...value, createdFrom: event.target.value })}
            className="h-9 w-full sm:w-40"
            disabled={disabled}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="created-to" className="text-[11px] text-muted">
            حتى تاريخ
          </Label>
          <Input
            id="created-to"
            type="date"
            value={value.createdTo}
            min={value.createdFrom || undefined}
            onChange={(event) => onChange({ ...value, createdTo: event.target.value })}
            className="h-9 w-full sm:w-40"
            disabled={disabled}
          />
        </div>
      </div>
    </div>
  );
}
