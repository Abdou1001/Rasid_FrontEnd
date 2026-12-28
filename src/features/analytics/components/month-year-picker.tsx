"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ARABIC_MONTHS } from "@/features/analytics/monthly-contract";
import { Label } from "@/components/ui/label";

interface MonthYearPickerProps {
  year: number;
  month: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  disabled?: boolean;
}

export function MonthYearPicker({
  year,
  month,
  onYearChange,
  onMonthChange,
  disabled = false,
}: MonthYearPickerProps) {
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, index) => currentYear - index);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="month-picker" className="text-xs text-muted">
          الشهر
        </Label>
        <Select
          value={String(month)}
          onValueChange={(value) => onMonthChange(Number(value))}
          disabled={disabled}
        >
          <SelectTrigger id="month-picker" className="h-9 w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ARABIC_MONTHS.map((name, index) => (
              <SelectItem key={name} value={String(index + 1)}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="year-picker" className="text-xs text-muted">
          السنة
        </Label>
        <Select value={String(year)} onValueChange={(value) => onYearChange(Number(value))} disabled={disabled}>
          <SelectTrigger id="year-picker" className="h-9 w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((value) => (
              <SelectItem key={value} value={String(value)}>
                {value}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
