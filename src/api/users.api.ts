import { request, requestList } from "@/lib/api-client";
import { toQueryParams } from "@/lib/utils";
import type { ListResult } from "@/types/api";
import type {
  AdminAccount,
  CreateShopPayload,
  Shop,
  UpdateProfilePayload,
  UpdateShopPasswordPayload,
  UpdateShopStatusPayload,
} from "@/types/entities";
import type { ShopsFilters } from "@/types/filter";

function unwrapUser<T>(results: unknown): T {
  if (results && typeof results === "object" && "user" in results) {
    const wrapped = (results as { user?: T }).user;
    if (wrapped) return wrapped;
  }
  return results as T;
}

/** GET /users — قائمة المحلات مع الترقيم والبحث والفلاتر الموثقة (§3.1). */
export function getShops(
  filters: ShopsFilters,
  signal?: AbortSignal,
): Promise<ListResult<Shop>> {
  return requestList<Shop>({
    url: "/users",
    method: "GET",
    params: toQueryParams(filters as Record<string, unknown>),
    signal,
  });
}

/** GET /users/:id — تفاصيل محل (§3.4). */
export async function getShopById(id: string, signal?: AbortSignal): Promise<Shop> {
  const results = await request<unknown>({ url: `/users/${id}`, method: "GET", signal });
  return unwrapUser<Shop>(results);
}

/** POST /users — إنشاء حساب محل بالحقول الموثقة فقط (§3.2). */
export async function createShop(payload: CreateShopPayload): Promise<Shop> {
  const results = await request<unknown>({ url: "/users", method: "POST", data: payload });
  return unwrapUser<Shop>(results);
}

/** PATCH /users/profile — تعديل الملف الشخصي للمستخدم الحالي (§3.3). */
export async function updateMyProfile(payload: UpdateProfilePayload): Promise<AdminAccount> {
  const results = await request<unknown>({
    url: "/users/profile",
    method: "PATCH",
    data: payload,
  });
  return unwrapUser<AdminAccount>(results);
}

/** PATCH /users/:id/status — تفعيل/إيقاف حساب (§3.6). */
export async function updateShopStatus(
  id: string,
  payload: UpdateShopStatusPayload,
): Promise<Shop> {
  const results = await request<unknown>({
    url: `/users/${id}/status`,
    method: "PATCH",
    data: payload,
  });
  return unwrapUser<Shop>(results);
}

/** PATCH /users/:id/password — تغيير كلمة مرور محل بواسطة الأدمن (§3.5). */
export function updateShopPassword(
  id: string,
  payload: UpdateShopPasswordPayload,
): Promise<unknown> {
  return request<unknown>({ url: `/users/${id}/password`, method: "PATCH", data: payload });
}
