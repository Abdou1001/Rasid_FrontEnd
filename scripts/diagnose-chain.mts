/**
 * تشخيص سلسلة الطلب كاملة عبر axios الحقيقي + api-client + الطبقة التجريبية.
 * يُشغَّل بـ: npx tsx scripts/diagnose-chain.mts
 */
process.env.NEXT_PUBLIC_ENABLE_MOCK = "true";
process.env.NEXT_PUBLIC_API_BASE_URL = "http://localhost:5000/api";

const store = new Map<string, string>();
(globalThis as unknown as { window: unknown }).window = {
  sessionStorage: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  },
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  dispatchEvent: () => true,
};

const { apiClient, request } = await import("../src/lib/api-client.ts");
const { env } = await import("../src/lib/env.ts");

console.log("mockEnabled (بعد القراءة):", env.mockEnabled);
console.log("baseURL:", env.apiBaseUrl);
console.log("adapter مُخصّص؟", typeof apiClient.defaults.adapter === "function");

const started = Date.now();
try {
  const result = await Promise.race([
    request({ url: "/auth/me", method: "GET" }),
    new Promise((_, reject) => setTimeout(() => reject(new Error("TIMEOUT بعد 10 ثوان")), 10_000)),
  ]);
  console.log("النتيجة:", result);
} catch (error) {
  console.log("خطأ:", (error as Error).message, "| بعد", Date.now() - started, "ms");
}

try {
  const login = await request({
    url: "/auth/admin-login",
    method: "POST",
    data: { phone: "777000111", password: "Admin@12345" },
  });
  console.log("login ok:", Boolean(login));
  const me = await request({ url: "/auth/me", method: "GET" });
  console.log("me:", me);
} catch (error) {
  console.log("خطأ في الدخول:", (error as Error).message);
}
