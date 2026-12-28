import {
  History,
  LayoutDashboard,
  Shield,
  Smartphone,
  Store,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  description: string;
  /**
   * حالة عنصر لا يملك عقد قراءة موثّقًا من الـ Backend.
   * لا يُخفى العنصر لكن تُعرض صفحته حالة واضحة بدل بيانات وهمية.
   */
  pendingContract?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "الرئيسية",
    icon: LayoutDashboard,
    description: "لوحة المؤشرات العامة",
  },
  {
    href: "/reports",
    label: "إدارة البلاغات",
    icon: Smartphone,
    description: "كل البلاغات بما فيها المخفية والمنتهية",
  },
  {
    href: "/shops",
    label: "إدارة المحلات",
    icon: Store,
    description: "حسابات المحلات والتفعيل والإيقاف",
  },
  {
    href: "/police-stations",
    label: "مراكز الشرطة",
    icon: Shield,
    description: "أقسام ومراكز الشرطة",
  },
  {
    href: "/audit-logs",
    label: "سجل العمليات",
    icon: History,
    description: "يتطلب endpoint من الخادم",
    pendingContract: true,
  },
];

export function isNavActive(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function findNavItem(pathname: string | null): NavItem | undefined {
  if (!pathname) return undefined;
  return NAV_ITEMS.find((item) => isNavActive(pathname, item.href));
}
