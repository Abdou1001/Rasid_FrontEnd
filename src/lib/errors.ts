import axios, { type AxiosError } from "axios";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { ApiFailure } from "@/types/api";

/**
 * الخطأ الموحّد في التطبيق. الرسائل عربية جاهزة للعرض،
 * ولا تُعرض أي تفاصيل تقنية للمستخدم في الإنتاج.
 */
export class AppError extends Error {
  readonly statusCode?: number;
  readonly fieldErrors?: Record<string, string>;
  readonly isNetworkError: boolean;
  readonly isUnauthorized: boolean;
  readonly isForbidden: boolean;
  readonly isNotFound: boolean;

  constructor(params: {
    message: string;
    statusCode?: number;
    fieldErrors?: Record<string, string>;
    isNetworkError?: boolean;
  }) {
    super(params.message);
    this.name = "AppError";
    this.statusCode = params.statusCode;
    this.fieldErrors = params.fieldErrors;
    this.isNetworkError = params.isNetworkError ?? false;
    this.isUnauthorized = params.statusCode === 401;
    this.isForbidden = params.statusCode === 403;
    this.isNotFound = params.statusCode === 404;
  }
}

const DEFAULT_MESSAGES: Record<number, string> = {
  400: "البيانات المُرسلة غير صحيحة. راجع الحقول وحاول مرة أخرى.",
  401: "انتهت الجلسة أو أنها غير صالحة. يرجى تسجيل الدخول من جديد.",
  403: "لا تملك صلاحية تنفيذ هذه العملية.",
  404: "لم يتم العثور على العنصر المطلوب.",
  409: "لا يمكن تنفيذ العملية بسبب تعارض في البيانات الحالية.",
  422: "تعذّر التحقق من البيانات. راجع الحقول المُظلَّلة.",
  429: "عدد الطلبات كبير. يرجى المحاولة بعد قليل.",
  500: "حدث خطأ في الخادم. يرجى المحاولة لاحقًا.",
  502: "الخادم غير متاح حاليًا. يرجى المحاولة لاحقًا.",
  503: "الخدمة غير متاحة مؤقتًا. يرجى المحاولة لاحقًا.",
  504: "انتهت مهلة استجابة الخادم. يرجى المحاولة لاحقًا.",
};

function statusMessage(status?: number): string {
  if (!status) return "حدث خطأ غير متوقع. يرجى المحاولة لاحقًا.";
  if (status >= 500) return DEFAULT_MESSAGES[status] ?? DEFAULT_MESSAGES[500]!;
  return DEFAULT_MESSAGES[status] ?? "تعذّر إكمال العملية. يرجى المحاولة لاحقًا.";
}

const WRAPPER_SEGMENTS = new Set(["body", "query", "params"]);

function extractFieldName(rawField: unknown): string | undefined {
  if (typeof rawField === "string") {
    const trimmed = rawField.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }

  // أخطاء Zod القياسية تعيد `path` كمصفوفة مثل ["phone"] أو ["body", "phone"]
  if (Array.isArray(rawField)) {
    const segments = rawField
      .map((segment) => (typeof segment === "string" ? segment.trim() : String(segment)))
      .filter((segment) => segment.length > 0 && !WRAPPER_SEGMENTS.has(segment));
    return segments[segments.length - 1];
  }

  return undefined;
}

/**
 * يستخرج أخطاء الحقول من `errors` في استجابة الفشل.
 * يدعم مصفوفات Zod (`{ path: string[], message }`) وكائنات الخرائط (`{ field: string | string[] }`).
 */
export function extractFieldErrors(errors: unknown): Record<string, string> | undefined {
  const result: Record<string, string> = {};

  if (Array.isArray(errors)) {
    for (const item of errors) {
      if (typeof item !== "object" || item === null) continue;

      const record = item as Record<string, unknown>;
      const field = extractFieldName(record.field ?? record.path ?? record.param ?? record.key);
      const message = record.message ?? record.msg ?? record.detail;

      if (field && typeof message === "string" && message.trim().length > 0) {
        result[field] = message.trim();
      }
    }
  } else if (typeof errors === "object" && errors !== null) {
    for (const [key, value] of Object.entries(errors as Record<string, unknown>)) {
      if (typeof value === "string" && value.trim().length > 0) {
        result[key] = value.trim();
      } else if (Array.isArray(value) && typeof value[0] === "string" && value[0].trim().length > 0) {
        result[key] = value[0].trim();
      }
    }
  }

  return Object.keys(result).length > 0 ? result : undefined;
}

/** يربط أخطاء الخادم بحقول React Hook Form المطابقة دون تكرار منطق الفحص. */
export function applyServerFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  allowedFields: readonly (Path<T> & string)[],
): AppError {
  const normalized = normalizeError(error);
  if (normalized.fieldErrors) {
    const allowed = new Set<string>(allowedFields);
    for (const [field, message] of Object.entries(normalized.fieldErrors)) {
      if (allowed.has(field)) {
        setError(field as Path<T>, { type: "server", message });
      }
    }
  }
  return normalized;
}

export function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) return error;

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiFailure>;

    // لا استجابة = شبكة أو مهلة
    if (!axiosError.response) {
      const isTimeout = axiosError.code === "ECONNABORTED";
      return new AppError({
        message: isTimeout
          ? "انتهت مهلة الاتصال بالخادم. تحقّق من الشبكة وحاول مرة أخرى."
          : "تعذّر الاتصال بالخادم. تحقّق من الشبكة أو من عنوان واجهة API.",
        isNetworkError: true,
      });
    }

    const { status, data } = axiosError.response;
    const serverMessage =
      typeof data?.message === "string" && data.message.trim().length > 0
        ? data.message.trim()
        : undefined;

    return new AppError({
      // رسالة الخادم أوضح في أخطاء 4xx، ونحتفظ بالرسالة الافتراضية في 5xx
      message: status >= 500 ? statusMessage(status) : (serverMessage ?? statusMessage(status)),
      statusCode: status,
      fieldErrors: extractFieldErrors(data?.errors),
    });
  }

  if (error instanceof Error) {
    return new AppError({ message: "حدث خطأ غير متوقع. يرجى المحاولة لاحقًا." });
  }

  return new AppError({ message: "حدث خطأ غير متوقع. يرجى المحاولة لاحقًا." });
}

export function getErrorMessage(error: unknown): string {
  return normalizeError(error).message;
}
