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
import { FormField, FormGrid } from "@/components/shared/form-field";
import { useUpdateProfile } from "@/features/auth/hooks/use-change-password";
import {
  updateProfileSchema,
  type UpdateProfileFormValues,
  type UpdateProfileValues,
} from "@/features/auth/schemas/login-schema";
import { applyServerFieldErrors } from "@/lib/errors";
import type { AdminAccount, UpdateProfilePayload } from "@/types/entities";

interface EditProfileDialogProps {
  account: AdminAccount;
  onClose: () => void;
}

const PROFILE_FIELDS = ["owner_name", "shop_name", "phone", "area", "address"] as const;

/** PATCH /users/profile — تعديل بيانات الحساب الحالي (تعديل جزئي، §3.3). */
export function EditProfileDialog({ account, onClose }: EditProfileDialogProps) {
  const mutation = useUpdateProfile();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileFormValues, unknown, UpdateProfileValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      owner_name: account.owner_name ?? account.name ?? "",
      shop_name: account.shop_name ?? "",
      phone: account.phone ?? "",
      area: account.area ?? "",
      address: account.address ?? "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const payload: UpdateProfilePayload = {};
    for (const key of PROFILE_FIELDS) {
      const value = values[key];
      if (value !== undefined) payload[key] = value;
    }

    if (Object.keys(payload).length === 0) {
      onClose();
      return;
    }

    try {
      await mutation.mutateAsync(payload);
      onClose();
    } catch (error) {
      const normalized = applyServerFieldErrors(error, setError, PROFILE_FIELDS);
      setServerError(normalized.message);
    }
  });

  return (
    <Dialog open onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>تعديل بيانات الحساب</DialogTitle>
          <DialogDescription>
            تحديث بيانات ملفك الشخصي عبر <span className="ltr-nums">PATCH /users/profile</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate>
          <DialogBody className="space-y-4">
            <FormGrid>
              <FormField id="profile-owner" label="الاسم" error={errors.owner_name?.message}>
                <Input
                  id="profile-owner"
                  {...register("owner_name")}
                  aria-invalid={Boolean(errors.owner_name)}
                />
              </FormField>

              <FormField id="profile-phone" label="رقم الهاتف" error={errors.phone?.message}>
                <Input
                  id="profile-phone"
                  {...register("phone")}
                  dir="ltr"
                  inputMode="tel"
                  className="text-start"
                  aria-invalid={Boolean(errors.phone)}
                />
              </FormField>

              <FormField
                id="profile-shop-name"
                label="اسم الجهة / المتجر"
                error={errors.shop_name?.message}
              >
                <Input
                  id="profile-shop-name"
                  {...register("shop_name")}
                  aria-invalid={Boolean(errors.shop_name)}
                />
              </FormField>

              <FormField id="profile-area" label="المنطقة" error={errors.area?.message}>
                <Input
                  id="profile-area"
                  {...register("area")}
                  aria-invalid={Boolean(errors.area)}
                />
              </FormField>

              <FormField
                id="profile-address"
                label="العنوان"
                className="sm:col-span-2"
                error={errors.address?.message}
              >
                <Input
                  id="profile-address"
                  {...register("address")}
                  aria-invalid={Boolean(errors.address)}
                />
              </FormField>
            </FormGrid>

            {serverError ? (
              <p
                role="alert"
                className="rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger"
              >
                {serverError}
              </p>
            ) : null}
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" loading={isSubmitting || mutation.isPending}>
              حفظ التعديلات
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
