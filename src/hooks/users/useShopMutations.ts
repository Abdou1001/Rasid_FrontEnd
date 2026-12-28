"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { createShop, updateShopPassword, updateShopStatus } from "@/api/users.api";
import { normalizeError } from "@/lib/errors";
import { queryKeys } from "@/lib/query-keys";
import { readId } from "@/lib/utils";
import type {
  CreateShopPayload,
  Shop,
  UpdateShopPasswordPayload,
  UpdateShopStatusPayload,
} from "@/types/entities";

function isCompleteShop(value: unknown): value is Shop {
  return Boolean(
    value && typeof value === "object" && "shop_name" in value && readId(value as Shop),
  );
}

export function useCreateShop() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateShopPayload) => createShop(payload),
    onSuccess: (shop) => {
      toast.success("تم إنشاء حساب المحل بنجاح");
      const createdId = isCompleteShop(shop) ? readId(shop) : undefined;
      if (createdId) {
        queryClient.setQueryData(queryKeys.shops.detail(createdId), shop);
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.shops.lists() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.statistics() });
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}

export function useUpdateShopStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateShopStatusPayload }) =>
      updateShopStatus(id, payload),
    onSuccess: (shop, variables) => {
      toast.success(variables.payload.status ? "تم تفعيل الحساب" : "تم إيقاف الحساب");
      const hasFullEntity = isCompleteShop(shop);
      if (hasFullEntity) {
        queryClient.setQueryData(queryKeys.shops.detail(variables.id), shop);
      } else {
        void queryClient.invalidateQueries({ queryKey: queryKeys.shops.detail(variables.id) });
      }
      void queryClient.invalidateQueries({ queryKey: queryKeys.shops.lists() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.statistics() });
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}

export function useUpdateShopPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateShopPasswordPayload }) =>
      updateShopPassword(id, payload),
    onSuccess: (_data, variables) => {
      toast.success("تم تحديث كلمة المرور");
      void queryClient.invalidateQueries({ queryKey: queryKeys.shops.detail(variables.id) });
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}
