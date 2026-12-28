import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const DATE_LOCALE = "ar-u-nu-latn-ca-gregory";

const dateFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const dateTimeFormatter = new Intl.DateTimeFormat(DATE_LOCALE, {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** يعيد "—" بدل رمز خطأ عند قيمة غير صالحة أو غائبة. */
export function formatDate(value?: string | null): string {
  const date = parseDate(value);
  return date ? dateFormatter.format(date) : "—";
}

export function formatDateTime(value?: string | null): string {
  const date = parseDate(value);
  return date ? dateTimeFormatter.format(date) : "—";
}

function parseDate(value?: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

const numberFormatter = new Intl.NumberFormat(DATE_LOCALE);

export function formatNumber(value?: number | null): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return numberFormatter.format(value);
}

/** يضيف الصفر البادئ لعرض الشهر في حقول النموذج. */
export function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * يقرأ معرّف الكيان من `_id` أو `id` (نصيًا أو رقميًا) ويعيده كنص دائمًا.
 */
export function readId(
  entity: { _id?: string | number; id?: string | number } | null | undefined,
): string | undefined {
  if (!entity) return undefined;
  const raw = entity._id ?? entity.id;
  if (raw === undefined || raw === null || raw === "") return undefined;
  return String(raw);
}

export interface NormalizedPhoneImage {
  id: number | string;
  url: string;
  isPrimary: boolean;
}

/**
 * يطبّع صور البلاغ من `phone_images` (العقد الموثّق في API_DOCUMENTATION.md §4.1)
 * مع توافق خلفي مع `images: string[]`. تُرتَّب الصورة الرئيسية أولًا.
 */
export function getReportImages(
  report:
    | {
        phone_images?: Array<{ id: number | string; image_url: string; is_primary?: boolean }> | null;
        images?: string[] | null;
      }
    | null
    | undefined,
): NormalizedPhoneImage[] {
  if (!report) return [];

  if (Array.isArray(report.phone_images) && report.phone_images.length > 0) {
    return report.phone_images
      .filter((img) => Boolean(img && typeof img.image_url === "string" && img.image_url.length > 0))
      .map((img) => ({
        id: img.id,
        url: img.image_url,
        isPrimary: Boolean(img.is_primary),
      }))
      .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  }

  if (Array.isArray(report.images) && report.images.length > 0) {
    return report.images
      .filter((url) => typeof url === "string" && url.length > 0)
      .map((url, index) => ({
        id: url,
        url,
        isPrimary: index === 0,
      }));
  }

  return [];
}

/** يحذف القيم الفارغة قبل إرسالها كـ query params. */
export function toQueryParams<T extends Record<string, unknown>>(input: T): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined || value === null || value === "" || value === "all") continue;
    params[key] = String(value);
  }
  return params;
}

/** عناوين الواجهة العربية للحالات. */
export const LOST_PHONE_STATUS_LABELS: Record<string, string> = {
  lost: "مفقود",
  found: "تم العثور عليه",
  hidden: "مخفي إداريًا",
};

export function statusLabel(status?: string | null): string {
  if (!status) return "—";
  return LOST_PHONE_STATUS_LABELS[status] ?? status;
}

export function initials(name?: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed) return "ر";
  const parts = trimmed.split(/\s+/).slice(0, 2);
  return parts.map((part) => part.charAt(0)).join("");
}
