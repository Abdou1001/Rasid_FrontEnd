"use client";

import { AppSidebar } from "@/components/layout/app-sidebar";
import { Topbar } from "@/components/layout/topbar";
import { useUiStore } from "@/stores/ui-store";
import { cn } from "@/lib/utils";

/** غلاف تخطيط لوحة الإدارة — يتكيّف بسلاسة مع حالة طيّ الشريط الجانبي. */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);

  return (
    <div className="min-h-dvh bg-app">
      <AppSidebar />
      <div
        className={cn(
          "transition-[padding] duration-200",
          collapsed ? "lg:ps-[4.5rem]" : "lg:ps-[16.5rem]",
        )}
      >
        <Topbar />
        <main className="mx-auto w-full max-w-[1440px] px-3 py-4 sm:px-6 sm:py-6 lg:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
