import { z } from "zod";

const DEFAULT_API_BASE_URL = "http://localhost:5000/api";
const DEFAULT_API_TIMEOUT = 45_000;

const envSchema = z.object({
  apiBaseUrl: z
    .string()
    .trim()
    .min(1)
    .transform((url) => url.replace(/\/+$/, ""))
    .catch(DEFAULT_API_BASE_URL),
  apiTimeout: z.coerce
    .number()
    .int()
    .min(1_000)
    .max(120_000)
    .catch(DEFAULT_API_TIMEOUT),
  /**
   * عند التفعيل (الافتراضي: true)، يستخدم المتصفح مسارًا نسبيًا `/api`
   * ويقوم Next.js rewrites بتمرير الطلب إلى الـ Backend لتفادي أخطاء CORS.
   * لتعطيله والاتصال المباشر اضبط NEXT_PUBLIC_USE_API_PROXY=false.
   */
  useApiProxy: z
    .string()
    .optional()
    .transform((value) => value !== "false"),
  mockEnabled: z
    .string()
    .optional()
    .transform((value) => value === "true"),
});

/**
 * إعدادات الواجهة المقروءة من متغيّرات البيئة العامة مع تحقق آمن بـ Zod.
 * لا تُوضع أي أسرار في متغيّرات NEXT_PUBLIC_*.
 */
export const env = envSchema.parse({
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? DEFAULT_API_BASE_URL,
  apiTimeout: process.env.NEXT_PUBLIC_API_TIMEOUT ?? DEFAULT_API_TIMEOUT,
  useApiProxy: process.env.NEXT_PUBLIC_USE_API_PROXY,
  mockEnabled: process.env.NEXT_PUBLIC_ENABLE_MOCK,
});

export const isServer = typeof window === "undefined";

/**
 * عنوان الأساس الفعلي لـ Axios:
 * - في المتصفح ومع تفعيل البروكسي → `/api` (Same-Origin، بدون CORS).
 * - في وضع العرض التجريبي أو عند تعطيل البروكسي → `env.apiBaseUrl`.
 */
export const resolvedApiBaseUrl =
  !isServer && env.useApiProxy && !env.mockEnabled ? "/api" : env.apiBaseUrl;
