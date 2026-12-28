"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SearchInput } from "@/components/shared/search-input";
import { ContractNotice } from "@/components/shared/contract-notice";
import {
  DEFAULT_REPORTS_FILTERS,
  type ReportsFilterState,
} from "@/stores/filters-store";

export { DEFAULT_REPORTS_FILTERS, type ReportsFilterState };

interface ReportsFiltersProps {
  value: ReportsFilterState;
  onChange: (value: ReportsFilterState) => void;
  disabled?: boolean;
}

export function ReportsFilters({ value, onChange, disabled = false }: ReportsFiltersProps) {
  const isDirty =
    value.search !== "" ||
    value.status !== "all" ||
    value.createdFrom !== "" ||
    value.createdTo !== "";

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <SearchInput
          value={value.search}
          onChange={(search) => onChange({ ...value, search })}
          placeholder="بحث بالماركة أو الموديل أو IMEI أو المتجر…"
          label="بحث في البلاغات"
        />

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-end">
          <div className="col-span-2 flex flex-col gap-1.5 sm:col-span-1">
            <Label htmlFor="report-status" className="text-[11px] text-muted">
              حالة البلاغ
            </Label>
            <Select
              value={value.status}
              onValueChange={(status) =>
                onChange({ ...value, status: status as ReportsFilterState["status"] })
              }
              disabled={disabled}
            >
              <SelectTrigger id="report-status" className="h-9 w-full sm:w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الحالات</SelectItem>
                <SelectItem value="lost">مفقود</SelectItem>
                <SelectItem value="found">تم العثور عليه</SelectItem>
                <SelectItem value="hidden">مخفي إداريًا</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="report-from" className="text-[11px] text-muted">
              من تاريخ
            </Label>
            <Input
              id="report-from"
              type="date"
              value={value.createdFrom}
              max={value.createdTo || undefined}
              onChange={(event) => onChange({ ...value, createdFrom: event.target.value })}
              className="h-9 w-full sm:w-40"
              disabled={disabled}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="report-to" className="text-[11px] text-muted">
              حتى تاريخ
            </Label>
            <Input
              id="report-to"
              type="date"
              value={value.createdTo}
              min={value.createdFrom || undefined}
              onChange={(event) => onChange({ ...value, createdTo: event.target.value })}
              className="h-9 w-full sm:w-40"
              disabled={disabled}
            />
          </div>

          {isDirty ? (
            <Button
              variant="ghost"
              size="sm"
              className="col-span-2 h-9 sm:col-span-1"
              onClick={() => onChange(DEFAULT_REPORTS_FILTERS)}
              disabled={disabled}
            >
              <RotateCcw aria-hidden />
              مسح
            </Button>
          ) : null}
        </div>
      </div>

      <ContractNotice dismissible noticeId="reports-dashboard-filters">
        يدعم <code className="ltr-nums">/lost-phones/dashboard</code> معاملات البحث والفلترة وفق
        التوثيق، لكن لم يُتحقَّق من دعم <code className="ltr-nums">created_from/to</code> على هذا
        المسار الإداري تحديدًا. تُرسل الفلاتر كما هي، وقد يتجاهلها الخادم دون خطأ حتى يتم تأكيدها.
      </ContractNotice>
    </div>
  );
}
