"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TableId = "reports" | "shops" | "policeStations";

export type ColumnVisibilityMap = Record<string, boolean>;

const DEFAULT_VISIBILITY: Record<TableId, ColumnVisibilityMap> = {
  reports: {
    serial: false,
    imei: true,
    color: true,
    status: true,
    flags: true,
    created_at: true,
  },
  shops: {
    owner_name: true,
    phone: true,
    area: true,
    status: true,
    role: true,
    created_at: true,
  },
  policeStations: {
    area: true,
    phone_number: true,
    address: true,
    notes: false,
    status: true,
    created_at: true,
  },
};

interface TablePreferencesState {
  columnVisibility: Record<TableId, ColumnVisibilityMap>;
  setColumnVisibility: (
    tableId: TableId,
    updater: ColumnVisibilityMap | ((prev: ColumnVisibilityMap) => ColumnVisibilityMap),
  ) => void;
  resetTablePreferences: (tableId: TableId) => void;
}

/**
 * تفضيلات إظهار أعمدة جداول TanStack Table محفوظة محليًا عبر Zustand.
 * تُفعَّل `skipHydration` لضمان توافق تام مع SSR في Next.js.
 */
export const useTablePreferencesStore = create<TablePreferencesState>()(
  persist(
    (set) => ({
      columnVisibility: DEFAULT_VISIBILITY,

      setColumnVisibility: (tableId, updater) =>
        set((state) => {
          const current = state.columnVisibility[tableId] ?? DEFAULT_VISIBILITY[tableId];
          const next = typeof updater === "function" ? updater(current) : updater;
          return {
            columnVisibility: {
              ...state.columnVisibility,
              [tableId]: next,
            },
          };
        }),

      resetTablePreferences: (tableId) =>
        set((state) => ({
          columnVisibility: {
            ...state.columnVisibility,
            [tableId]: DEFAULT_VISIBILITY[tableId],
          },
        })),
    }),
    {
      name: "rasid:table-preferences",
      skipHydration: true,
      merge: (persisted, current) => {
        const stored = persisted as Partial<TablePreferencesState> | undefined;
        if (!stored?.columnVisibility) return current;
        return {
          ...current,
          columnVisibility: {
            reports: { ...DEFAULT_VISIBILITY.reports, ...stored.columnVisibility.reports },
            shops: { ...DEFAULT_VISIBILITY.shops, ...stored.columnVisibility.shops },
            policeStations: {
              ...DEFAULT_VISIBILITY.policeStations,
              ...stored.columnVisibility.policeStations,
            },
          },
        };
      },
    },
  ),
);
