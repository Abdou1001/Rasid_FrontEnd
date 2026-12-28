/**
 * مفاتيح الاستعلامات المركزية.
 * كل مفتاح يتضمن الفلاتر والترقيم حتى يعمل الكاش بدقة عند تغييرها.
 */
export const queryKeys = {
  auth: {
    me: () => ["auth", "me"] as const,
  },
  dashboard: {
    all: ["dashboard"] as const,
    statistics: () => ["dashboard", "statistics"] as const,
    monthly: (year: number, month: number) => ["dashboard", "monthly", year, month] as const,
  },
  shops: {
    all: ["shops"] as const,
    lists: () => ["shops", "list"] as const,
    list: (params: Record<string, unknown>) => ["shops", "list", params] as const,
    details: () => ["shops", "detail"] as const,
    detail: (id: string) => ["shops", "detail", id] as const,
  },
  reports: {
    all: ["reports"] as const,
    lists: () => ["reports", "list"] as const,
    list: (params: Record<string, unknown>) => ["reports", "list", params] as const,
    details: () => ["reports", "detail"] as const,
    detail: (id: string) => ["reports", "detail", id] as const,
  },
  policeStations: {
    all: ["police-stations"] as const,
    lists: () => ["police-stations", "list"] as const,
    list: (params: Record<string, unknown>) => ["police-stations", "list", params] as const,
    details: () => ["police-stations", "detail"] as const,
    detail: (id: string) => ["police-stations", "detail", id] as const,
  },
} as const;
