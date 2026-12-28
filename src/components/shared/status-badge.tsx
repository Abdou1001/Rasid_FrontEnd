import { ArchiveX, Clock, EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { LostPhone, LostPhoneStatus } from "@/types/entities";

/**
 * شارات الحالة الدلالية. لا تعتمد على اللون وحده: النص والأيقونة حاضرين دائمًا
 * (متطلب الوصولية في FRONTEND_REFERENCE.md §12).
 */
export function ReportStatusBadge({ status }: { status?: LostPhoneStatus | string | null }) {
  switch (status) {
    case "found":
      return (
        <Badge variant="success">
          <CheckIcon />
          تم العثور عليه
        </Badge>
      );
    case "hidden":
      return (
        <Badge variant="hidden">
          <EyeOff className="size-3" aria-hidden />
          مخفي إداريًا
        </Badge>
      );
    case "lost":
      return <Badge variant="warning">مفقود</Badge>;
    default:
      return <Badge variant="neutral">غير محدد</Badge>;
  }
}

export function AccountStatusBadge({ active }: { active: boolean }) {
  return active ? <Badge variant="success">نشط</Badge> : <Badge variant="danger">موقوف</Badge>;
}

export function RoleBadge({ role }: { role?: string | null }) {
  if (role === "admin") return <Badge variant="primary">أدمن</Badge>;
  if (role === "user") return <Badge variant="neutral">محل</Badge>;
  return <Badge variant="neutral">—</Badge>;
}

/** مؤشرات الإخفاء/الانتهاء/الحذف المنطقي إن أعادها الـ API. */
export function ReportFlags({ report }: { report: LostPhone }) {
  const flags: React.ReactNode[] = [];

  if (report.is_deleted) {
    flags.push(
      <Badge key="deleted" variant="danger">
        <ArchiveX className="size-3" aria-hidden />
        محذوف منطقيًا
      </Badge>,
    );
  }
  if (report.is_expired) {
    flags.push(
      <Badge key="expired" variant="neutral">
        <Clock className="size-3" aria-hidden />
        منتهي
      </Badge>,
    );
  }

  if (flags.length === 0) return <span className="text-muted">—</span>;
  return <span className="flex flex-wrap items-center gap-1">{flags}</span>;
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden>
      <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
