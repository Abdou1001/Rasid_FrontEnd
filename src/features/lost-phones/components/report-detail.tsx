"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowRight, ImageOff, PencilLine, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { DetailList, DetailRow } from "@/components/shared/detail-row";
import { ReportFlags, ReportStatusBadge } from "@/components/shared/status-badge";
import { RemoteImage } from "@/components/shared/remote-image";
import { ImageLightbox } from "@/components/shared/image-lightbox";
import { ReportDeleteDialog } from "@/features/lost-phones/components/report-delete-dialog";
import { ReportEditDialog } from "@/features/lost-phones/components/report-edit-dialog";
import { ReportStatusDialog } from "@/features/lost-phones/components/report-status-dialog";
import { useReport } from "@/features/lost-phones/hooks/use-reports";
import { formatDateTime, getReportImages, readId } from "@/lib/utils";

export function ReportDetail({ reportId }: { reportId: string }) {
  const router = useRouter();
  const reportQuery = useReport(reportId);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const report = reportQuery.data;
  const images = useMemo(() => getReportImages(report), [report]);
  const imageUrls = useMemo(() => images.map((img) => img.url), [images]);

  if (reportQuery.isPending) {
    return (
      <div className="space-y-4" aria-busy="true">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-80 lg:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (reportQuery.isError) {
    return (
      <div className="surface-card">
        <ErrorState
          error={reportQuery.error}
          title="تعذّر تحميل البلاغ"
          onRetry={() => void reportQuery.refetch()}
        />
        <div className="flex justify-center pb-6">
          <Button variant="outline" size="sm" asChild>
            <Link href="/reports">العودة إلى البلاغات</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!report) return null;
  const shopId = readId(report.user);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon-sm" asChild aria-label="رجوع">
            <Link href="/reports">
              <ArrowRight />
            </Link>
          </Button>
          <div>
            <h1 className="text-lg font-bold text-ink">
              {report.brand} {report.model}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <ReportStatusBadge status={report.status} />
              <ReportFlags report={report} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setStatusOpen(true)}>
            <RefreshCw aria-hidden />
            تغيير الحالة
          </Button>
          <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
            <PencilLine aria-hidden />
            تعديل البلاغ
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteOpen(true)}
            disabled={report.is_deleted}
          >
            <Trash2 aria-hidden />
            {report.is_deleted ? "محذوف منطقيًا" : "حذف منطقي"}
          </Button>
        </div>
      </div>

      {report.is_deleted ? (
        <div className="rounded-lg border border-danger/20 bg-danger-soft px-4 py-3 text-sm text-danger">
          هذا البلاغ محذوف منطقيًا — يبقى ظاهرًا في شاشة الإدارة لكنه مستبعد من العرض العام.
          {report.deleted_at ? (
            <span className="block text-xs">تاريخ الحذف: {formatDateTime(report.deleted_at)}</span>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>الصور</CardTitle>
            </CardHeader>
            <CardContent>
              {images.length === 0 ? (
                <p className="flex items-center gap-1.5 text-sm text-muted">
                  <ImageOff className="size-4" aria-hidden />
                  لا توجد صور لهذا البلاغ.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {images.map((image, index) => (
                    <button
                      key={`${String(image.id)}-${index}`}
                      type="button"
                      onClick={() => setLightboxIndex(index)}
                      className="group relative aspect-square overflow-hidden rounded-lg border border-line bg-app"
                      aria-label={`فتح الصورة ${index + 1} بحجم كامل`}
                    >
                      <RemoteImage src={image.url} alt={`صورة البلاغ ${index + 1}`} sizes="160px" />
                      {image.isPrimary ? (
                        <span className="absolute bottom-1 start-1 rounded bg-primary/85 px-1.5 py-0.5 text-[10px] font-medium text-white">
                          رئيسية
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>بيانات الجهاز</CardTitle>
            </CardHeader>
            <CardContent>
              <DetailList>
                <DetailRow label="الماركة">{report.brand}</DetailRow>
                <DetailRow label="الموديل">{report.model}</DetailRow>
                <DetailRow label="IMEI">
                  <span className="ltr-nums">{report.imei || "—"}</span>
                </DetailRow>
                <DetailRow label="IMEI 2">
                  <span className="ltr-nums">{report.imei2 || "—"}</span>
                </DetailRow>
                <DetailRow label="الرقم التسلسلي">
                  <span className="ltr-nums">{report.serial_number || "—"}</span>
                </DetailRow>
                <DetailRow label="اللون">{report.color || "—"}</DetailRow>
                <DetailRow label="السعة">{report.storage || "—"}</DetailRow>
                <DetailRow label="الوصف">
                  <span className="block max-w-md whitespace-pre-line text-start">
                    {report.description || "—"}
                  </span>
                </DetailRow>
              </DetailList>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>المتجر الناشر</CardTitle>
            </CardHeader>
            <CardContent>
              <DetailList>
                <DetailRow label="المحل">{report.user?.shop_name ?? "—"}</DetailRow>
                <DetailRow label="المالك">{report.user?.owner_name ?? "—"}</DetailRow>
                <DetailRow label="المنطقة">{report.user?.area ?? "—"}</DetailRow>
                <DetailRow label="هاتف المحل">
                  <span className="ltr-nums">{report.user?.phone ?? "—"}</span>
                </DetailRow>
              </DetailList>
              {shopId ? (
                <Button variant="outline" size="sm" className="mt-3 w-full" asChild>
                  <Link href={`/shops/${shopId}`}>فتح صفحة المحل</Link>
                </Button>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>بيانات البلاغ</CardTitle>
            </CardHeader>
            <CardContent>
              <DetailList>
                <DetailRow label="رقم التواصل">
                  <span className="ltr-nums">{report.contact ?? "—"}</span>
                </DetailRow>
                <DetailRow label="رقم بديل">
                  <span className="ltr-nums">{report.contact2 ?? "—"}</span>
                </DetailRow>
                <DetailRow label="تاريخ الإنشاء">{formatDateTime(report.created_at)}</DetailRow>
                <DetailRow label="آخر تحديث">{formatDateTime(report.updated_at)}</DetailRow>
                <DetailRow label="انتهاء الصلاحية">{formatDateTime(report.expires_at)}</DetailRow>
              </DetailList>
            </CardContent>
          </Card>
        </div>
      </div>

      <ImageLightbox images={imageUrls} index={lightboxIndex} onIndexChange={setLightboxIndex} />
      {editOpen ? <ReportEditDialog report={report} onClose={() => setEditOpen(false)} /> : null}
      {statusOpen ? <ReportStatusDialog report={report} onClose={() => setStatusOpen(false)} /> : null}
      {deleteOpen ? (
        <ReportDeleteDialog
          report={report}
          onClose={() => setDeleteOpen(false)}
          onDeleted={() => router.push("/reports")}
        />
      ) : null}
    </div>
  );
}
