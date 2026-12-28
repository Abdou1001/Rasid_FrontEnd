"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { normalizeError } from "@/lib/errors";

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
  className?: string;
}

/** حالة خطأ موحّدة مع إعادة المحاولة، برسالة عربية مفهومة فقط. */
export function ErrorState({ error, onRetry, title, className }: ErrorStateProps) {
  const normalized = normalizeError(error);

  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 px-6 py-12 text-center", className)}>
      <span className="flex size-12 items-center justify-center rounded-full bg-danger-soft text-danger">
        <AlertTriangle className="size-6" aria-hidden />
      </span>
      <div className="space-y-1">
        <p className="font-semibold text-ink">{title ?? "تعذّر تحميل البيانات"}</p>
        <p className="mx-auto max-w-md text-sm text-muted">{normalized.message}</p>
      </div>
      {onRetry ? (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw aria-hidden />
          إعادة المحاولة
        </Button>
      ) : null}
    </div>
  );
}
