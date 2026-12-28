import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ReportsView } from "@/features/lost-phones/components/reports-view";

export const metadata: Metadata = {
  title: "إدارة البلاغات",
};

export default function ReportsPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="إدارة البلاغات"
        description="مراجعة بلاغات الهواتف المفقودة، تعديلها، تغيير حالاتها، وإخفاؤها أو حذفها منطقيًا"
      />
      <ReportsView />
    </div>
  );
}
