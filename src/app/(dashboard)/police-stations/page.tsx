import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { StationsView } from "@/features/police-stations/components/stations-view";

export const metadata: Metadata = {
  title: "مراكز الشرطة",
};

export default function PoliceStationsPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="مراكز الشرطة"
        description="عرض مراكز وأقسام الشرطة النشطة والمعطلة، إضافتها وتعديلها والتحكم بحالتها"
      />
      <StationsView />
    </div>
  );
}
