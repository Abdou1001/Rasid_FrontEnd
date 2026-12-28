import { request, requestList, withFormData } from "@/lib/api-client";
import { toQueryParams } from "@/lib/utils";
import type { ListResult } from "@/types/api";
import type {
  CreateLostPhoneFields,
  LostPhone,
  UpdateLostPhoneStatusPayload,
} from "@/types/entities";
import type { ReportsFilters } from "@/types/filter";

function unwrapReport(results: unknown): LostPhone {
  if (results && typeof results === "object") {
    const wrapped = results as { lostPhone?: LostPhone; report?: LostPhone };
    if (wrapped.lostPhone) return wrapped.lostPhone;
    if (wrapped.report) return wrapped.report;
  }
  return results as LostPhone;
}

/**
 * GET /lost-phones/dashboard — نقطة العرض الإدارية (§4.2).
 * تُعيد كل البلاغات بما فيها المخفية والمنتهية والمحذوفة منطقيًا.
 */
export function getReports(
  filters: ReportsFilters,
  signal?: AbortSignal,
): Promise<ListResult<LostPhone>> {
  return requestList<LostPhone>({
    url: "/lost-phones/dashboard",
    method: "GET",
    params: toQueryParams(filters as Record<string, unknown>),
    signal,
  });
}

/** GET /lost-phones/:id — تفاصيل بلاغ (§4.4). */
export async function getReportById(id: string, signal?: AbortSignal): Promise<LostPhone> {
  const results = await request<unknown>({
    url: `/lost-phones/${id}`,
    method: "GET",
    signal,
  });
  return unwrapReport(results);
}

/** بناء FormData للإنشاء بالحقول الموثقة. لا يُضبط Content-Type يدويًا. */
export function buildCreateReportForm(fields: CreateLostPhoneFields, images: File[]): FormData {
  const form = new FormData();
  form.append("brand", fields.brand);
  form.append("model", fields.model);
  form.append("contact", fields.contact);

  const optional = [
    "serial_number",
    "imei",
    "imei2",
    "color",
    "storage",
    "description",
    "contact2",
  ] as const;

  for (const key of optional) {
    const value = fields[key];
    if (typeof value === "string" && value.trim().length > 0) {
      form.append(key, value.trim());
    }
  }

  for (const image of images) {
    form.append("images", image);
  }

  return form;
}

/** POST /lost-phones — multipart/form-data. الخادم يتولى الضغط والرفع (§4.5). */
export async function createReport(
  fields: CreateLostPhoneFields,
  images: File[],
): Promise<LostPhone> {
  const form = buildCreateReportForm(fields, images);
  const results = await request<unknown>(
    withFormData(form, { url: "/lost-phones", method: "POST" }),
  );
  return unwrapReport(results);
}

export interface UpdateReportInput {
  fields: Partial<CreateLostPhoneFields>;
  /** صور جديدة تُضاف (حتى 5 إجمالًا). */
  newImages?: File[];
  /** معرّفات الصور الحالية المطلوب حذفها (أرقام وفق §4.6، أو روابط كتوافق خلفي). */
  deletedImages?: Array<number | string>;
  /** استبدال جميع الصور السابقة بالصور الجديدة (§4.6). */
  replaceImages?: boolean;
}

/** PATCH /lost-phones/:id (§4.6) — يدعم JSON أو multipart/form-data. */
export async function updateReport(id: string, input: UpdateReportInput): Promise<LostPhone> {
  const { fields, newImages = [], deletedImages = [], replaceImages = false } = input;
  const hasNewImages = newImages.length > 0;

  if (!hasNewImages) {
    const payload: Record<string, unknown> = { ...fields };
    if (!replaceImages && deletedImages.length > 0) {
      payload.deleted_images = deletedImages;
    }
    if (replaceImages) {
      payload.replace_images = true;
    }

    const results = await request<unknown>({
      url: `/lost-phones/${id}`,
      method: "PATCH",
      data: payload,
    });
    return unwrapReport(results);
  }

  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value === "string" && value.trim().length > 0) {
      form.append(key, value.trim());
    }
  }
  if (!replaceImages) {
    for (const imageId of deletedImages) {
      form.append("deleted_images[]", String(imageId));
    }
  } else {
    form.append("replace_images", "true");
  }
  for (const image of newImages) {
    form.append("images", image);
  }

  const results = await request<unknown>(
    withFormData(form, { url: `/lost-phones/${id}`, method: "PATCH" }),
  );
  return unwrapReport(results);
}

/** PATCH /lost-phones/:id/status — lost | found | hidden (hidden للأدمن فقط) (§4.7). */
export async function updateReportStatus(
  id: string,
  payload: UpdateLostPhoneStatusPayload,
): Promise<LostPhone> {
  const results = await request<unknown>({
    url: `/lost-phones/${id}/status`,
    method: "PATCH",
    data: payload,
  });
  return unwrapReport(results);
}

/** DELETE /lost-phones/:id — حذف منطقي (Soft delete) (§4.8). */
export function deleteReport(id: string): Promise<unknown> {
  return request<unknown>({ url: `/lost-phones/${id}`, method: "DELETE" });
}
