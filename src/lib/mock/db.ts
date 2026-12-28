import type { LostPhone, PoliceStation, Shop } from "@/types/entities";

/**
 * قاعدة بيانات وهمية ذهنية للعرض المحلي فقط.
 * تُستخدم فقط عند NEXT_PUBLIC_ENABLE_MOCK=true ولا تدخل مسار الإنتاج.
 * البيانات مولّدة محليًا وليست نسخة من بيانات حقيقية.
 */

export const MOCK_ADMIN = {
  _id: "admin_1",
  name: "خالد الحميري",
  phone: "777000111",
  role: "admin" as const,
};

export const MOCK_ADMIN_PASSWORD = "Admin@12345";
export const MOCK_SHOP_PASSWORD = "Shop@12345";

/** صورة SVG مضمّنة، لتعمل بدون شبكة داخل بيئة المعاينة. */
function mockImage(label: string, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <rect width="320" height="320" fill="${color}" opacity="0.14"/>
    <rect x="104" y="52" width="112" height="216" rx="18" fill="${color}" opacity="0.28"/>
    <rect x="116" y="68" width="88" height="170" rx="10" fill="#ffffff" opacity="0.65"/>
    <circle cx="160" cy="252" r="9" fill="#ffffff" opacity="0.85"/>
    <text x="160" y="160" font-family="Segoe UI, sans-serif" font-size="34" font-weight="700" fill="${color}" text-anchor="middle">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const AREAS = ["عدن", "صنعاء", "تعز", "حضرموت", "الحديدة", "إب", "المهرة", "حجة"];

const SHOP_NAMES = [
  "محل النور للهواتف",
  "مركز اليمن للاتصالات",
  "موبايل سنتر",
  "هواتف الخليج",
  "متجر الأمانة",
  "تقنية بلس",
  "سوق الجوال",
  "الرائد للصيانة",
  "بيت الهواتف",
  "نجم الاتصالات",
  "الوفاء موبايل",
  "الاتحاد للتجارة",
  "السلام للهواتف",
  "المدينة موبايل",
  "الفارس للاتصالات",
  "الجزيرة موبايل",
  "الإخلاص للصيانة",
  "اليمامة موبايل",
  "الكوثر للاتصالات",
  "البركة موبايل",
  "النخبة للهواتف",
  "شبكة الأمل",
  "الأندلس موبايل",
  "صروح الاتصالات",
];

const OWNER_NAMES = [
  "عبدالله الشامي",
  "سالم بن بريك",
  "محمد الحبيشي",
  "أحمد العولقي",
  "فؤاد الجابري",
  "نبيل السقاف",
  "خالد الظاهري",
  "ياسر المقطري",
  "طارق بامطرف",
  "منير الحداد",
  "عمار الريمي",
  "وليد الصلوي",
];

function isoDaysAgo(days: number, hour = 10): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, (days * 7) % 60, 0, 0);
  return date.toISOString();
}

function phoneFor(index: number): string {
  return `7${String(30000000 + index * 137111).slice(0, 8)}`;
}

export const mockShops: Shop[] = SHOP_NAMES.map((shopName, index) => {
  const area = AREAS[index % AREAS.length]!;
  return {
    _id: `shop_${index + 1}`,
    shop_name: shopName,
    owner_name: OWNER_NAMES[index % OWNER_NAMES.length]!,
    phone: phoneFor(index),
    area,
    address: `${area} — شارع ${index % 2 === 0 ? "المطار" : "الجمهورية"} — جوار مركز ${index + 3}`,
    status: index % 6 !== 3,
    role: "user",
    created_at: isoDaysAgo(140 - index * 4),
    updated_at: isoDaysAgo(20 - (index % 15)),
  };
});

const BRANDS = [
  { brand: "Apple", models: ["iPhone 14 Pro", "iPhone 13", "iPhone 12", "iPhone 15"] },
  { brand: "Samsung", models: ["Galaxy S23", "Galaxy A54", "Galaxy S21 FE", "Galaxy A14"] },
  { brand: "Xiaomi", models: ["Redmi Note 12", "Poco X5", "Redmi 12C", "Mi 11 Lite"] },
  { brand: "Huawei", models: ["Nova 11", "P30 Lite", "Y9 Prime", "Nova 9"] },
  { brand: "Oppo", models: ["Reno 8", "A78", "A17", "Find X5"] },
  { brand: "Infinix", models: ["Note 30", "Hot 12", "Zero 20", "Smart 7"] },
];

