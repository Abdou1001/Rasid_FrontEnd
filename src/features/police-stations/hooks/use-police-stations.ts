"use client";

export { usePoliceStations as usePoliceStationsList } from "@/hooks/police-stations/usePoliceStations";
export { useOnePoliceStation as usePoliceStation } from "@/hooks/police-stations/useOnePoliceStation";
export {
  useCreatePoliceStation,
  useTogglePoliceStationStatus,
  useUpdatePoliceStation,
} from "@/hooks/police-stations/usePoliceStationMutations";
