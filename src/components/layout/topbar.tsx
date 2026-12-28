"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { AccountMenu } from "@/components/layout/account-menu";
import { findNavItem } from "@/components/layout/nav";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useUiStore } from "@/stores/ui-store";

/** الشريط العلوي: عنوان الصفحة، مسار التنقل، وقائمة الحساب + Drawer على الجوال (Zustand). */
export function Topbar() {
  const pathname = usePathname();
  const current = findNavItem(pathname);
  const mobileOpen = useUiStore((state) => state.mobileSidebarOpen);
  const setMobileOpen = useUiStore((state) => state.setMobileSidebarOpen);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/70">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="فتح القائمة"
          >
            <Menu />
          </Button>
          <SheetContent>
            <SheetTitle className="sr-only">قائمة التنقل</SheetTitle>
            <SheetDescription className="sr-only">أقسام لوحة الإدارة</SheetDescription>
            <div className="border-b border-white/10 px-4 py-4">
              <Logo variant="light" />
            </div>
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="min-w-0 flex-1">
          <nav aria-label="مسار التنقل" className="flex items-center gap-1 text-[11px] text-muted">
            <Link href="/" className="transition-colors hover:text-primary">
              لوحة الإدارة
            </Link>
            {current && current.href !== "/" ? (
              <>
                <ChevronLeft className="size-3" aria-hidden />
                <span className="truncate font-medium text-ink/80">{current.label}</span>
              </>
            ) : null}
          </nav>
          <h2 className="truncate text-sm font-bold text-ink">
            {current?.label ?? "لوحة الإدارة"}
          </h2>
        </div>

        <AccountMenu />
      </div>
    </header>
  );
}
