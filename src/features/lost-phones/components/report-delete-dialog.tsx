"use client";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDeleteReport } from "@/features/lost-phones/hooks/use-reports";
import { readId } from "@/lib/utils";
import type { LostPhone } from "@/types/entities";

interface ReportDeleteDialogProps {
  report: LostPhone;
  onClose: () => void;
  onDeleted?: () => void;
}

/** DELETE /lost-phones/:id — حذف منطقي مع تأكيد واضح. */
export function ReportDeleteDialog({ report, onClose, onDeleted }: ReportDeleteDialogProps) {
  const deleteMutation = useDeleteReport();

  return (
    <ConfirmDialog
      open
      onOpenChange={(next) => (next ? undefined : onClose())}
      title="حذف البلاغ (حذف منطقي)"
      description={
        <div className="space-y-2">
          <p>
            سيُعلَّم البلاغ كمحذوف منطقيًا ويختفي من العرض العام، لكنه يبقى محفوظًا في قاعدة البيانات
            ولا يمكن حذفه نهائيًا من الواجهة.
          </p>
          <p className="rounded-lg bg-app px-3 py-2 text-xs text-ink">
            {report.brand} {report.model}
            {report.imei ? <span className="ltr-nums block text-muted">IMEI: {report.imei}</span> : null}
          </p>
        </div>
      }
      confirmLabel="تأكيد الحذف المنطقي"
      pending={deleteMutation.isPending}
      onConfirm={async () => {
        await deleteMutation.mutateAsync(readId(report) ?? "");
        onDeleted?.();
      }}
    />
  );
}
