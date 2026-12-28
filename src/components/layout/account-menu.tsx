"use client";

import { useState } from "react";
import { KeyRound, LogOut, UserPen, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChangePasswordDialog } from "@/features/auth/components/change-password-dialog";
import { EditProfileDialog } from "@/features/auth/components/edit-profile-dialog";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { initials } from "@/lib/utils";

/** قائمة حساب الأدمن في الشريط العلوي مع تعديل الملف الشخصي وتغيير كلمة المرور. */
export function AccountMenu() {
  const { account, signOut, isSigningOut } = useAuth();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const displayName = account?.name ?? account?.owner_name ?? account?.shop_name ?? "حساب الإدارة";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex items-center gap-2 rounded-lg border border-transparent px-1.5 py-1 transition-colors hover:border-line hover:bg-app focus-visible:outline-2 focus-visible:outline-primary"
          aria-label="قائمة الحساب"
        >
          <Avatar className="size-8 text-xs">{initials(displayName)}</Avatar>
          <span className="hidden text-start sm:block">
            <span className="block text-xs font-semibold leading-tight text-ink">{displayName}</span>
            <span className="block text-[11px] leading-tight text-muted">مسؤول النظام</span>
          </span>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="min-w-56">
          <DropdownMenuLabel>الحساب الحالي</DropdownMenuLabel>
          <div className="px-3 pb-2 text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <UserRound className="size-3.5" aria-hidden />
              {displayName}
            </span>
            {account?.phone ? (
              <span className="ltr-nums mt-1 block text-[11px] text-ink/70">{account.phone}</span>
            ) : null}
          </div>
          <DropdownMenuSeparator />
          {account ? (
            <DropdownMenuItem onSelect={() => setProfileOpen(true)}>
              <UserPen aria-hidden />
              تعديل بيانات الحساب
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onSelect={() => setPasswordOpen(true)}>
            <KeyRound aria-hidden />
            تغيير كلمة المرور
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            destructive
            disabled={isSigningOut}
            onSelect={(event) => {
              event.preventDefault();
              void signOut();
            }}
          >
            <LogOut aria-hidden />
            {isSigningOut ? "جارٍ تسجيل الخروج…" : "تسجيل الخروج"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
      {profileOpen && account ? (
        <EditProfileDialog account={account} onClose={() => setProfileOpen(false)} />
      ) : null}
    </>
  );
}
