import type { Metadata } from "next";
import { Database, FileClock, ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = {
  title: "سجل العمليات",
};

const REQUIRED_ENDPOINT = [
  "قراءة سجلات audit_logs و report_status_history عبر endpoint إداري موثّق.",
  "pagination موحّد بنفس شكل بقية القوائم (total/page/limit/totalPages).",
  "فلاتر: التاريخ من/إلى، نوع العملية، المستخدم المنفّذ، ومعرّف البلاغ.",
  "صلاحية admin إلزامية على الخادم، ومنع أي قراءة عامة لهذه السجلات.",
];

export default function AuditLogsPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="سجل العمليات"
        description="مراجعة من أضاف البلاغ ومن غيّر حالته ومتى — بعد توفّر عقد القراءة من الخادم"
      />

      <Card>
        <CardHeader className="flex-row items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <FileClock className="size-4 text-muted" aria-hidden />
            حالة الميزة
          </CardTitle>
          <Badge variant="warning">بانتظار Backend</Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <EmptyState
            icon={Database}
            title="لا يوجد endpoint موثّق لقراءة السجلات"
            description="يوثّق الـ Backend أنه يسجّل تغييرات الحالة في report_status_history وأحداثًا في audit_logs، لكنه لا يوفّر مسار قراءة لهذه السجلات. وفق قواعد المشروع، لا يتم اختلاق مسار ولا عرض بيانات تجريبية كأنها حقيقية."
            className="py-8"
          />

          <div className="rounded-lg border border-line bg-app/60 p-4">
            <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
              <ShieldAlert className="size-4 text-warning" aria-hidden />
              ما يحتاجه الـ Backend لتفعيل الصفحة
            </p>
            <ul className="space-y-1.5 text-sm text-muted">
              {REQUIRED_ENDPOINT.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-secondary" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs leading-relaxed text-muted">
            إلى حين ذلك، تبقى آخر حالة للبلاغ ومؤشرات الإخفاء/الانتهاء/الحذف المنطقي ظاهرة في صفحة
            تفاصيل البلاغ، وهي بيانات حقيقية من الـ API الحالي.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
