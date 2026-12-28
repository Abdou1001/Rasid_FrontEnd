"use client";

import { useEffect, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/features/auth/providers/auth-provider";
import { getQueryClient } from "@/lib/query-client";
import { useTablePreferencesStore } from "@/stores/table-preferences-store";
import { useUiStore } from "@/stores/ui-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(getQueryClient);

  // استعادة تفضيلات الواجهة والأعمدة بعد mount لتفادي أي تعارض مع SSR/Hydration
  useEffect(() => {
    void useUiStore.persist.rehydrate();
    void useTablePreferencesStore.persist.rehydrate();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider delayDuration={250}>
        <AuthProvider>{children}</AuthProvider>
      </TooltipProvider>
      <Toaster
        dir="rtl"
        position="top-left"
        closeButton
        duration={4000}
        toastOptions={{
          classNames: {
            toast: "font-sans",
          },
        }}
      />
    </QueryClientProvider>
  );
}
