"use client";

import { useQuery } from "@tanstack/react-query";
import { getPoliceStationById } from "@/api/police-stations.api";
import { queryKeys } from "@/lib/query-keys";

export function useOnePoliceStation(id: string) {
  return useQuery({
    queryKey: queryKeys.policeStations.detail(id),
    queryFn: ({ signal }) => getPoliceStationById(id, signal),
    enabled: Boolean(id),
    staleTime: 60_000,
  });
}
