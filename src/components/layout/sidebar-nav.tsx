"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock3 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { NAV_ITEMS, isNavActive } from "@/components/layout/nav";
import { cn } from "@/lib/utils";

interface SidebarNavProps {
  onNavigate?: () => void;
  collapsed?: boolean;
}

export function SidebarNav({ onNavigate, collapsed = false }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label="التنقل الرئيسي" className="flex-1 overflow-y-auto px-2.5 py-4">
      <ul className="space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon, pendingContract }) => {
          const active = isNavActive(pathname, href);
          const link = (
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              aria-label={collapsed ? label : undefined}
              className={cn(
                "group flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors",
                collapsed ? "justify-center px-2" : "gap-3 px-3",
                active
                  ? "bg-white text-primary shadow-sm"
                  : "text-secondary hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon
                className={cn("size-4.5 shrink-0", active ? "text-primary" : "text-secondary/90")}
                aria-hidden
              />
              {!collapsed ? (
                <>
                  <span className="flex-1 truncate">{label}</span>
                  {pendingContract ? (
                    <span
                      title="يتطلب endpoint من الخادم"
                      className={cn(
                        "flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold",
                        active ? "bg-primary-50 text-primary" : "bg-white/10 text-secondary",
                      )}
                    >
                      <Clock3 className="size-3" aria-hidden />
                      قريبًا
                    </span>
                  ) : null}
                </>
              ) : null}
            </Link>
          );

          return (
            <li key={href}>
              {collapsed ? (
                <Tooltip>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="left">{label}</TooltipContent>
                </Tooltip>
              ) : (
                link
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
