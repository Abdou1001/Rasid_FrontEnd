"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { useUpdateShopStatus } from "@/features/shops/hooks/use-shops";
import { suspendReasonSchema } from "@/features/shops/schemas/shop-schema";
import { applyServerFieldErrors } from "@/lib/errors";
import { readId } from "@/lib/utils";
import type { Shop } from "@/types/entities";

type SuspendReasonValues = z.infer<typeof suspendReasonSchema>;

interface ShopStatusDialogProps {
  /** يُمرَّر دائمًا مع فتح المكوّن شرطيًا من الأب، فتُهيَّأ الحالة عند كل فتح */
  shop: Shop;
  onClose: () => void;
}

const REASON_FIELDS = ["reason"] as const;

/** تفعيل/إيقاف حساب محل — إيقاف الحساب يتطلب تأكيدًا وسببًا اختياريًا (RHF + Zod). */
export function ShopStatusDialog({ shop, onClose }: ShopStatusDialogProps) {
  const statusMutation = useUpdateShopStatus();
  const isSuspending = shop.status === true;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SuspendReasonValues>({
    resolver: zodResolver(suspendReasonSchema),
    defaultValues: { reason: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await statusMutation.mutateAsync({
        id: readId(shop) ?? "",
        payload: {
          status: !shop.status,
          reason: isSuspending && values.reason?.trim() ? values.reason.trim() : undefined,
        },
      });
      onClose();
    } catch (error) {
      applyServerFieldErrors(error, setError, REASON_FIELDS);
    }
  });

  const busy = isSubmitting || statusMutation.isPending;

  return (
    <Dialog open onOpenChange={(next) => (busy || next ? undefined : onClose())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isSuspending ? "إيقاف حساب المحل" : "تفعيل حساب المحل"}</DialogTitle>
          <DialogDescription>
            {isSuspending
              ? "سيمنع إيقاف الحساب صاحب المحل من الدخول إلى التطبيق وإضافة البلاغات. يمكن التراجع في أي وقت."
              : "سيستعيد المحل القدرة على الدخول وإدارة بلاغاته."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} noValidate>
          <DialogBody className="space-y-3">
            <p className="rounded-lg bg-app px-3 py-2 text-xs font-medium text-ink">
              {shop.shop_name}
            </p>
            {isSuspending ? (
              <FormField
                id="suspend-reason"
                label="سبب الإيقاف (اختياري)"
                error={errors.reason?.message}
              >
                <Textarea
                  id="suspend-reason"
                  {...register("reason")}
                  placeholder="مثال: مخالفة سياسة النشر"
                  maxLength={250}
                  className="min-h-16"
                  aria-invalid={Boolean(errors.reason)}
                />
              </FormField>
            ) : null}
          </DialogBody>

          <DialogFooter>
            <Button type="button" variant="outline" disabled={busy} onClick={onClose}>
              إلغاء
            </Button>
            <Button
              type="submit"
              variant={isSuspending ? "destructive" : "default"}
              loading={busy}
            >
              {isSuspending ? "تأكيد الإيقاف" : "تأكيد التفعيل"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
