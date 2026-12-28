"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateMyProfile } from "@/api/users.api";
import { normalizeError } from "@/lib/errors";
import { queryKeys } from "@/lib/query-keys";
import type { UpdateProfilePayload } from "@/types/entities";

/** PATCH /users/profile — تحديث بيانات حساب الأدمن الحالي (§3.3). */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateProfilePayload) => updateMyProfile(payload),
    onSuccess: (account) => {
      toast.success("تم تحديث بيانات الحساب");
      if (account && typeof account === "object" && "role" in account) {
        queryClient.setQueryData(queryKeys.auth.me(), account);
      } else {
        void queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      }
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}
