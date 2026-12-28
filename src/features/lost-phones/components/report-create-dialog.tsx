"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField, FormGrid } from "@/components/shared/form-field";
import { ReportImagesPicker } from "@/features/lost-phones/components/report-images-picker";
import { useCreateReport } from "@/features/lost-phones/hooks/use-reports";
import {
  reportFieldsSchema,
  type ReportFieldsFormValues,
  type ReportFieldsValues,
} from "@/features/lost-phones/schemas/report-schema";
import { applyServerFieldErrors } from "@/lib/errors";

interface ReportCreateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const REPORT_FIELDS = [
  "brand",
  "model",
  "contact",
  "contact2",
  "serial_number",
  "imei",
  "imei2",
  "color",
  "storage",
  "description",
] as const;

/** إنشاء بلاغ من لوحة الإدارة عبر POST /lost-phones بصيغة multipart/form-data. */
export function ReportCreateDialog({ open, onOpenChange }: ReportCreateDialogProps) {
  const createMutation = useCreateReport();
  const [images, setImages] = useState<File[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReportFieldsFormValues, unknown, ReportFieldsValues>({
    resolver: zodResolver(reportFieldsSchema),
    defaultValues: {
      brand: "",
      model: "",
      contact: "",
      contact2: "",
      serial_number: "",
      imei: "",
      imei2: "",
      color: "",
      storage: "",
      description: "",
    },
  });

  function handleOpenChange(next: boolean) {
    if (!next) {
      reset();
      setImages([]);
      setServerError(null);
    }
    onOpenChange(next);
  }

  const onSubmit = handleSubmit(async (values: ReportFieldsValues) => {
    setServerError(null);
    try {
      await createMutation.mutateAsync({ fields: values, images });
      reset();
      setImages([]);
      onOpenChange(false);
    } catch (error) {
      const normalized = applyServerFieldErrors(error, setError, REPORT_FIELDS);
      setServerError(normalized.message);
    }
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>إضافة بلاغ جديد</DialogTitle>
          <DialogDescription>
            يُنشأ البلاغ بحالة «مفقود». الحقول الإلزامية: الماركة، الموديل، رقم التواصل.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate>
          <DialogBody className="space-y-4">
            <FormGrid>
              <FormField id="brand" label="الماركة" required error={errors.brand?.message}>
                <Input id="brand" {...register("brand")} placeholder="Apple / Samsung…" aria-invalid={Boolean(errors.brand)} />
              </FormField>

              <FormField id="model" label="الموديل" required error={errors.model?.message}>
                <Input id="model" {...register("model")} placeholder="iPhone 14 Pro" aria-invalid={Boolean(errors.model)} />
              </FormField>

              <FormField id="contact" label="رقم التواصل" required error={errors.contact?.message}>
                <Input
                  id="contact"
                  {...register("contact")}
                  dir="ltr"
                  className="text-start"
                  inputMode="tel"
                  aria-invalid={Boolean(errors.contact)}
                />
              </FormField>

              <FormField id="contact2" label="رقم تواصل بديل" error={errors.contact2?.message}>
                <Input id="contact2" {...register("contact2")} dir="ltr" className="text-start" inputMode="tel" />
              </FormField>

              <FormField id="imei" label="IMEI" hint="14–17 رقمًا" error={errors.imei?.message}>
                <Input id="imei" {...register("imei")} dir="ltr" className="text-start" inputMode="numeric" />
              </FormField>

              <FormField id="imei2" label="IMEI 2" error={errors.imei2?.message}>
                <Input id="imei2" {...register("imei2")} dir="ltr" className="text-start" inputMode="numeric" />
              </FormField>

              <FormField id="serial_number" label="الرقم التسلسلي" error={errors.serial_number?.message}>
                <Input id="serial_number" {...register("serial_number")} dir="ltr" className="text-start" />
              </FormField>

              <FormField id="color" label="اللون" error={errors.color?.message}>
                <Input id="color" {...register("color")} placeholder="أسود" />
              </FormField>

              <FormField id="storage" label="السعة" error={errors.storage?.message}>
                <Input id="storage" {...register("storage")} placeholder="128GB" dir="ltr" className="text-start" />
              </FormField>

              <FormField
                id="description"
                label="وصف البلاغ"
                className="sm:col-span-2"
                error={errors.description?.message}
              >
                <Textarea id="description" {...register("description")} rows={3} placeholder="ظروف الفقد، علامات مميزة…" />
              </FormField>
            </FormGrid>

            <ReportImagesPicker files={images} onChange={setImages} disabled={isSubmitting} />

            {serverError ? (
              <p role="alert" className="rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger">
                {serverError}
              </p>
            ) : null}
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              إلغاء
            </Button>
            <Button type="submit" loading={isSubmitting || createMutation.isPending}>
              إنشاء البلاغ
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
