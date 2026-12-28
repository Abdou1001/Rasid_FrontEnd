import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { ShopsView } from "@/features/shops/components/shops-view";

export const metadata: Metadata = {
  title: "إدارة المحلات",
};

export default function ShopsPage() {
  return (
    <div className="space-y-5">
      <PageHeader
        title="إدارة المحلات"
        description="عرض حسابات المحلات، البحث والفلترة، الإضافة، التفعيل والإيقاف، وتغيير كلمة المرور"
      />
      <ShopsView />
    </div>
  );
}
