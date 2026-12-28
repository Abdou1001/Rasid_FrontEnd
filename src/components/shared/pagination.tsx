"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/utils";
import type { Pagination as PaginationMeta } from "@/types/api";

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

/**
 * ترقيم خادمي: يعتمد على `pagination` المعادة من الخادم فقط.
 * في RTL يبقى زر "السابق" في جهة المتابعة المنطقية للقراءة.
 */
export function Pagination({ pagination, onPageChange, disabled = false }: PaginationProps) {
  const { page, totalPages, total, limit, hasNextPage, hasPrevPage } = pagination;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="flex flex-col items-center gap-3 border-t border-line px-3 py-3 sm:flex-row sm:justify-between sm:px-4">
      <p className="text-center text-xs text-muted sm:text-start">
        عرض <span className="font-semibold text-ink">{formatNumber(from)}</span>–
        <span className="font-semibold text-ink">{formatNumber(to)}</span> من{" "}
        <span className="font-semibold text-ink">{formatNumber(total)}</span> سجل
      </p>

      <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || !hasPrevPage || page <= 1}
          aria-label="الصفحة السابقة"
        >
          <ChevronRight aria-hidden />
          السابق
        </Button>
        <span className="min-w-20 text-center text-xs font-medium text-muted">
          صفحة {formatNumber(page)} من {formatNumber(Math.max(totalPages, 1))}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || !hasNextPage}
          aria-label="الصفحة التالية"
        >
          التالي
          <ChevronLeft aria-hidden />
        </Button>
      </div>
    </div>
  );
}
