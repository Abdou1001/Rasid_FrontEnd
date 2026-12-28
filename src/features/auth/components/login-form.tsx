"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { useAdminLogin } from "@/features/auth/hooks/use-admin-login";
import { loginSchema, type LoginValues } from "@/features/auth/schemas/login-schema";
import { applyServerFieldErrors } from "@/lib/errors";
import { env } from "@/lib/env";

const LOGIN_FIELDS = ["phone", "password"] as const;

/** منع open redirect: المسار المسموح داخلي فقط. */
function safeNextPath(value: string | null): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginMutation = useAdminLogin();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const account = await loginMutation.mutateAsync(values);
      toast.success(
        `أهلًا ${account?.name ?? account?.owner_name ?? account?.shop_name ?? "بك"}، تم تسجيل الدخول بنجاح`,
      );
      router.replace(safeNextPath(searchParams.get("next")));
      router.refresh();
    } catch (error) {
      const normalized = applyServerFieldErrors(error, setError, LOGIN_FIELDS);
      toast.error(normalized.message);
    }
  });

  const pending = isSubmitting || loginMutation.isPending;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <FormField id="phone" label="رقم الهاتف" required error={errors.phone?.message}>
        <Input
          id="phone"
          {...register("phone")}
          placeholder="7xxxxxxxx"
          inputMode="tel"
          autoComplete="username"
          dir="ltr"
          className="text-start"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "phone-error" : undefined}
        />
      </FormField>

      <FormField id="password" label="كلمة المرور" required error={errors.password?.message}>
        <PasswordInput
          id="password"
          {...register("password")}
          autoComplete="current-password"
          placeholder="••••••••"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
        />
      </FormField>

      {loginMutation.isError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{loginMutation.error.message}</span>
        </div>
      ) : null}

      <Button type="submit" size="lg" className="w-full" loading={pending}>
        <LogIn aria-hidden />
        دخول لوحة الإدارة
      </Button>

      <p className="text-center text-xs leading-relaxed text-muted">
        الدخول مقتصر على حسابات الإدارة. لا يوجد تسجيل حساب جديد من هذه الواجهة.
      </p>

      {env.mockEnabled ? (
        <p className="rounded-lg border border-dashed border-secondary bg-secondary-soft/40 px-3 py-2 text-center text-[11px] leading-relaxed text-primary-800">
          وضع العرض التجريبي مفعّل (بيانات وهمية محلية). الدخول:{" "}
          <span className="ltr-nums font-semibold">777000111</span> /{" "}
          <span className="ltr-nums font-semibold">Admin@12345</span>
        </p>
      ) : null}
    </form>
  );
}
