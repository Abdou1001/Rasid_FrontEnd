import { QueryClient, isServer } from "@tanstack/react-query";
import { AppError } from "@/lib/errors";

function shouldRetry(failureCount: number, error: unknown): boolean {
  // لا نكرّر أخطاء العميل: 4xx لن تتحسن بإعادة المحاولة
  if (error instanceof AppError && error.statusCode && error.statusCode < 500) {
    return false;
  }
  return failureCount < 2;
}

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // إحصائيات الخادم مخزنة في Redis لمدة 5 دقائق؛ لا نبالغ في التحديث
        staleTime: 60_000,
        gcTime: 5 * 60_000,
        retry: shouldRetry,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/** QueryClient واحد للمتصفح، وجديد لكل طلب على الخادم. */
export function getQueryClient(): QueryClient {
  if (isServer) return createQueryClient();
  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}
