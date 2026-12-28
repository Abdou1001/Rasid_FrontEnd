import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import type { AdminAccount, LostPhone, PhoneImage, PoliceStation, Shop } from "@/types/entities";
import {
  MOCK_ADMIN,
  MOCK_ADMIN_PASSWORD,
  MOCK_SHOP_PASSWORD,
  mockReports,
  mockShops,
  mockStations,
} from "@/lib/mock/db";

/* ------------------------------------------------------------------------- */
/*  طبقة وهمية للعرض المحلي فقط — تُحمَّل عند NEXT_PUBLIC_ENABLE_MOCK=true     */
/*  تحاكي شكل الاستجابات الموثّق: { status, statusCode, message, results }     */
/* ------------------------------------------------------------------------- */

const SESSION_KEY = "rasid:mock-session";
const LATENCY_MIN = 180;
const LATENCY_MAX = 420;

const shops: Shop[] = structuredClone(mockShops);
const reports: LostPhone[] = structuredClone(mockReports);
const stations: PoliceStation[] = structuredClone(mockStations);
let adminAccount: AdminAccount = structuredClone(MOCK_ADMIN);
let currentAdminPassword = MOCK_ADMIN_PASSWORD;
let nextImageId = 10_000;

type Method = "GET" | "POST" | "PATCH" | "DELETE";

interface MockSession {
  userId: string;
  role: "admin" | "user";
}

let memorySession: MockSession | null = null;

function readSession(): MockSession | null {
  if (typeof window === "undefined") return memorySession;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as MockSession) : memorySession;
  } catch {
    return memorySession;
  }
}

function writeSession(session: MockSession | null): void {
  memorySession = session;
  if (typeof window === "undefined") return;
  try {
    if (session) window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // تخزين المتصفح محجوب — تُستخدم الجلسة في الذاكرة فقط
  }
}

function parseBody<T>(data: unknown): Partial<T> {
  if (!data) return {};
  if (typeof data === "string") {
    try {
      return JSON.parse(data) as Partial<T>;
    } catch {
      return {};
    }
  }
  if (typeof data === "object") return data as Partial<T>;
  return {};
}

function success<T>(
  config: InternalAxiosRequestConfig,
  results: T,
  extra: Record<string, unknown> = {},
  message = "تمت العملية بنجاح",
  statusCode = 200,
): AxiosResponse {
  const body = { status: "success" as const, statusCode, message, results, ...extra };
  return {
    data: body,
    status: statusCode,
    statusText: statusCode === 201 ? "Created" : "OK",
    headers: {},
    config,
  } as AxiosResponse;
}

function failure(
  config: InternalAxiosRequestConfig,
  statusCode: number,
  message: string,
  errors?: unknown,
): never {
  const response = {
    data: { status: "fail", statusCode, message, errors },
    status: statusCode,
    statusText: "ERROR",
    headers: {},
    config,
  } as AxiosResponse;

  throw new AxiosError(message, String(statusCode), config, null, response);
}

