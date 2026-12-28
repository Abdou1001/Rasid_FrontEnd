"use client";

import { Info, X } from "lucide-react";
import { useState } from "react";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

interface ContractNoticeProps {
  children: React.ReactNode;
  className?: string;
  dismissible?: boolean;
  /** عند تمريره يُحفظ قرار الإخفاء في Zustand (localStorage) حتى لا يتكرر التنبيه */
  noticeId?: string;
}

/**
 * تنبيه شفاف عن نقطة عقد غير مؤكدة في الـ Backend.
 * يُستخدم بدل اختلاق سلوك أو إظهار بيانات وهمية.
 */
export function ContractNotice({
  children,
  className,
  dismissible = false,
  noticeId,
}: ContractNoticeProps) {
  const [localVisible, setLocalVisible] = useState(true);
  const isDismissedInStore = useUiStore((state) =>
    noticeId ? Boolean(state.dismissedNotices[noticeId]) : false,
  );
  const dismissNotice = useUiStore((state) => state.dismissNotice);

  if (noticeId ? isDismissedInStore : !localVisible) return null;

  function handleDismiss() {
    if (noticeId) dismissNotice(noticeId);
    else setLocalVisible(false);
  }

  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-2 rounded-lg border border-warning/25 bg-warning-soft/70 px-3 py-2 text-xs leading-relaxed text-warning",
        className,
      )}
    >
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <div className="flex-1">{children}</div>
      {dismissible ? (
        <button
          type="button"
          onClick={handleDismiss}
          className="rounded p-0.5 transition-opacity hover:opacity-70"
          aria-label="إخفاء التنبيه"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}
