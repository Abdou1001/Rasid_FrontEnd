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
import { FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { useUpdateShopPassword } from "@/features/shops/hooks/use-shops";
import { shopPasswordSchema, type ShopPasswordValues } from "@/features/shops/schemas/shop-schema";
import { applyServerFieldErrors } from "@/lib/errors";
import { readId } from "@/lib/utils";
import type { Shop } from "@/types/entities";

interface ShopPasswordDialogProps {
  shop: Shop;
  onClose: () => void;
}

const PASSWORD_FIELDS = ["password", "password_confirm"] as const;

/** PATCH /users/:id/password — تغيير كلمة مرور محل بواسطة الأدمن. */
export function ShopPasswordDialog({ shop, onClose }: ShopPasswordDialogProps) {
  const passwordMutation = useUpdateShopPassword();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ShopPasswordValues>({
    resolver: zodResolver(shopPasswordSchema),
    defaultValues: { password: "", password_confirm: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await passwordMutation.mutateAsync({ id: readId(shop) ?? "", payload: values });
      onClose();
    } catch (error) {
      const normalized = applyServerFieldErrors(error, setError, PASSWORD_FIELDS);
      setServerError(normalized.message);
    }
  });

  return (
    <Dialog open onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>تغيير كلمة مرور المحل</DialogTitle>
          <DialogDescription>{shop.shop_name}</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate>
          <DialogBody className="space-y-4">
            <FormField id="new-password" label="كلمة المرور الجديدة" required error={errors.password?.message}>
              <PasswordInput
                id="new-password"
                autoComplete="new-password"
                {...register("password")}
                aria-invalid={Boolean(errors.password)}
              />
            </FormField>

            <FormField
              id="new-password-confirm"
              label="تأكيد كلمة المرور"
              required
              error={errors.password_confirm?.message}
            >
              <PasswordInput
                id="new-password-confirm"
                autoComplete="new-password"
                {...register("password_confirm")}
                aria-invalid={Boolean(errors.password_confirm)}
              />
            </FormField>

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
            <Button type="submit" loading={isSubmitting || passwordMutation.isPending}>
              تحديث كلمة المرور
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
