"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createPoliceStation,
  togglePoliceStationStatus,
  updatePoliceStation,
} from "@/api/police-stations.api";
import { normalizeError } from "@/lib/errors";
import { queryKeys } from "@/lib/query-keys";
import { readId } from "@/lib/utils";
import type { PoliceStation, PoliceStationPayload } from "@/types/entities";

function invalidateStations(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.policeStations.lists() });
  void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.statistics() });
}

function isCompleteStation(value: unknown): value is PoliceStation {
  return Boolean(
    value && typeof value === "object" && "station_name" in value && readId(value as PoliceStation),
  );
}

export function useCreatePoliceStation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: PoliceStationPayload) => createPoliceStation(payload),
    onSuccess: (station) => {
      toast.success("تم إنشاء المركز بنجاح");
      const createdId = isCompleteStation(station) ? readId(station) : undefined;
      if (createdId) {
        queryClient.setQueryData(queryKeys.policeStations.detail(createdId), station);
      }
      invalidateStations(queryClient);
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}

export function useUpdatePoliceStation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<PoliceStationPayload> }) =>
      updatePoliceStation(id, payload),
    onSuccess: (station, variables) => {
      toast.success("تم تحديث بيانات المركز");
      if (isCompleteStation(station)) {
        queryClient.setQueryData(queryKeys.policeStations.detail(variables.id), station);
      } else {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.policeStations.detail(variables.id),
        });
      }
      invalidateStations(queryClient);
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}

export function useTogglePoliceStationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; nextActive?: boolean }) => togglePoliceStationStatus(id),
    onSuccess: (station, variables) => {
      toast.success(station?.is_active ? "تم تفعيل المركز" : "تم تعطيل المركز");
      if (isCompleteStation(station)) {
        queryClient.setQueryData(queryKeys.policeStations.detail(variables.id), station);
      } else if (variables.id) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.policeStations.detail(variables.id),
        });
      }
      invalidateStations(queryClient);
    },
    onError: (error) => toast.error(normalizeError(error).message),
  });
}
