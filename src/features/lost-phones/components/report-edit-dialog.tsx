"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageOff, RotateCcw, Trash2 } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormField, FormGrid } from "@/components/shared/form-field";
import { ContractNotice } from "@/components/shared/contract-notice";
import { ReportImagesPicker } from "@/features/lost-phones/components/report-images-picker";
import { useUpdateReport } from "@/features/lost-phones/hooks/use-reports";
import {
  reportFieldsSchema,
  type ReportFieldsFormValues,
  type ReportFieldsValues,
} from "@/features/lost-phones/schemas/report-schema";
import { applyServerFieldErrors } from "@/lib/errors";
import { cn, getReportImages, readId } from "@/lib/utils";
import type { LostPhone } from "@/types/entities";

interface ReportEditDialogProps {
  report: LostPhone;
  onClose: () => void;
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

/** PATCH /lost-phones/:id — تعديل الحقول والصور (`deleted_images` بمعرّفات الصور و`replace_images`). */
export function ReportEditDialog({ report, onClose }: ReportEditDialogProps) {
  const updateMutation = useUpdateReport();
  const [newImages, setNewImages] = useState<File[]>([]);
  const [deletedImageIds, setDeletedImageIds] = useState<Array<number | string>>([]);
  const [replaceImages, setReplaceImages] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReportFieldsFormValues, unknown, ReportFieldsValues>({
    resolver: zodResolver(reportFieldsSchema),
    defaultValues: {
      brand: report.brand,
      model: report.model,
      contact: report.contact ?? "",
      contact2: report.contact2 ?? "",
      serial_number: report.serial_number ?? "",
      imei: report.imei ?? "",
      imei2: report.imei2 ?? "",
      color: report.color ?? "",
      storage: report.storage ?? "",
      description: report.description ?? "",
    },
  });

  const existingImages = useMemo(() => getReportImages(report), [report]);
  const remainingCount = replaceImages
    ? 0
    : existingImages.filter((image) => !deletedImageIds.includes(image.id)).length;

  const onSubmit = handleSubmit(async (values: ReportFieldsValues) => {
    setServerError(null);
    try {
      await updateMutation.mutateAsync({
        id: readId(report) ?? "",
        input: {
          fields: {
            brand: values.brand,
            model: values.model,
            contact: values.contact,
            contact2: values.contact2,
            serial_number: values.serial_number,
            imei: values.imei,
            imei2: values.imei2,
            color: values.color,
            storage: values.storage,
            description: values.description,
          },
          newImages,
          deletedImages: replaceImages ? [] : deletedImageIds,
          replaceImages,
        },
      });
      onClose();
    } catch (error) {
      const normalized = applyServerFieldErrors(error, setError, REPORT_FIELDS);
      setServerError(normalized.message);
    }
  });

  return (
    <Dialog open onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>تعديل البلاغ</DialogTitle>
          <DialogDescription>
            {report.brand} {report.model}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate>
          <DialogBody className="space-y-4">
            <FormGrid>
              <FormField id="edit-brand" label="الماركة" required error={errors.brand?.message}>
                <Input id="edit-brand" {...register("brand")} aria-invalid={Boolean(errors.brand)} />
              </FormField>
              <FormField id="edit-model" label="الموديل" required error={errors.model?.message}>
                <Input id="edit-model" {...register("model")} aria-invalid={Boolean(errors.model)} />
              </FormField>
              <FormField id="edit-contact" label="رقم التواصل" required error={errors.contact?.message}>
                <Input id="edit-contact" {...register("contact")} dir="ltr" className="text-start" />
              </FormField>
              <FormField id="edit-contact2" label="رقم تواصل بديل" error={errors.contact2?.message}>
                <Input id="edit-contact2" {...register("contact2")} dir="ltr" className="text-start" />
              </FormField>
              <FormField id="edit-imei" label="IMEI" error={errors.imei?.message}>
                <Input id="edit-imei" {...register("imei")} dir="ltr" className="text-start" inputMode="numeric" />
              </FormField>
              <FormField id="edit-imei2" label="IMEI 2" error={errors.imei2?.message}>
                <Input id="edit-imei2" {...register("imei2")} dir="ltr" className="text-start" inputMode="numeric" />
              </FormField>
              <FormField id="edit-serial" label="الرقم التسلسلي" error={errors.serial_number?.message}>
                <Input id="edit-serial" {...register("serial_number")} dir="ltr" className="text-start" />
              </FormField>
              <FormField id="edit-color" label="اللون" error={errors.color?.message}>
                <Input id="edit-color" {...register("color")} />
              </FormField>
              <FormField id="edit-storage" label="السعة" error={errors.storage?.message}>
                <Input id="edit-storage" {...register("storage")} dir="ltr" className="text-start" />
              </FormField>
              <FormField
                id="edit-description"
                label="وصف البلاغ"
                className="sm:col-span-2"
                error={errors.description?.message}
              >
                <Textarea id="edit-description" {...register("description")} rows={3} />
              </FormField>
            </FormGrid>

            {existingImages.length > 0 ? (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-ink">الصور الحالية</p>
                  <label className="flex cursor-pointer items-center gap-2 text-xs text-ink">
                    <Checkbox
                      checked={replaceImages}
                      onCheckedChange={(checked) => {
                        const next = Boolean(checked);
                        setReplaceImages(next);
                        if (next) setDeletedImageIds([]);
                      }}
                    />
                    <span>استبدال كافة الصور الحالية</span>
                  </label>
                </div>

                <div className={cn("flex flex-wrap gap-2", replaceImages && "opacity-45")}>
                  {existingImages.map((image, index) => {
                    const marked = deletedImageIds.includes(image.id);
                    return (
                      <button
                        key={`${String(image.id)}-${index}`}
                        type="button"
                        disabled={replaceImages}
                        onClick={() =>
                          setDeletedImageIds((current) =>
                            current.includes(image.id)
                              ? current.filter((item) => item !== image.id)
                              : [...current, image.id],
                          )
                        }
                        className={cn(
                          "group relative size-20 overflow-hidden rounded-lg border bg-app transition-opacity disabled:cursor-not-allowed",
                          marked ? "border-danger opacity-40" : "border-line",
                        )}
                        aria-pressed={marked}
                        aria-label={marked ? "تراجع عن حذف الصورة" : "تحديد الصورة للحذف"}
                      >
                        {marked ? (
                          <span className="flex size-full flex-col items-center justify-center gap-1 text-[10px] text-danger">
                            <RotateCcw className="size-4" aria-hidden />
                            تراجع
                          </span>
                        ) : (
                          <>
                            {/* معاينة الصور المحفوظة */}
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={image.url}
                              alt={`صورة ${index + 1}`}
                              className="size-full object-cover"
                              loading="lazy"
                            />
                            {image.isPrimary ? (
                              <span className="absolute bottom-1 start-1 rounded bg-primary/85 px-1 text-[9px] text-white">
                                رئيسية
                              </span>
                            ) : null}
                            <span className="absolute inset-0 hidden items-center justify-center bg-black/40 text-white group-hover:flex">
                              <Trash2 className="size-4" aria-hidden />
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>

                {replaceImages ? (
                  <p className="text-[11px] font-medium text-warning">
                    سيتم إرسال <code className="ltr-nums">replace_images: true</code> واستبدال جميع
                    الصور السابقة بالصور الجديدة.
                  </p>
                ) : deletedImageIds.length > 0 ? (
                  <p className="text-[11px] font-medium text-danger">
                    سيُطلب حذف {deletedImageIds.length} صورة عند الحفظ.
                  </p>
                ) : (
                  <p className="text-[11px] text-muted">اضغط صورة لتحديدها للحذف.</p>
                )}
              </div>
            ) : (
              <p className="flex items-center gap-1.5 text-xs text-muted">
                <ImageOff className="size-3.5" aria-hidden />
                لا توجد صور محفوظة لهذا البلاغ.
              </p>
            )}

            <ReportImagesPicker
              files={newImages}
              onChange={setNewImages}
              existingCount={remainingCount}
              disabled={isSubmitting}
              label={replaceImages ? "الصور البديلة الجديدة" : "إضافة صور جديدة"}
            />

            <ContractNotice dismissible noticeId="report-edit-images">
              تُرسل معرّفات الصور المحذوفة عبر <code className="ltr-nums">deleted_images</code>{" "}
              (أرقام الصور وفق التوثيق §4.6)، أو كـ <code className="ltr-nums">deleted_images[]</code>{" "}
              داخل FormData عند رفع صور جديدة.
            </ContractNotice>

            {serverError ? (
              <p role="alert" className="rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger">
                {serverError}
              </p>
            ) : null}
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" loading={isSubmitting || updateMutation.isPending}>
              حفظ التعديلات
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
