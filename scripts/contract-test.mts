/**
 * اختبارات عقد سريعة (تشغيل يدوي) لطبقة الخدمات والطبقة التجريبية والتحليل الدفاعي.
 * تُشغَّل بـ: npm run test:contract
 */
import assert from "node:assert/strict";

/* بيئة متصفح مصغّرة لطبقة mock (sessionStorage فقط) */
const store = new Map<string, string>();
(globalThis as unknown as { window: unknown }).window = {
  sessionStorage: {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  },
};

const { handleMockRequest } = await import("../src/lib/mock/handler.ts");
const { dashboardStatisticsSchema, monthlyStatisticsSchema } = await import("../src/api/dashboard.api.ts");
const { getReportImages, readId } = await import("../src/lib/utils.ts");
const { extractFieldErrors } = await import("../src/lib/errors.ts");
const { normalizePagination } = await import("../src/lib/api-client.ts");

type Cfg = Record<string, unknown>;

async function call(method: string, url: string, data?: unknown, params?: Cfg) {
  const config = { method, url, data, params, headers: {} } as never;
  try {
    const response = await handleMockRequest(config);
    return {
      ok: true as const,
      status: response.status,
      body: response.data as Record<string, unknown>,
    };
  } catch (error) {
    const err = error as { response?: { status: number; data: Record<string, unknown> } };
    return {
      ok: false as const,
      status: err.response?.status,
      message: String(err.response?.data?.message),
    };
  }
}

let passed = 0;
async function test(name: string, fn: () => Promise<void> | void) {
  try {
    await fn();
    passed += 1;
    console.log(`✓ ${name}`);
  } catch (error) {
    console.error(`✗ ${name}`);
    console.error(error);
    process.exitCode = 1;
  }
}

await test("رفض الدخول بدون جلسة على /auth/me", async () => {
  const res = await call("GET", "/auth/me");
  assert.equal(res.ok, false);
  assert.equal(res.status, 401);
});

await test("رفض بيانات دخول خاطئة", async () => {
  const res = await call("POST", "/auth/admin-login", JSON.stringify({ phone: "777000111", password: "x" }));
  assert.equal(res.ok, false);
  assert.equal(res.status, 401);
});

await test("تسجيل دخول الأدمن ثم /auth/me يعيد admin", async () => {
  const login = await call("POST", "/auth/admin-login", JSON.stringify({ phone: "777000111", password: "Admin@12345" }));
  assert.equal(login.ok, true);
  const me = await call("GET", "/auth/me");
  assert.equal(me.ok, true);
  assert.equal((me.body.results as { role: string }).role, "admin");
});

await test("تغيير كلمة مرور الأدمن عبر PATCH /auth/change-password", async () => {
  const wrong = await call("PATCH", "/auth/change-password", {
    current_password: "WrongPassword",
    password: "NewPassword123",
    password_confirm: "NewPassword123",
  });
  assert.equal(wrong.ok, false);
  assert.equal(wrong.status, 401);

  const ok = await call("PATCH", "/auth/change-password", {
    current_password: "Admin@12345",
    password: "NewPassword123",
    password_confirm: "NewPassword123",
  });
  assert.equal(ok.ok, true);

  // إرجاع كلمة المرور الأصلية لبقية الاختبارات
  const restore = await call("PATCH", "/auth/change-password", {
    current_password: "NewPassword123",
    password: "Admin@12345",
    password_confirm: "Admin@12345",
  });
  assert.equal(restore.ok, true);
});

await test("تعديل ملف الأدمن عبر PATCH /users/profile", async () => {
  const res = await call("PATCH", "/users/profile", { area: "صنعاء - التحرير" });
  assert.equal(res.ok, true);
  assert.equal((res.body.results as { area: string }).area, "صنعاء - التحرير");
});

await test("الإحصائيات تحتوي الحقول الأربع الفعلية", async () => {
  const res = await call("GET", "/dashboard/statistics");
  assert.equal(res.ok, true);
  const parsed = dashboardStatisticsSchema.parse(res.body.results);
  for (const key of ["totalPhones", "lostPhones", "foundPhones", "totalUsers"] as const) {
    assert.equal(typeof parsed[key], "number", `الحقل ${key} مفقود`);
  }
});

await test("قائمة المحلات: pagination في المستوى الأعلى + فلترة الحالة", async () => {
  const res = await call("GET", "/users", undefined, { page: 1, limit: 5, status: "false" });
  assert.equal(res.ok, true);
  const pagination = res.body.pagination as Record<string, number | boolean>;
  assert.equal(pagination.page, 1);
  assert.equal(pagination.limit, 5);
  const items = res.body.results as Array<{ status: boolean }>;
  assert.ok(items.every((shop) => shop.status === false), "الفلترة لم تُطبَّق");
});

await test("البحث في البلاغات يعمل بـ search وتطبيع phone_images", async () => {
  const res = await call("GET", "/lost-phones/dashboard", undefined, { search: "iPhone", limit: 10 });
  const items = res.body.results as Array<{ model: string; phone_images?: Array<{ id: number; image_url: string; is_primary?: boolean }> }>;
  assert.ok(items.length > 0);
  assert.ok(items.every((report) => report.model.toLowerCase().includes("iphone")));
  const withImg = items.find((item) => (item.phone_images?.length ?? 0) > 0);
  assert.ok(withImg, "يجب أن يحتوي البلاغ على phone_images");
  const normalized = getReportImages(withImg);
  assert.ok(normalized.length > 0);
  assert.equal(normalized[0]!.isPrimary, true);
});

