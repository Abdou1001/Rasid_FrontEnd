"use client";

import { create } from "zustand";
import {
  DEFAULT_REPORTS_FILTERS,
  DEFAULT_SHOPS_FILTERS,
  DEFAULT_STATIONS_FILTERS,
  type ReportsUiFilters,
  type ShopsUiFilters,
  type StationsUiFilters,
} from "@/types/filter";

export {
  DEFAULT_REPORTS_FILTERS,
  DEFAULT_SHOPS_FILTERS,
  DEFAULT_STATIONS_FILTERS,
  type ReportsUiFilters as ReportsFilterState,
  type ShopsUiFilters as ShopsFilterState,
  type StationsUiFilters as StationsFilterState,
};

const now = new Date();

interface FiltersState {
  reports: ReportsUiFilters;
  reportsPage: number;
  shops: ShopsUiFilters;
  shopsPage: number;
  stations: StationsUiFilters;
  stationsPage: number;
  analyticsYear: number;
  analyticsMonth: number;

  setReportsFilters: (next: ReportsUiFilters) => void;
  setReportsPage: (page: number) => void;
  resetReportsFilters: () => void;

  setShopsFilters: (next: ShopsUiFilters) => void;
  setShopsPage: (page: number) => void;
  resetShopsFilters: () => void;

  setStationsFilters: (next: StationsUiFilters) => void;
  setStationsPage: (page: number) => void;
  resetStationsFilters: () => void;

  setAnalyticsPeriod: (year: number, month: number) => void;
  resetAll: () => void;
}

/**
 * حالة الفلاتر والترقيم داخل الجلسة (في الذاكرة فقط — بلا تخزين محلي).
 * تحافظ على الفلتر ورقم الصفحة عند الانتقال لصفحة تفاصيل والعودة للقائمة.
 */
export const useFiltersStore = create<FiltersState>()((set) => ({
  reports: DEFAULT_REPORTS_FILTERS,
  reportsPage: 1,
  shops: DEFAULT_SHOPS_FILTERS,
  shopsPage: 1,
  stations: DEFAULT_STATIONS_FILTERS,
  stationsPage: 1,
  analyticsYear: now.getFullYear(),
  analyticsMonth: now.getMonth() + 1,

  setReportsFilters: (reports) => set({ reports, reportsPage: 1 }),
  setReportsPage: (reportsPage) => set({ reportsPage }),
  resetReportsFilters: () => set({ reports: DEFAULT_REPORTS_FILTERS, reportsPage: 1 }),

  setShopsFilters: (shops) => set({ shops, shopsPage: 1 }),
  setShopsPage: (shopsPage) => set({ shopsPage }),
  resetShopsFilters: () => set({ shops: DEFAULT_SHOPS_FILTERS, shopsPage: 1 }),

  setStationsFilters: (stations) => set({ stations, stationsPage: 1 }),
  setStationsPage: (stationsPage) => set({ stationsPage }),
  resetStationsFilters: () => set({ stations: DEFAULT_STATIONS_FILTERS, stationsPage: 1 }),

  setAnalyticsPeriod: (analyticsYear, analyticsMonth) => set({ analyticsYear, analyticsMonth }),

  resetAll: () => {
    const current = new Date();
    set({
      reports: DEFAULT_REPORTS_FILTERS,
      reportsPage: 1,
      shops: DEFAULT_SHOPS_FILTERS,
      shopsPage: 1,
      stations: DEFAULT_STATIONS_FILTERS,
      stationsPage: 1,
      analyticsYear: current.getFullYear(),
      analyticsMonth: current.getMonth() + 1,
    });
  },
}));
