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
import {
  useCreatePoliceStation,
  useUpdatePoliceStation,
} from "@/features/police-stations/hooks/use-police-stations";
import { stationSchema, type StationValues } from "@/features/police-stations/schemas/station-schema";
import { applyServerFieldErrors } from "@/lib/errors";
import { readId } from "@/lib/utils";
import type { PoliceStation } from "@/types/entities";

interface StationFormDialogProps {
  onClose: () => void;
  /** عند التمرير: وضع تعديل، وإلا وضع إنشاء */
  station?: PoliceStation | null;
}

const STATION_FIELDS = ["station_name", "area", "phone_number", "address", "notes"] as const;

export function StationFormDialog({ onClose, station = null }: StationFormDialogProps) {
  const isEdit = Boolean(station);
  const createMutation = useCreatePoliceStation();
  const updateMutation = useUpdatePoliceStation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StationValues>({
    resolver: zodResolver(stationSchema),
    defaultValues: {
      station_name: station?.station_name ?? "",
      area: station?.area ?? "",
      phone_number: station?.phone_number ?? "",
      address: station?.address ?? "",
      notes: station?.notes ?? "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const payload = {
      station_name: values.station_name,
      area: values.area,
      phone_number: values.phone_number,
      address: values.address?.trim() || undefined,
      notes: values.notes?.trim() || undefined,
    };

    try {
      if (isEdit && station) {
        await updateMutation.mutateAsync({ id: readId(station) ?? "", payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onClose();
    } catch (error) {
      const normalized = applyServerFieldErrors(error, setError, STATION_FIELDS);
      setServerError(normalized.message);
    }
  });

  return (
    <Dialog open onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "تعديل مركز شرطة" : "إضافة مركز شرطة"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "تعديل بيانات المركز. الحالة تُغيَّر من زر التفعيل/التعطيل."
              : "يُنشأ المركز نشطًا افتراضيًا."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate>
          <DialogBody className="space-y-4">
            <FormGrid>
              <FormField
                id="station_name"
                label="اسم المركز"
                required
                className="sm:col-span-2"
                error={errors.station_name?.message}
              >
                <Input id="station_name" {...register("station_name")} aria-invalid={Boolean(errors.station_name)} />
              </FormField>

              <FormField id="station_area" label="المنطقة" required error={errors.area?.message}>
                <Input id="station_area" {...register("area")} aria-invalid={Boolean(errors.area)} />
              </FormField>

              <FormField id="station_phone" label="رقم الهاتف" required error={errors.phone_number?.message}>
                <Input
                  id="station_phone"
                  {...register("phone_number")}
                  dir="ltr"
                  className="text-start"
                  inputMode="tel"
                  aria-invalid={Boolean(errors.phone_number)}
                />
              </FormField>

              <FormField id="station_address" label="العنوان" className="sm:col-span-2" error={errors.address?.message}>
                <Input id="station_address" {...register("address")} />
              </FormField>

              <FormField id="station_notes" label="ملاحظات" className="sm:col-span-2" error={errors.notes?.message}>
                <Textarea id="station_notes" {...register("notes")} rows={2} />
              </FormField>
            </FormGrid>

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
            <Button type="submit" loading={isSubmitting || createMutation.isPending || updateMutation.isPending}>
              {isEdit ? "حفظ التعديلات" : "إضافة المركز"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