const STORAGE = ["64GB", "128GB", "256GB", "512GB"];
const COLORS = ["أسود", "أزرق", "أبيض", "ذهبي", "أخضر", "رمادي"];
const STATUSES: LostPhone["status"][] = ["lost", "lost", "lost", "found", "hidden", "lost"];

let nextMockImageId = 1;

export const mockReports: LostPhone[] = Array.from({ length: 42 }, (_, index) => {
  const group = BRANDS[index % BRANDS.length]!;
  const model = group.models[index % group.models.length]!;
  const shop = mockShops[index % mockShops.length]!;
  const status = STATUSES[index % STATUSES.length]!;
  const isDeleted = index % 17 === 5;
  const isExpired = index % 13 === 7;
  const imageCount = index % 3 === 0 ? 2 : index % 5 === 0 ? 0 : 1;

  return {
    _id: `report_${index + 1}`,
    brand: group.brand,
    model,
    imei: `35${String(100000000000 + index * 4231).slice(0, 13)}`,
    imei2: index % 4 === 0 ? `35${String(200000000000 + index * 8123).slice(0, 13)}` : null,
    serial_number: `SN-${group.brand.slice(0, 2).toUpperCase()}${String(100000 + index * 37)}`,
    color: COLORS[index % COLORS.length]!,
    storage: STORAGE[index % STORAGE.length]!,
    description:
      status === "found"
        ? "تم العثور على الجهاز وتم تسليمه للمالك بعد التحقق من الأوراق."
        : "الجهاز فُقد أثناء التنقل، يُرجى التواصل عند العثور عليه أو عند وصوله للصيانة.",
    contact: shop.phone,
    contact2: index % 3 === 0 ? phoneFor(index + 40) : null,
    phone_images: Array.from({ length: imageCount }, (_, imageIndex) => ({
      id: nextMockImageId++,
      image_url: mockImage(
        group.brand.slice(0, 2).toUpperCase(),
        ["#0E2F76", "#1d5fa8", "#12805c", "#5b3fa8", "#b45309"][(index + imageIndex) % 5]!,
      ),
      is_primary: imageIndex === 0,
    })),
    status,
    is_deleted: isDeleted,
    deleted_at: isDeleted ? isoDaysAgo(index % 10) : null,
    is_expired: isExpired,
    expires_at: isoDaysAgo(-(30 - (index % 20))),
    user: { ...shop },
    created_at: isoDaysAgo(index * 2 + 1, 9 + (index % 8)),
    updated_at: isoDaysAgo(index),
  };
});

export const mockStations: PoliceStation[] = [
  ["مركز شرطة كريتر", "عدن", "0234567", "كريتر — شارع الملكة", "يستقبل البلاغات على مدار الساعة"],
  ["قسم شرطة المنصورة", "عدن", "0234568", "المنصورة — شارع القاهرة", null],
  ["مركز شرطة الشيخ عثمان", "عدن", "0234569", "الشيخ عثمان — الدوار الكبير", "نقطة استلام أجهزة"],
  ["قسم شرطة صنعاء القديمة", "صنعاء", "0123450", "باب اليمن — صنعاء القديمة", null],
  ["مركز شرطة حدة", "صنعاء", "0123451", "حدة — شارع الستين", "قسم التحقق الجنائي"],
  ["قسم شرطة تعز المركز", "تعز", "0412340", "شارع جمال — تعز", null],
  ["مركز شرطة المكلا", "حضرموت", "0534560", "المكلا — شارع الريان", "يعمل بنظام البلاغات الإلكتروني"],
  ["قسم شرطة الحديدة", "الحديدة", "0334520", "الحديدة — شارع صنعاء", null],
].map(([station_name, area, phone_number, address, notes], index) => ({
  _id: `station_${index + 1}`,
  station_name: station_name as string,
  area: area as string,
  phone_number: phone_number as string,
  address: address as string,
  notes: notes as string | null,
  is_active: index % 5 !== 4,
  created_at: isoDaysAgo(200 - index * 9),
  updated_at: isoDaysAgo(30 - index),
}));