await test("تطبيع معرّفات رقمية ونصية عبر readId", () => {
  assert.equal(readId({ id: 15 }), "15");
  assert.equal(readId({ _id: "abc" }), "abc");
  assert.equal(readId(null), undefined);
});

await test("حذف صورة بالمعرّف الرقمي عبر deleted_images", async () => {
  const list = await call("GET", "/lost-phones/dashboard", undefined, { limit: 20 });
  const target = (list.body.results as Array<{ _id: string; phone_images?: Array<{ id: number; image_url: string }> }>).find(
    (item) => (item.phone_images?.length ?? 0) >= 2,
  )!;
  const firstImageId = target.phone_images![0]!.id;
  const beforeCount = target.phone_images!.length;

  const updated = await call("PATCH", `/lost-phones/${target._id}`, {
    deleted_images: [firstImageId],
  });
  assert.equal(updated.ok, true);
  const afterImages = (updated.body.results as { phone_images: Array<{ id: number }> }).phone_images;
  assert.equal(afterImages.length, beforeCount - 1);
  assert.ok(afterImages.every((img) => img.id !== firstImageId));
});

await test("استخراج أخطاء التحقق Zod (path كمصفوفة) وخرائط الكائنات", () => {
  const zodErrors = extractFieldErrors([
    { path: ["body", "phone"], message: "رقم الهاتف غير صالح" },
    { path: ["password"], message: "قصيرة جدًا" },
  ]);
  assert.deepEqual(zodErrors, {
    phone: "رقم الهاتف غير صالح",
    password: "قصيرة جدًا",
  });

  const mapErrors = extractFieldErrors({ email: ["غير صالح"] });
  assert.deepEqual(mapErrors, { email: "غير صالح" });
});

await test("normalizePagination يحسب hasNextPage و hasPrevPage عند غيابهما", () => {
  const page1 = normalizePagination({ total: 25, page: 1, limit: 10 }, 10, { page: 1, limit: 10 });
  assert.equal(page1.totalPages, 3);
  assert.equal(page1.hasNextPage, true);
  assert.equal(page1.hasPrevPage, false);

  const page3 = normalizePagination({ total: 25, page: 3, limit: 10 }, 5, { page: 3, limit: 10 });
  assert.equal(page3.hasNextPage, false);
  assert.equal(page3.hasPrevPage, true);
});

await test("تغيير حالة البلاغ إلى hidden", async () => {
  const list = await call("GET", "/lost-phones/dashboard", undefined, { limit: 1 });
  const id = (list.body.results as Array<{ _id: string }>)[0]!._id;
  const res = await call("PATCH", `/lost-phones/${id}/status`, JSON.stringify({ status: "hidden" }));
  assert.equal(res.ok, true);
  assert.equal((res.body.results as { status: string }).status, "hidden");
});

await test("الحذف المنطقي يضع is_deleted ولا يحذف السجل", async () => {
  const list = await call("GET", "/lost-phones/dashboard", undefined, { limit: 1 });
  const id = (list.body.results as Array<{ _id: string }>)[0]!._id;
  await call("DELETE", `/lost-phones/${id}`);
  const detail = await call("GET", `/lost-phones/${id}`);
  assert.equal(detail.ok, true);
  assert.equal((detail.body.results as { is_deleted: boolean }).is_deleted, true);
});

await test("تبديل حالة مركز شرطة بدون body", async () => {
  const list = await call("GET", "/police-stations/dashboard", undefined, { limit: 1 });
  const station = (list.body.results as Array<{ _id: string; is_active: boolean }>)[0]!;
  const original = station.is_active;
  const res = await call("PATCH", `/police-stations/${station._id}/status`);
  assert.equal(res.ok, true);
  assert.equal((res.body.results as { is_active: boolean }).is_active, !original);
});

await test("منع إيقاف حساب الأدمن", async () => {
  const res = await call("PATCH", "/users/admin_1/status", JSON.stringify({ status: false }));
  assert.equal(res.ok, false);
  assert.equal(res.status, 404);
});

await test("إحصاءات الشهر: مطابقة الشكل الفعلي month/year/phonesAdded/usersAdded", async () => {
  const res = await call("GET", "/dashboard/monthly-statistics", undefined, { year: 2026, month: 12 });
  assert.equal(res.ok, true);
  const parsed = monthlyStatisticsSchema.parse(res.body.results);
  assert.equal(parsed.month, 12);
  assert.equal(parsed.year, 2026);
  assert.equal(typeof parsed.phonesAdded, "number");
  assert.equal(typeof parsed.usersAdded, "number");
});

await test("إحصاءات الشهر: القيم الصفرية تُقبل بشكل صحيح", () => {
  const parsed = monthlyStatisticsSchema.parse({
    month: 12,
    year: 2026,
    phonesAdded: 3,
    usersAdded: 0,
  });
  assert.equal(parsed.phonesAdded, 3);
  assert.equal(parsed.usersAdded, 0);
});

await test("تسجيل الخروج يبطل الجلسة", async () => {
  await call("POST", "/auth/logout");
  const me = await call("GET", "/auth/me");
  assert.equal(me.status, 401);
});

console.log(`\n${passed} اختبارًا نجح.`);
