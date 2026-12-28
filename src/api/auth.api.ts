import { request } from "@/lib/api-client";
import type { AdminAccount, ChangeAdminPasswordPayload } from "@/types/entities";

export interface AdminLoginPayload {
  phone: string;
  password: string;
}

/**
 * استجابة تسجيل الدخول غير موثّقة الحقول بالكامل؛ لا نعتمد عليها كمصدر
 * للحالة، بل نتحقق دائمًا عبر `getMe` كما تنص المواصفة.
 */
export type AdminLoginResult = Record<string, unknown> & { role?: string };

function unwrapAccount(results: unknown): AdminAccount {
  if (results && typeof results === "object" && "user" in results) {
    const wrapped = (results as { user?: AdminAccount }).user;
    if (wrapped) return wrapped;
  }
  return results as AdminAccount;
}

/** POST /auth/admin-login — يضع الخادم Cookie باسم token من نوع HTTP-only. */
export function adminLogin(payload: AdminLoginPayload): Promise<AdminLoginResult> {
  return request<AdminLoginResult>({
    url: "/auth/admin-login",
    method: "POST",
    data: payload,
  });
}

/**
 * GET /auth/me — يعيد الحساب الحالي.
 * الشكل الموثّق قد يكون الحساب مباشرة أو داخل `user`، لذلك نُطبّع الاثنين.
 */
export async function getMe(signal?: AbortSignal): Promise<AdminAccount> {
  const results = await request<AdminAccount | { user?: AdminAccount }>({
    url: "/auth/me",
    method: "GET",
    signal,
  });
  return unwrapAccount(results);
}

/** PATCH /auth/change-password — تغيير كلمة مرور الحساب الحالي (API_DOCUMENTATION.md §2.5). */
export async function changePassword(payload: ChangeAdminPasswordPayload): Promise<void> {
  await request<unknown>({
    url: "/auth/change-password",
    method: "PATCH",
    data: payload,
  });
}

/** POST /auth/logout — يمسح الجلسة من الخادم. */
export async function logout(): Promise<void> {
  await request<unknown>({ url: "/auth/logout", method: "POST" });
}
