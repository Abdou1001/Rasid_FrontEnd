import { request, requestList } from "@/lib/api-client";
import { toQueryParams } from "@/lib/utils";
import type { ListResult } from "@/types/api";
import type { PoliceStation, PoliceStationPayload } from "@/types/entities";
import type { PoliceStationsFilters } from "@/types/filter";

function unwrapStation(results: unknown): PoliceStation {
  if (results && typeof results === "object" && "station" in results) {
    const wrapped = (results as { station?: PoliceStation }).station;
    if (wrapped) return wrapped;
  }
  return results as PoliceStation;
}

/** GET /police-stations/dashboard — كل الأقسام النشطة والمعطلة (§5.2). */
export function getPoliceStations(
  filters: PoliceStationsFilters,
  signal?: AbortSignal,
): Promise<ListResult<PoliceStation>> {
  return requestList<PoliceStation>({
    url: "/police-stations/dashboard",
    method: "GET",
    params: toQueryParams(filters as Record<string, unknown>),
    signal,
  });
}

/** GET /police-stations/:id — تفاصيل قسم (§5.3). */
export async function getPoliceStationById(
  id: string,
  signal?: AbortSignal,
): Promise<PoliceStation> {
  const results = await request<unknown>({
    url: `/police-stations/${id}`,
    method: "GET",
    signal,
  });
  return unwrapStation(results);
}

/** POST /police-stations — يُنشأ القسم نشطًا افتراضيًا (§5.4). */
export async function createPoliceStation(payload: PoliceStationPayload): Promise<PoliceStation> {
  const results = await request<unknown>({
    url: "/police-stations",
    method: "POST",
    data: payload,
  });
  return unwrapStation(results);
}

/** PATCH /police-stations/:id — تعديل بيانات قسم (§5.5). */
export async function updatePoliceStation(
  id: string,
  payload: Partial<PoliceStationPayload>,
): Promise<PoliceStation> {
  const results = await request<unknown>({
    url: `/police-stations/${id}`,
    method: "PATCH",
    data: payload,
  });
  return unwrapStation(results);
}

/** PATCH /police-stations/:id/status — تبديل الحالة بدون body (§5.6). */
export async function togglePoliceStationStatus(id: string): Promise<PoliceStation> {
  const results = await request<unknown>({
    url: `/police-stations/${id}/status`,
    method: "PATCH",
  });
  return unwrapStation(results);
}
