import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";
import { env, resolvedApiBaseUrl } from "@/lib/env";
import { normalizeError } from "@/lib/errors";
import {
  EMPTY_PAGINATION,
  type ApiListResponse,
  type ApiSuccess,
  type ListResult,
  type Pagination,
} from "@/types/api";

/**
 * عميل HTTP موحّد (Axios).
 * - المصادقة تعتمد على HTTP-only Cookie، لذلك `withCredentials` إلزامي.
 * - في المتصفح يُوجَّه عبر `/api` (Next.js rewrites) لتجنّب أخطاء CORS.
 * - لا يُضاف ترويسة Authorization من أي مصدر تخميني.
 * - لا يُضبط Content-Type يدويًا مع FormData (المتصفح يحدد boundary).
 */
export const apiClient = axios.create({
  baseURL: resolvedApiBaseUrl,
  withCredentials: true,
  timeout: env.apiTimeout,
  headers: { Accept: "application/json" },
});

if (env.mockEnabled) {
  /*
   * طبقة بيانات تجريبية للعرض المحلي فقط.
   * تُحمَّل ديناميكيًا وعند تفعيل العلم صراحةً، فلا تدخل مسار الإنتاج.
   */
  apiClient.defaults.adapter = async (config) => {
    const { handleMockRequest } = await import("@/lib/mock/handler");
    return handleMockRequest(config);
  };
}

export const UNAUTHORIZED_EVENT = "rasid:unauthorized";
/** يُطلق بعد نجاح تسجيل الدخول لإعادة تفعيل قراءة الجلسة */
export const AUTHENTICATED_EVENT = "rasid:authenticated";

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    // طلب مُلغى عبر AbortSignal (TanStack Query): نعيده كما هو حتى تتجاهله المكتبة بصمت
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    const url = axios.isAxiosError(error) ? (error.config?.url ?? "") : "";

    if (process.env.NODE_ENV !== "production" && axios.isAxiosError(error) && !error.response) {
      console.error("[API Network Error]", {
        baseURL: error.config?.baseURL,
        url,
        code: error.code,
        message: error.message,
      });
    }

    /*
     * جلسة غير صالحة: تُبلَّغ طبقة المصادقة لتُفرِّغ الحالة وتوجّه إلى /login.
     * تُستثنى مسارات المصادقة نفسها لتفادي حلقة إعادة التحقق.
     */
    const isAuthEndpoint = url.includes("/auth/");
    if (status === 401 && !isAuthEndpoint && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT));
    }

    return Promise.reject(normalizeError(error));
  },
);

/** يعيد `results` فقط. */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.request<ApiSuccess<T>>(config);
  return response.data?.results as T;
}

/** يعيد الاستجابة الكاملة (مفيد عند الحاجة إلى `message`). */
export async function requestFull<T>(config: AxiosRequestConfig): Promise<ApiSuccess<T>> {
  const response = await apiClient.request<ApiSuccess<T>>(config);
  return response.data;
}

/**
 * يعيد قائمة مُطبّعة مع `pagination`.
 * `pagination` موثّقة في المستوى الأعلى من الاستجابة.
 */
export async function requestList<T>(config: AxiosRequestConfig): Promise<ListResult<T>> {
  const response = await apiClient.request<ApiListResponse<T>>(config);
  const body = response.data;
  const results: unknown = body?.results;

  const items = Array.isArray(results)
    ? (results as T[])
    : Array.isArray((results as { data?: unknown })?.data)
      ? (results as { data: T[] }).data
      : [];

  const pagination = normalizePagination(body?.pagination, items.length, config.params);

  return { items, pagination };
}

export function normalizePagination(
  pagination: Partial<Pagination> | undefined,
  itemCount: number,
  params: unknown,
): Pagination {
  const rawPage = Number((params as Record<string, unknown> | undefined)?.page ?? 1);
  const rawLimit = Number((params as Record<string, unknown> | undefined)?.limit ?? 10);
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit = Number.isFinite(rawLimit) && rawLimit >= 1 ? Math.floor(rawLimit) : 10;

  if (!pagination) {
    const inferredHasNext = itemCount >= limit;
    return {
      ...EMPTY_PAGINATION,
      total: itemCount,
      page,
      limit,
      totalPages: inferredHasNext ? page + 1 : page,
      hasNextPage: inferredHasNext,
      hasPrevPage: page > 1,
    };
  }

  const resolvedLimit =
    Number.isFinite(Number(pagination.limit)) && Number(pagination.limit) >= 1
      ? Math.floor(Number(pagination.limit))
      : limit;
  const resolvedTotal =
    Number.isFinite(Number(pagination.total)) && Number(pagination.total) >= 0
      ? Math.floor(Number(pagination.total))
      : itemCount;
  const resolvedPage =
    Number.isFinite(Number(pagination.page)) && Number(pagination.page) >= 1
      ? Math.floor(Number(pagination.page))
      : page;
  const computedTotalPages =
    resolvedTotal === 0 ? 0 : Math.ceil(resolvedTotal / resolvedLimit);
  const resolvedTotalPages =
    pagination.totalPages !== undefined && Number.isFinite(Number(pagination.totalPages))
      ? Math.max(0, Math.floor(Number(pagination.totalPages)))
      : computedTotalPages;

  return {
    total: resolvedTotal,
    page: resolvedPage,
    limit: resolvedLimit,
    totalPages: resolvedTotalPages,
    hasNextPage:
      pagination.hasNextPage !== undefined
        ? Boolean(pagination.hasNextPage)
        : resolvedPage < resolvedTotalPages,
    hasPrevPage:
      pagination.hasPrevPage !== undefined
        ? Boolean(pagination.hasPrevPage)
        : resolvedPage > 1,
  };
}

/**
 * تجهيز طلب FormData.
 * لا يُضبط Content-Type يدويًا: المتصفح/axios يحدد multipart/boundary تلقائيًا.
 */
export function withFormData(data: FormData, config: AxiosRequestConfig = {}): AxiosRequestConfig {
  return { ...config, data };
}

export type { AxiosResponse };
