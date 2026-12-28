"use client";

import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeOff, Radio, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/shared/form-field";
import { useUpdateReportStatus } from "@/features/lost-phones/hooks/use-reports";
import {
  reportStatusSchema,
  type ReportStatusValues,
} from "@/features/lost-phones/schemas/report-schema";
import { applyServerFieldErrors } from "@/lib/errors";
import { cn, readId } from "@/lib/utils";
import type { LostPhone, LostPhoneStatus } from "@/types/entities";

interface ReportStatusDialogProps {
  report: LostPhone;
  onClose: () => void;
}

const OPTIONS: Array<{
  value: LostPhoneStatus;
  label: string;
  description: string;
  icon: typeof Radio;
}> = [
  { value: "lost", label: "مفقود", description: "البلاغ نشط ويظهر في البحث العام", icon: Radio },
  { value: "found", label: "تم العثور عليه", description: "إغلاق البلاغ مع تسجيل النتيجة", icon: ShieldCheck },
  {
    value: "hidden",
    label: "إخفاء إداري",
    description: "إخفاء البلاغ من العرض العام — متاح للأدمن فقط",
    icon: EyeOff,
  },
];

const STATUS_FIELDS = ["status", "reason"] as const;

/** PATCH /lost-phones/:id/status — الحالة الجديدة + سبب اختياري (RHF + Zod). */
export function ReportStatusDialog({ report, onClose }: ReportStatusDialogProps) {
  const statusMutation = useUpdateReportStatus();

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReportStatusValues>({
    resolver: zodResolver(reportStatusSchema),
    defaultValues: {
      status: report.status,
      reason: "",
    },
  });

  const selectedStatus = useWatch({ control, name: "status" });
  const isUnchanged = selectedStatus === report.status;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await statusMutation.mutateAsync({
        id: readId(report) ?? "",
        payload: {
          status: values.status,
          reason: values.reason?.trim() || undefined,
        },
      });
      onClose();
    } catch (error) {
      applyServerFieldErrors(error, setError, STATUS_FIELDS);
    }
  });

  return (
    <Dialog open onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>تغيير حالة البلاغ</DialogTitle>
          <DialogDescription>
            {report.brand} {report.model}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate>
          <DialogBody className="space-y-4">
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <div role="radiogroup" aria-label="الحالة الجديدة" className="space-y-2">
                  {OPTIONS.map(({ value, label, description, icon: Icon }) => {
                    const active = field.value === value;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => field.onChange(value)}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-lg border p-3 text-start transition-colors",
                          active ? "border-primary bg-primary-50" : "border-line hover:border-secondary hover:bg-app",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md",
                            active ? "bg-primary text-white" : "bg-app text-muted",
                          )}
                        >
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-ink">{label}</span>
                          <span className="block text-xs text-muted">{description}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            />
            {errors.status?.message ? (
              <p role="alert" className="text-xs font-medium text-danger">
                {errors.status.message}
              </p>
            ) : null}

            <FormField id="status-reason" label="السبب (اختياري)" error={errors.reason?.message}>
              <Textarea
                id="status-reason"
                {...register("reason")}
                maxLength={250}
                placeholder="ملاحظة تُسجَّل مع تغيير الحالة"
                className="min-h-16"
                aria-invalid={Boolean(errors.reason)}
              />
            </FormField>
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button
              type="submit"
              loading={isSubmitting || statusMutation.isPending}
              disabled={isUnchanged}
            >
              حفظ الحالة
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
