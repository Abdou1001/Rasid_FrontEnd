/**
 * أنواع عقد الاستجابة القياسي وفق FRONTEND_REFERENCE.md §6 و API_DOCUMENTATION.
 * ملاحظة: القوائم تعيد `pagination` في المستوى الأعلى مع `results` كمصفوفة.
 */

export interface ApiSuccess<T> {
  status: "success";
  statusCode: number;
  message?: string;
  results: T;
}

export interface ApiFailure {
  status: "fail" | "error";
  statusCode: number;
  message: string;
  errors?: unknown;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/** استجابة قائمة: `results` مصفوفة و`pagination` في المستوى الأعلى. */
export interface ApiListResponse<T> extends ApiSuccess<T[]> {
  pagination?: Pagination;
}

/** نتيجة قائمة مُطبّعة جاهزة للاستخدام في الجداول. */
export interface ListResult<T> {
  items: T[];
  pagination: Pagination;
}

export interface BaseListParams {
  page?: number;
  limit?: number;
  /** البحث العام. التوثيق يذكر `search` أو `keyword`. */
  search?: string;
  keyword?: string;
}

export const EMPTY_PAGINATION: Pagination = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};
