"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UiState {
  /** طيّ الشريط الجانبي على الشاشات الكبيرة لمنح الجداول مساحة أكبر */
  sidebarCollapsed: boolean;
  /** حالة قائمة الجوال الجانبية */
  mobileSidebarOpen: boolean;
  /** تنبيهات العقد التي أخفاها المستخدم (تحفظ محليًا بدون أي بيانات حساسة) */
  dismissedNotices: Record<string, boolean>;

  toggleSidebarCollapsed: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  dismissNotice: (id: string) => void;
  isNoticeDismissed: (id: string) => boolean;
}

/**
 * مخزن حالة الواجهة العامة (Zustand).
 * لا يحتوي أي بيانات خادم أو رموز مصادقة — فقط تفضيلات عرض غير حساسة.
 * يُفعَّل `skipHydration` لتجنّب تعارض SSR/Hydration في Next.js 16.
 */
export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      mobileSidebarOpen: false,
      dismissedNotices: {},

      toggleSidebarCollapsed: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
      dismissNotice: (id) =>
        set((state) => ({
          dismissedNotices: { ...state.dismissedNotices, [id]: true },
        })),
      isNoticeDismissed: (id) => Boolean(get().dismissedNotices[id]),
    }),
    {
      name: "rasid:ui-preferences",
      skipHydration: true,
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        dismissedNotices: state.dismissedNotices,
      }),
    },
  ),
);
