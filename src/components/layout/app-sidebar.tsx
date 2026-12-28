"use client";

import { LogOut, PanelRightClose, PanelRightOpen } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

/** الشريط الجانبي الثابت على الشاشات الكبيرة مع إمكانية الطيّ (محفوظة عبر Zustand). */
export function AppSidebar() {
  const { signOut, isSigningOut, account } = useAuth();
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleCollapsed = useUiStore((state) => state.toggleSidebarCollapsed);

  const displayName = account?.name ?? account?.owner_name ?? account?.shop_name ?? "حساب الإدارة";

  return (
    <aside
      className={cn(
        "fixed inset-y-0 start-0 z-30 hidden flex-col bg-primary transition-[width] duration-200 lg:flex",
        collapsed ? "w-[4.5rem]" : "w-[16.5rem]",
      )}
    >
      <div
        className={cn(
          "flex h-16 items-center border-b border-white/10",
          collapsed ? "justify-center px-2" : "justify-between px-4",
        )}
      >
        <Logo variant="light" showText={!collapsed} />
        {!collapsed ? (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={toggleCollapsed}
            className="text-secondary hover:bg-white/10 hover:text-white"
            aria-label="طيّ القائمة الجانبية"
          >
            <PanelRightClose className="size-4" />
          </Button>
        ) : null}
      </div>

      {collapsed ? (
        <div className="flex justify-center border-b border-white/10 py-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={toggleCollapsed}
                className="text-secondary hover:bg-white/10 hover:text-white"
                aria-label="توسيع القائمة الجانبية"
              >
                <PanelRightOpen className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">توسيع القائمة</TooltipContent>
          </Tooltip>
        </div>
      ) : null}

      <SidebarNav collapsed={collapsed} />

      <div className="border-t border-white/10 p-2.5">
        {!collapsed ? (
          <p className="truncate px-2 pb-2 text-[11px] text-secondary/70">{displayName}</p>
        ) : null}
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="w-full text-secondary hover:bg-white/10 hover:text-white"
                onClick={() => void signOut()}
                loading={isSigningOut}
                aria-label="تسجيل الخروج"
              >
                <LogOut aria-hidden />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="left">تسجيل الخروج</TooltipContent>
          </Tooltip>
        ) : (
          <Button
            variant="ghost"
            className="w-full justify-start text-secondary hover:bg-white/10 hover:text-white"
            onClick={() => void signOut()}
            loading={isSigningOut}
          >
            <LogOut aria-hidden />
            تسجيل الخروج
          </Button>
        )}
      </div>
    </aside>
  );
}