function paginate<T>(items: T[], params: Record<string, unknown>) {
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const limit = Math.max(1, Number(params.limit ?? 10) || 10);
  const total = items.length;
  const totalPages = Math.ceil(total / limit) || 0;
  const slice = items.slice((page - 1) * limit, page * limit);

  return {
    slice,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

function matches(haystack: Array<string | null | undefined>, needle: string): boolean {
  if (!needle) return true;
  const value = needle.trim().toLowerCase();
  return haystack.some((item) => (item ?? "").toLowerCase().includes(value));
}

function withinRange(iso: string | undefined, from?: unknown, to?: unknown): boolean {
  if (!iso) return true;
  const time = new Date(iso).getTime();
  if (from) {
    const fromTime = new Date(String(from)).getTime();
    if (!Number.isNaN(fromTime) && time < fromTime) return false;
  }
  if (to) {
    const toTime = new Date(String(to)).getTime();
    if (!Number.isNaN(toTime) && time > toTime + 86_400_000) return false;
  }
  return true;
}

function requireAdmin(config: InternalAxiosRequestConfig): MockSession {
  const session = readSession();
  if (!session) failure(config, 401, "غير مُصرَّح: لا توجد جلسة صالحة");
  if (session.role !== "admin") failure(config, 403, "هذه العملية مخصّصة لحسابات الإدارة");
  return session;
}

function idOf(entity: { _id?: string; id?: string | number }): string {
  const raw = entity._id ?? entity.id;
  return raw === undefined || raw === null ? "" : String(raw);
}

function toFormEntries(data: unknown): Record<string, string> {
  if (!(data instanceof FormData)) return {};
  const entries: Record<string, string> = {};
  data.forEach((value, key) => {
    if (typeof value === "string") entries[key] = value;
  });
  return entries;
}

function makeMockPhoneImage(label: string, color = "#0E2F76", isPrimary = false): PhoneImage {
  return {
    id: nextImageId++,
    image_url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><rect width="320" height="320" fill="${color}" opacity="0.14"/><text x="160" y="170" font-family="sans-serif" font-size="30" fill="${color}" text-anchor="middle">${label}</text></svg>`,
    )}`,
    is_primary: isPrimary,
  };
}

function ensurePrimary(images: PhoneImage[]): PhoneImage[] {
  return images.map((img, index) => ({ ...img, is_primary: index === 0 }));
}

export async function handleMockRequest(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  await new Promise((resolve) =>
    setTimeout(resolve, LATENCY_MIN + Math.random() * (LATENCY_MAX - LATENCY_MIN)),
  );

  const method = (config.method ?? "get").toUpperCase() as Method;
  const rawUrl = config.url ?? "";
  const path = `/${rawUrl.split("?")[0]!.replace(/^\/+/, "")}`;
  const params = (config.params ?? {}) as Record<string, unknown>;

  /* ------------------------------------------------------------------ Auth */
  if (method === "POST" && path === "/auth/admin-login") {
    const body = parseBody<{ phone?: string; password?: string }>(config.data);

    if (!body.phone || !body.password) {
      failure(config, 400, "رقم الهاتف وكلمة المرور مطلوبان");
    }
    if (body.phone.trim() !== adminAccount.phone || body.password !== currentAdminPassword) {
      failure(config, 401, "رقم الهاتف أو كلمة المرور غير صحيحة");
    }

    writeSession({ userId: idOf(adminAccount), role: "admin" });
    return success(config, { user: adminAccount }, {}, "تم تسجيل الدخول");
  }

  if (method === "GET" && path === "/auth/me") {
    const session = readSession();
    if (!session) failure(config, 401, "الجلسة غير صالحة أو منتهية");
    if (session.role !== "admin") {
      return success(config, {
        ...adminAccount,
        _id: "shop_1",
        name: undefined,
        role: "user",
      });
    }
    return success(config, adminAccount);
  }

  if (method === "POST" && path === "/auth/logout") {
    writeSession(null);
    return success(config, {}, {}, "تم تسجيل الخروج");
  }

  /* ------------------------------------------------------- كل ما يلي إداري */
  requireAdmin(config);

  if (method === "PATCH" && path === "/auth/change-password") {
    const body = parseBody<{
      current_password?: string;
      password?: string;
      password_confirm?: string;
    }>(config.data);

    if (!body.current_password || body.current_password !== currentAdminPassword) {
      failure(config, 401, "كلمة المرور الحالية غير صحيحة", [
        { path: ["current_password"], message: "كلمة المرور الحالية غير صحيحة" },
      ]);
    }
    if (!body.password || body.password.length < 8) {
      failure(config, 400, "كلمة المرور الجديدة يجب ألا تقل عن 8 أحرف", [
        { path: ["password"], message: "كلمة المرور الجديدة يجب ألا تقل عن 8 أحرف" },
      ]);
    }
    if (body.password !== body.password_confirm) {
      failure(config, 400, "كلمتا المرور غير متطابقتين", [
        { path: ["password_confirm"], message: "كلمتا المرور غير متطابقتين" },
      ]);
    }

    currentAdminPassword = body.password;
    return success(config, {}, {}, "تم تغيير كلمة المرور بنجاح");
  }

  /* ------------------------------------------------------- الإحصائيات */
  if (method === "GET" && path === "/dashboard/statistics") {
    return success(config, {
      totalPhones: reports.length,
      lostPhones: reports.filter((report) => report.status === "lost" && !report.is_deleted).length,
      foundPhones: reports.filter((report) => report.status === "found").length,
      totalUsers: shops.length,
    });
  }

  if (method === "GET" && path === "/dashboard/monthly-statistics") {
    const year = Number(params.year ?? new Date().getFullYear());
    const month = Number(params.month ?? new Date().getMonth() + 1);

    const phonesAdded = reports.filter((report) => {
      if (!report.created_at) return false;
      const date = new Date(report.created_at);
      return date.getFullYear() === year && date.getMonth() + 1 === month;
    }).length;

    const usersAdded = shops.filter((shop) => {
      if (!shop.created_at) return false;
      const date = new Date(shop.created_at);
      return date.getFullYear() === year && date.getMonth() + 1 === month;
    }).length;

    return success(config, {
      month,
      year,
      phonesAdded,
      usersAdded,
    });
  }

  /* ------------------------------------------------------------ المحلات */
  if (method === "PATCH" && path === "/users/profile") {
    const body = parseBody<{
      shop_name?: string;
      owner_name?: string;
      area?: string;
      address?: string;
      phone?: string;
    }>(config.data);

    adminAccount = {
      ...adminAccount,
      ...(body.shop_name !== undefined ? { shop_name: body.shop_name } : {}),
      ...(body.owner_name !== undefined ? { owner_name: body.owner_name, name: body.owner_name } : {}),
      ...(body.area !== undefined ? { area: body.area } : {}),
      ...(body.address !== undefined ? { address: body.address } : {}),
      ...(body.phone !== undefined ? { phone: body.phone } : {}),
    };
    return success(config, adminAccount, {}, "تم تحديث الملف الشخصي");
  }

  if (path === "/users") {
    if (method === "GET") {
      const search = String(params.search ?? params.keyword ?? "");
      let list = shops.filter((shop) =>
        matches([shop.shop_name, shop.owner_name, shop.phone, shop.area, shop.address], search),
      );

      if (params.status === "true" || params.status === "false") {
        list = list.filter((shop) => String(shop.status) === String(params.status));
      }
      if (params.role) list = list.filter((shop) => shop.role === params.role);
      list = list.filter((shop) => withinRange(shop.created_at, params.created_from, params.created_to));

      list = [...list].sort(
        (a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime(),
      );

      const { slice, pagination } = paginate(list, params);
      return success(config, slice, { pagination });
    }

    if (method === "POST") {
      const body = parseBody<Shop & Record<string, string>>(config.data);

      if (!body.shop_name || !body.owner_name || !body.phone || !body.password) {
        failure(config, 400, "الحقول المطلوبة ناقصة", [
          { path: ["shop_name"], message: "اسم المحل مطلوب" },
        ]);
      }
      if (shops.some((shop) => shop.phone === body.phone)) {
        failure(config, 409, "رقم الهاتف مستخدم بحساب آخر", [
          { path: ["phone"], message: "رقم الهاتف مستخدم بحساب آخر" },
        ]);
      }

      const created: Shop = {
        _id: `shop_${Date.now()}`,
        shop_name: body.shop_name,
        owner_name: body.owner_name,
        phone: body.phone,
        area: body.area,
        address: body.address,
        status: true,
        role: "user",
        created_at: new Date().toISOString(),
      };
      shops.unshift(created);
      return success(config, created, {}, "تم إنشاء حساب المحل", 201);
    }
  }

  const shopMatch = path.match(/^\/users\/([^/]+)$/);
  if (shopMatch && method === "GET") {
    const shop = shops.find((item) => idOf(item) === shopMatch[1]);
    if (!shop) failure(config, 404, "المحل غير موجود");
    return success(config, shop);
  }

  const shopStatusMatch = path.match(/^\/users\/([^/]+)\/status$/);
  if (shopStatusMatch && method === "PATCH") {
    const shop = shops.find((item) => idOf(item) === shopStatusMatch[1]);
    if (!shop) failure(config, 404, "المحل غير موجود");

    const body = parseBody<{ status: boolean; reason?: string }>(config.data);
    if (shop.role === "admin") {
      failure(config, 403, "لا يمكن للأدمن إيقاف حسابه الشخصي");
    }

    shop.status = Boolean(body.status);
    shop.suspended_reason = body.status ? null : (body.reason ?? null);
    shop.updated_at = new Date().toISOString();
    return success(config, shop, {}, body.status ? "تم تفعيل الحساب" : "تم إيقاف الحساب");
  }

  const shopPasswordMatch = path.match(/^\/users\/([^/]+)\/password$/);
  if (shopPasswordMatch && method === "PATCH") {
    const shop = shops.find((item) => idOf(item) === shopPasswordMatch[1]);
    if (!shop) failure(config, 404, "المحل غير موجود");

    const body = parseBody<{ password?: string; password_confirm?: string }>(config.data);
    if (!body.password || body.password !== body.password_confirm) {
      failure(config, 400, "كلمتا المرور غير متطابقتين", [
        { path: ["password_confirm"], message: "كلمتا المرور غير متطابقتين" },
      ]);
    }
    return success(config, {}, {}, "تم تحديث كلمة المرور");
  }

  /* ------------------------------------------------------------ البلاغات */
  if (path === "/lost-phones/dashboard" && method === "GET") {
    const search = String(params.search ?? params.keyword ?? "");
    let list = reports.filter((report) =>
      matches(
        [
          report.brand,
          report.model,
          report.color,
          report.storage,
          report.description,
          report.contact,
          report.contact2,
          report.imei,
          report.imei2,
          report.serial_number,
          report.user?.shop_name,
        ],
        search,
      ),
    );

    if (params.status) list = list.filter((report) => report.status === params.status);
    list = list.filter((report) => withinRange(report.created_at, params.created_from, params.created_to));
    list = [...list].sort(
      (a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime(),
    );

    const { slice, pagination } = paginate(list, params);
    return success(config, slice, { pagination });
  }

  if (path === "/lost-phones" && method === "POST") {
    const fields = toFormEntries(config.data);
    const images = config.data instanceof FormData ? config.data.getAll("images") : [];

    if (!fields.brand || !fields.model || !fields.contact) {
      failure(config, 400, "الحقول الإلزامية ناقصة: brand, model, contact");
    }
    if (images.length > 5) {
      failure(config, 400, "الحد الأقصى 5 صور لكل بلاغ");
    }

    const created: LostPhone = {
      _id: `report_${Date.now()}`,
      brand: fields.brand,
      model: fields.model,
      contact: fields.contact,
      imei: fields.imei ?? null,
      imei2: fields.imei2 ?? null,
      serial_number: fields.serial_number ?? null,
      color: fields.color ?? null,
      storage: fields.storage ?? null,
      description: fields.description ?? null,
      contact2: fields.contact2 ?? null,
      phone_images: ensurePrimary(
        images.map((_, index) => makeMockPhoneImage(`صورة ${index + 1}`, "#0E2F76")),
      ),
      status: "lost",
      user: shops[0] ?? null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    reports.unshift(created);
    return success(config, created, {}, "تم إنشاء البلاغ", 201);
  }

  const reportMatch = path.match(/^\/lost-phones\/([^/]+)$/);
  if (reportMatch) {
    const id = reportMatch[1];
    const report = reports.find((item) => idOf(item) === id);
    if (!report) failure(config, 404, "البلاغ غير موجود");

    if (method === "GET") return success(config, report);

    if (method === "PATCH") {
      const isForm = config.data instanceof FormData;
      const fields = isForm
        ? toFormEntries(config.data)
        : parseBody<Record<string, unknown>>(config.data);

      const editable = [
        "brand",
        "model",
        "imei",
        "imei2",
        "serial_number",
        "color",
        "storage",
        "description",
        "contact",
        "contact2",
      ] as const;

      for (const key of editable) {
        const value = fields[key];
        if (typeof value === "string") {
          (report as unknown as Record<string, unknown>)[key] = value;
        }
      }

      const currentImages: PhoneImage[] = report.phone_images
        ? [...report.phone_images]
        : (report.images ?? []).map((url, idx) => ({
            id: url,
            image_url: url,
            is_primary: idx === 0,
          }));

      if (isForm) {
        const form = config.data as FormData;
        const replaceAll = form.get("replace_images") === "true";
        const deleted = form.getAll("deleted_images[]").map(String);
        const newImages = form.getAll("images");
        const kept = replaceAll
          ? []
          : currentImages.filter(
              (image) => !deleted.includes(String(image.id)) && !deleted.includes(image.image_url),
            );
        const added = newImages.map((_, index) =>
          makeMockPhoneImage(`جديدة ${index + 1}`, "#12805c"),
        );
        report.phone_images = ensurePrimary([...kept, ...added].slice(0, 5));
      } else {
        const replaceAll = fields.replace_images === true;
        if (replaceAll) {
          report.phone_images = [];
        } else if (Array.isArray(fields.deleted_images)) {
          const deleted = fields.deleted_images.map(String);
          report.phone_images = ensurePrimary(
            currentImages.filter(
              (image) => !deleted.includes(String(image.id)) && !deleted.includes(image.image_url),
            ),
          );
        }
      }

      report.updated_at = new Date().toISOString();
      return success(config, report, {}, "تم تحديث البلاغ");
    }

    if (method === "DELETE") {
      report.is_deleted = true;
      report.deleted_at = new Date().toISOString();
      return success(config, report, {}, "تم حذف البلاغ منطقيًا");
    }
  }

  const reportStatusMatch = path.match(/^\/lost-phones\/([^/]+)\/status$/);
  if (reportStatusMatch && method === "PATCH") {
    const report = reports.find((item) => idOf(item) === reportStatusMatch[1]);
    if (!report) failure(config, 404, "البلاغ غير موجود");

    const body = parseBody<{ status?: LostPhone["status"] }>(config.data);
    if (!body.status || !["lost", "found", "hidden"].includes(body.status)) {
      failure(config, 400, "حالة البلاغ غير صالحة");
    }
    report.status = body.status;
    report.updated_at = new Date().toISOString();
    return success(config, report, {}, "تم تحديث حالة البلاغ");
  }

  /* -------------------------------------------------------- مراكز الشرطة */
  if (path === "/police-stations/dashboard" && method === "GET") {
    const search = String(params.search ?? params.keyword ?? "");
    let list = stations.filter((station) =>
      matches([station.station_name, station.phone_number, station.area, station.address], search),
    );
    if (params.area) list = list.filter((station) => station.area === params.area);
    if (params.is_active === "true" || params.is_active === "false") {
      list = list.filter((station) => String(station.is_active) === String(params.is_active));
    }

    const { slice, pagination } = paginate(list, params);
    return success(config, slice, { pagination });
  }

  if (path === "/police-stations" && method === "POST") {
    const body = parseBody<PoliceStation>(config.data);
    if (!body.station_name || !body.area || !body.phone_number) {
      failure(config, 400, "اسم المركز والمنطقة ورقم الهاتف مطلوبة");
    }

    const created: PoliceStation = {
      _id: `station_${Date.now()}`,
      station_name: body.station_name,
      area: body.area,
      phone_number: body.phone_number,
      address: body.address,
      notes: body.notes ?? null,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    stations.unshift(created);
    return success(config, created, {}, "تم إنشاء المركز", 201);
  }

  const stationMatch = path.match(/^\/police-stations\/([^/]+)$/);
  if (stationMatch) {
    const station = stations.find((item) => idOf(item) === stationMatch[1]);
    if (!station) failure(config, 404, "المركز غير موجود");

    if (method === "GET") return success(config, station);

    if (method === "PATCH") {
      const body = parseBody<Partial<PoliceStation>>(config.data);
      Object.assign(station, body, { updated_at: new Date().toISOString() });
      return success(config, station, {}, "تم تحديث بيانات المركز");
    }
  }

  const stationStatusMatch = path.match(/^\/police-stations\/([^/]+)\/status$/);
  if (stationStatusMatch && method === "PATCH") {
    const station = stations.find((item) => idOf(item) === stationStatusMatch[1]);
    if (!station) failure(config, 404, "المركز غير موجود");

    station.is_active = !station.is_active;
    station.updated_at = new Date().toISOString();
    return success(
      config,
      station,
      {},
      station.is_active ? "تم تفعيل المركز" : "تم تعطيل المركز",
    );
  }

  failure(config, 404, `المسار غير موجود في الطبقة التجريبية: ${method} ${path}`);
}

export { MOCK_SHOP_PASSWORD };
