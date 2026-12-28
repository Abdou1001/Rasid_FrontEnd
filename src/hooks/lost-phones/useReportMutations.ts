"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createReport,
  deleteReport,
  updateReport,
  updateReportStatus,
  type UpdateReportInput,
} from "@/api/lost-phones.api";
import { normalizeError } from "@/lib/errors";
import { queryKeys } from "@/lib/query-keys";
import { readId } from "@/lib/utils";
import type {
  CreateLostPhoneFields,
  LostPhone,
  UpdateLostPhoneStatusPayload,
} from "@/types/entities";

function invalidateReportScopes(
  queryClient: ReturnType<typeof useQueryClient>,
  id?: string,
  invalidateDetail = true,
) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.reports.lists() });
  if (id && invalidateDetail) {
    void queryClient.invalidateQueries({ queryKey: queryKeys.reports.detail(id) });
  }
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.statistics() });
}

function isCompleteReport(value: unknown): value is LostPhone {
  return Boolean(
    value && typeof value === "object" && "brand" in value && readId(value as LostPhone),
  );
}

export function useCreateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ fields, images }: { fields: CreateLostPhoneFields; images: File[] }) =>
      createReport(fields, images),
    onSuccess: (report) => {
      toast.success("تم إنشاء البلاغ بنجاح");
      const createdId = isCompleteReport(report) ? readId(report) : undefined;
      if (createdId) {
        queryClient.setQueryData(queryKeys.reports.detail(createdId), report);
      }
      invalidateReportScopes(queryClient, undefined, false);
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}

export function useUpdateReportStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateLostPhoneStatusPayload }) =>
      updateReportStatus(id, payload),
    onSuccess: (report, variables) => {
      const labels: Record<string, string> = {
        lost: "تم تحويل البلاغ إلى «مفقود»",
        found: "تم تحويل البلاغ إلى «تم العثور عليه»",
        hidden: "تم إخفاء البلاغ إداريًا",
      };
      toast.success(labels[variables.payload.status] ?? "تم تحديث حالة البلاغ");
      const hasFullEntity = isCompleteReport(report);
      if (hasFullEntity) {
        queryClient.setQueryData(queryKeys.reports.detail(variables.id), report);
      }
      invalidateReportScopes(queryClient, variables.id, !hasFullEntity);
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}

export function useUpdateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateReportInput }) => updateReport(id, input),
    onSuccess: (report, variables) => {
      toast.success("تم تحديث البلاغ");
      const hasFullEntity = isCompleteReport(report);
      if (hasFullEntity) {
        queryClient.setQueryData(queryKeys.reports.detail(variables.id), report);
      }
      invalidateReportScopes(queryClient, variables.id, !hasFullEntity);
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}

export function useDeleteReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteReport(id),
    onSuccess: (_data, id) => {
      toast.success("تم حذف البلاغ منطقيًا (Soft delete)");
      invalidateReportScopes(queryClient, id, true);
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}
