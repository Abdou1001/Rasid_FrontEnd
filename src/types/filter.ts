import type {
  LostPhoneListParams,
  PoliceStationListParams,
  ShopListParams,
} from "@/types/entities";

/**
 * فلاتر الاستعلامات والقيم الافتراضية الموحّدة.
 * تُستخدَم مباشرة في خطّافات TanStack Query وملفات `src/api/*.api.ts`.
 */

/* ----------------------------------------------------------- Reports */

export type ReportsFilters = LostPhoneListParams;

export const REPORTS_FILTERS: ReportsFilters = {
  page: 1,
  limit: 10,
};

export interface ReportsUiFilters {
  search: string;
  status: "all" | "lost" | "found" | "hidden";
  createdFrom: string;
  createdTo: string;
}

export const DEFAULT_REPORTS_FILTERS: ReportsUiFilters = {
  search: "",
  status: "all",
  createdFrom: "",
  createdTo: "",
};

/* ------------------------------------------------------------- Shops */

export type ShopsFilters = ShopListParams;

export const SHOPS_FILTERS: ShopsFilters = {
  page: 1,
  limit: 10,
};

export interface ShopsUiFilters {
  search: string;
  status: "all" | "true" | "false";
  role: "all" | "user" | "admin";
  createdFrom: string;
  createdTo: string;
}

export const DEFAULT_SHOPS_FILTERS: ShopsUiFilters = {
  search: "",
  status: "all",
  role: "all",
  createdFrom: "",
  createdTo: "",
};

/* --------------------------------------------------- Police Stations */

export type PoliceStationsFilters = PoliceStationListParams;

export const POLICE_STATIONS_FILTERS: PoliceStationsFilters = {
  page: 1,
  limit: 10,
};

export interface StationsUiFilters {
  search: string;
  status: "all" | "true" | "false";
  area: string;
}

export const DEFAULT_STATIONS_FILTERS: StationsUiFilters = {
  search: "",
  status: "all",
  area: "",
};
