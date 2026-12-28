"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, KeyRound, Power, Smartphone, Store, UserRoundX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/shared/error-state";
import { DetailList, DetailRow } from "@/components/shared/detail-row";
import { ContractNotice } from "@/components/shared/contract-notice";
import { AccountStatusBadge, RoleBadge } from "@/components/shared/status-badge";
import { ShopPasswordDialog } from "@/features/shops/components/shop-password-dialog";
import { ShopStatusDialog } from "@/features/shops/components/shop-status-dialog";
import { useShop } from "@/features/shops/hooks/use-shops";
import { DEFAULT_REPORTS_FILTERS, useFiltersStore } from "@/stores/filters-store";
import { formatDate, formatDateTime } from "@/lib/utils";

export function ShopDetail({ shopId }: { shopId: string }) {
  const router = useRouter();
  const shopQuery = useShop(shopId);
  const setReportsFilters = useFiltersStore((state) => state.setReportsFilters);
  const [statusOpen, setStatusOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);

  if (shopQuery.isPending) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 lg:col-span-2" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }

  if (shopQuery.isError) {
    return (
      <div className="surface-card">
        <ErrorState
          error={shopQuery.error}
          title="تعذّر تحميل بيانات المحل"
          onRetry={() => void shopQuery.refetch()}
        />
        <div className="flex justify-center pb-6">
          <Button variant="outline" size="sm" asChild>
            <Link href="/shops">العودة إلى المحلات</Link>
          </Button>
        </div>
      </div>
    );
  }

  const shop = shopQuery.data;
  if (!shop) return null;

  const isAdminAccount = shop.role === "admin";

  function openShopReports() {
    if (!shop) return;
    setReportsFilters({
      ...DEFAULT_REPORTS_FILTERS,
      search: shop.shop_name || shop.phone || "",
    });
    router.push("/reports");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild aria-label="رجوع">
            <Link href="/shops">
              <ArrowRight />
            </Link>
          </Button>
          <div>
            <h1 className="text-lg font-bold text-ink">{shop.shop_name}</h1>
            <div className="mt-1 flex items-center gap-2">
              <AccountStatusBadge active={Boolean(shop.status)} />
              <RoleBadge role={shop.role} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setPasswordOpen(true)}>
            <KeyRound aria-hidden />
            تغيير كلمة المرور
          </Button>
          <Button
            size="sm"
            variant={shop.status ? "destructive" : "default"}
            onClick={() => setStatusOpen(true)}
            disabled={isAdminAccount}
          >
            {shop.status ? <UserRoundX aria-hidden /> : <Power aria-hidden />}
            {shop.status ? "إيقاف الحساب" : "تفعيل الحساب"}
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>بيانات المحل</CardTitle>
          </CardHeader>
          <CardContent>
            <DetailList>
              <DetailRow label="اسم المحل">{shop.shop_name}</DetailRow>
              <DetailRow label="اسم المالك">{shop.owner_name ?? "—"}</DetailRow>
              <DetailRow label="رقم الهاتف">
                <span className="ltr-nums">{shop.phone ?? "—"}</span>
              </DetailRow>
              <DetailRow label="المنطقة">{shop.area ?? "—"}</DetailRow>
              <DetailRow label="العنوان">{shop.address ?? "—"}</DetailRow>
              <DetailRow label="تاريخ الإنشاء">{formatDate(shop.created_at)}</DetailRow>
              <DetailRow label="آخر تحديث">{formatDateTime(shop.updated_at)}</DetailRow>
            </DetailList>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>حالة الحساب</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">الحالة</span>
                <AccountStatusBadge active={Boolean(shop.status)} />
              </div>
              {!shop.status ? (
                <div className="rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger">
                  <p className="font-semibold">الحساب موقوف</p>
                  {shop.suspended_reason ? <p className="mt-1">السبب: {shop.suspended_reason}</p> : null}
                  {shop.suspended_at ? (
                    <p className="mt-0.5 text-danger/80">منذ {formatDateTime(shop.suspended_at)}</p>
                  ) : null}
                </div>
              ) : (
                <p className="text-xs text-muted">الحساب يستطيع الدخول وإدارة بلاغاته.</p>
              )}
              {isAdminAccount ? (
                <Badge variant="info">لا يمكن إيقاف حساب الأدمن من الواجهة</Badge>
              ) : null}
            </CardContent>
          </Card>

          <ContractNotice dismissible noticeId="shop-admin-edit">
            تعديل بقية بيانات المحل (الاسم/المنطقة/العنوان) غير متاح: لا يوجد endpoint إداري موثّق
            لذلك، و<code className="ltr-nums">PATCH /users/profile</code> يخص الحساب الحالي فقط.
          </ContractNotice>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Store className="size-4 text-muted" aria-hidden />
                بلاغات المحل
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs leading-relaxed text-muted">
              <p>
                يمكنك البحث مباشرة عن بلاغات هذا المحل في صفحة «إدارة البلاغات».
              </p>
              <Button variant="outline" size="sm" className="w-full" onClick={openShopReports}>
                <Smartphone aria-hidden />
                عرض بلاغات المحل
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {statusOpen ? <ShopStatusDialog shop={shop} onClose={() => setStatusOpen(false)} /> : null}
      {passwordOpen ? <ShopPasswordDialog shop={shop} onClose={() => setPasswordOpen(false)} /> : null}
    </div>
  );
}
