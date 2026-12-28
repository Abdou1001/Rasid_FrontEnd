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
import { useChangePassword } from "@/features/auth/hooks/use-change-password";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/features/auth/schemas/login-schema";
import { applyServerFieldErrors } from "@/lib/errors";

interface ChangePasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PASSWORD_FIELDS = ["current_password", "password", "password_confirm"] as const;

/** PATCH /auth/change-password — تغيير كلمة مرور حساب الأدمن الحالي (§2.5). */
export function ChangePasswordDialog({ open, onOpenChange }: ChangePasswordDialogProps) {
  const mutation = useChangePassword();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      current_password: "",
      password: "",
      password_confirm: "",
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
      await mutation.mutateAsync(values);
      reset();
      onOpenChange(false);
    } catch (error) {
      const normalized = applyServerFieldErrors(error, setError, PASSWORD_FIELDS);
      setServerError(normalized.message);
    }
  });

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>تغيير كلمة المرور</DialogTitle>
          <DialogDescription>أدخل كلمة المرور الحالية ثم كلمة المرور الجديدة.</DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate>
          <DialogBody className="space-y-4">
            <FormField
              id="admin-current-password"
              label="كلمة المرور الحالية"
              required
              error={errors.current_password?.message}
            >
              <PasswordInput
                id="admin-current-password"
                autoComplete="current-password"
                {...register("current_password")}
                aria-invalid={Boolean(errors.current_password)}
                aria-describedby={errors.current_password ? "admin-current-password-error" : undefined}
              />
            </FormField>

            <FormField
              id="admin-new-password"
              label="كلمة المرور الجديدة"
              required
              hint="8 أحرف على الأقل ومختلفة عن الحالية."
              error={errors.password?.message}
            >
              <PasswordInput
                id="admin-new-password"
                autoComplete="new-password"
                {...register("password")}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "admin-new-password-error" : undefined}
              />
            </FormField>

            <FormField
              id="admin-password-confirm"
              label="تأكيد كلمة المرور الجديدة"
              required
              error={errors.password_confirm?.message}
            >
              <PasswordInput
                id="admin-password-confirm"
                autoComplete="new-password"
                {...register("password_confirm")}
                aria-invalid={Boolean(errors.password_confirm)}
                aria-describedby={errors.password_confirm ? "admin-password-confirm-error" : undefined}
              />
            </FormField>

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
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              إلغاء
            </Button>
            <Button type="submit" loading={isSubmitting || mutation.isPending}>
              حفظ كلمة المرور
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
