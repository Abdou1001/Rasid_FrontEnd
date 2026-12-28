import { DashboardShell } from "@/components/layout/dashboard-shell";
import { RequireAdmin } from "@/features/auth/components/require-admin";

/**
 * تخطيط لوحة الإدارة (Server Component).
 * الحماية هنا لتجربة الاستخدام فقط؛ الـ Backend هو مرجع الصلاحيات.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAdmin>
      <DashboardShell>{children}</DashboardShell>
    </RequireAdmin>
  );
}
