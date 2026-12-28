import type { Metadata } from "next";
import { ReportDetail } from "@/features/lost-phones/components/report-detail";

export const metadata: Metadata = {
  title: "تفاصيل البلاغ",
};

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ReportDetail reportId={id} />;
}
