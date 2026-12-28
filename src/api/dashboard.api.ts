import { z } from "zod";
import { request } from "@/lib/api-client";
import type { DashboardStatistics, MonthlyStatistics } from "@/types/entities";

/** تحقق Zod مطابق لاستجابة GET /dashboard/statistics الفعلية */
export const dashboardStatisticsSchema = z.object({
  totalPhones: z.coerce.number().finite().nonnegative().catch(0),
  lostPhones: z.coerce.number().finite().nonnegative().catch(0),
  foundPhones: z.coerce.number().finite().nonnegative().catch(0),
  totalUsers: z.coerce.number().finite().nonnegative().catch(0),
});

/** تحقق Zod مطابق لاستجابة GET /dashboard/monthly-statistics الفعلية */
export const monthlyStatisticsSchema = z.object({
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2000),
  phonesAdded: z.coerce.number().finite().nonnegative().catch(0),
  usersAdded: z.coerce.number().finite().nonnegative().catch(0),
});

/** GET /dashboard/statistics — الإحصائيات العامة للوحة التحكم. */
export async function getDashboardStatistics(signal?: AbortSignal): Promise<DashboardStatistics> {
  const results = await request<unknown>({
    url: "/dashboard/statistics",
    method: "GET",
    signal,
  });
  return dashboardStatisticsSchema.parse(results ?? {});
}

/** GET /dashboard/monthly-statistics?month=M&year=YYYY — الإحصائيات الشهرية. */
export async function getMonthlyStatistics(
  year: number,
  month: number,
  signal?: AbortSignal,
): Promise<MonthlyStatistics> {
  const results = await request<unknown>({
    url: "/dashboard/monthly-statistics",
    method: "GET",
    params: { month: String(month), year: String(year) },
    signal,
  });
  return monthlyStatisticsSchema.parse({
    month,
    year,
    ...(typeof results === "object" && results !== null ? results : {}),
  });
}
