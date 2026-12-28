import type { Metadata } from "next";
import { ShopDetail } from "@/features/shops/components/shop-detail";

export const metadata: Metadata = {
  title: "تفاصيل محل",
};

export default async function ShopDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ShopDetail shopId={id} />;
}
