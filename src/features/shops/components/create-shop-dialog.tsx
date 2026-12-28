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
import { PasswordInput } from "@/components/shared/password-input";
import { useCreateShop } from "@/features/shops/hooks/use-shops";
import { createShopSchema, type CreateShopValues } from "@/features/shops/schemas/shop-schema";
import { applyServerFieldErrors } from "@/lib/errors";

interface CreateShopDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SHOP_FIELDS = ["shop_name", "owner_name", "phone", "area", "address", "password"] as const;

/** إنشاء حساب محل بالحقول الموثقة في POST /users فقط. */
export function CreateShopDialog({ open, onOpenChange }: CreateShopDialogProps) {
  const createMutation = useCreateShop();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateShopValues>({
    resolver: zodResolver(createShopSchema),
    defaultValues: {
      shop_name: "",
      owner_name: "",
      phone: "",
      area: "",
      address: "",
      password: "",
    },
  });

  function handleOpenChange(next: boolean) {
    if (!next) {
      reset();
      setServerError(null);
    }
    onOpenChange(next);
  }

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await createMutation.mutateAsync(values);
      reset();
      onOpenChange(false);
    } catch (error) {
      const normalized = applyServerFieldErrors(error, setError, SHOP_FIELDS);
      setServerError(normalized.message);
    }
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>إضافة محل جديد</DialogTitle>
          <DialogDescription>
            يُنشأ الحساب نشطًا. لا يوجد endpoint إداري لتعديل كل بيانات المحل بعد الإنشاء.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate>
          <DialogBody className="space-y-4">
            <FormGrid>
              <FormField id="shop_name" label="اسم المحل" required error={errors.shop_name?.message}>
                <Input
                  id="shop_name"
                  {...register("shop_name")}
                  aria-invalid={Boolean(errors.shop_name)}
                  placeholder="محل النور للهواتف"
                />
              </FormField>

              <FormField id="owner_name" label="اسم المالك" required error={errors.owner_name?.message}>
                <Input
                  id="owner_name"
                  {...register("owner_name")}
                  aria-invalid={Boolean(errors.owner_name)}
                  placeholder="عبدالله الشامي"
                />
              </FormField>

              <FormField id="phone" label="رقم الهاتف" required error={errors.phone?.message}>
                <Input
                  id="phone"
                  {...register("phone")}
                  dir="ltr"
                  className="text-start"
                  inputMode="tel"
                  placeholder="7xxxxxxxx"
                  aria-invalid={Boolean(errors.phone)}
                />
              </FormField>

              <FormField id="area" label="المنطقة" required error={errors.area?.message}>
                <Input id="area" {...register("area")} placeholder="عدن" aria-invalid={Boolean(errors.area)} />
              </FormField>

              <FormField
                id="address"
                label="العنوان"
                required
                className="sm:col-span-2"
                error={errors.address?.message}
              >
                <Input
                  id="address"
                  {...register("address")}
                  placeholder="عدن — شارع المطار — جوار مركز النور"
                  aria-invalid={Boolean(errors.address)}
                />
              </FormField>

              <FormField
                id="password"
                label="كلمة المرور"
                required
                hint="8 أحرف على الأقل. تُسلَّم لصاحب المحل بأمان."
                className="sm:col-span-2"
                error={errors.password?.message}
              >
                <PasswordInput
                  id="password"
                  {...register("password")}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.password)}
                />
              </FormField>
            </FormGrid>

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
              إنشاء الحساب
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
