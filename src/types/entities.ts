/**
 * كيانات راصد كما يعيدها Backend.
 * الحقول المؤكدة في التوثيق مطلوبة، والحقول التي يعيدها الخادم "عند توفّرها"
 * مُعلَّمة اختيارية. لا تُضاف حقول تخمينية.
 */

/** Mongo قد يعيد `_id` نصيًا، وبعض جداول SQL تعيد `id` رقميًا أو UUID نصيًا. */
export interface EntityId {
  id?: string | number;
  _id?: string;
}

/* ------------------------------------------------------------------ Auth */

export type UserRole = "admin" | "user";

export interface AdminAccount extends EntityId {
  name?: string;
  shop_name?: string;
  owner_name?: string;
  phone?: string;
  area?: string;
  address?: string;
  status?: boolean;
  role: UserRole;
}

/** PATCH /auth/change-password — موثّق في API_DOCUMENTATION.md §2.5 */
export interface ChangeAdminPasswordPayload {
  current_password: string;
  password: string;
  password_confirm: string;
}

/** PATCH /users/profile — تعديل الملف الشخصي للمستخدم الحالي (§3.3) */
export interface UpdateProfilePayload {
  shop_name?: string;
  owner_name?: string;
  area?: string;
  address?: string;
  phone?: string;
}

/* ----------------------------------------------------------------- Shops */

export interface Shop extends EntityId {
  _id?: string;
  shop_name: string;
  owner_name: string;
  phone: string;
  area?: string;
  address?: string;
  /** true = نشط، false = موقوف */
  status: boolean;
  role: UserRole;
  created_at?: string;
  updated_at?: string;
  /** يعيده الخادم عند تعليق الحساب */
  suspended_reason?: string | null;
  suspended_at?: string | null;
}

export interface ShopListParams {
  page?: number;
  limit?: number;
  search?: string;
  keyword?: string;
  status?: "true" | "false";
  /** الإدارة تعرض حسابات المحلات؛ القيمة الافتراضية "user" */
  role?: UserRole;
  created_from?: string;
  created_to?: string;
}

export interface CreateShopPayload {
  shop_name: string;
  owner_name: string;
  area: string;
  address: string;
  phone: string;
  password: string;
}

export interface UpdateShopStatusPayload {
  status: boolean;
  reason?: string;
}

export interface UpdateShopPasswordPayload {
  password: string;
  password_confirm: string;
}

/* ----------------------------------------------------------- Lost phones */

export type LostPhoneStatus = "lost" | "found" | "hidden";

/** هيكل الصورة الموثّق في API_DOCUMENTATION.md §4.1 */
export interface PhoneImage {
  id: number | string;
  image_url: string;
  is_primary?: boolean;
}

export interface LostPhone extends EntityId {
  brand: string;
  model: string;
  imei?: string | null;
  imei2?: string | null;
  serial_number?: string | null;
  color?: string | null;
  storage?: string | null;
  description?: string | null;
  contact?: string | null;
  contact2?: string | null;
  /** الشكل الموثّق الحالي من الخادم (§4.1) */
  phone_images?: PhoneImage[] | null;
  /** دعم توافقي إن أعاد الخادم مصفوفة روابط فقط */
  images?: string[] | null;
  status: LostPhoneStatus;

  /** الحذف منطقي: يعيد الخادم هذه الحقول عند توفّرها */
  is_deleted?: boolean;
  deleted_at?: string | null;
  /** انتهاء صلاحية البلاغ العام */
  is_expired?: boolean;
  expires_at?: string | null;

  /** الحساب/المحل الناشر للبلاغ */
  user?: Shop | null;
  shop?: Shop | null;
  created_by?: Shop | string | null;

  created_at?: string;
  updated_at?: string;
}

export interface LostPhoneListParams {
  page?: number;
  limit?: number;
  search?: string;
  keyword?: string;
  status?: LostPhoneStatus;
  created_from?: string;
  created_to?: string;
}

export interface UpdateLostPhoneStatusPayload {
  status: LostPhoneStatus;
  reason?: string;
}

/** حقول إنشاء بلاغ — الإلزامي `brand`, `model`, `contact`. */
export interface CreateLostPhoneFields {
  brand: string;
  model: string;
  contact: string;
  serial_number?: string;
  imei?: string;
  imei2?: string;
  color?: string;
  storage?: string;
  description?: string;
  contact2?: string;
}

/* ------------------------------------------------------- Police stations */

export interface PoliceStation extends EntityId {
  station_name: string;
  area: string;
  phone_number: string;
  address?: string;
  notes?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PoliceStationListParams {
  page?: number;
  limit?: number;
  search?: string;
  keyword?: string;
  station_name?: string;
  phone_number?: string;
  area?: string;
  is_active?: "true" | "false";
}

export interface PoliceStationPayload {
  station_name: string;
  area: string;
  phone_number: string;
  address?: string;
  notes?: string;
}

/* -------------------------------------------------------------- Dashboard */

/** الحقول الفعلية المعادة من GET /dashboard/statistics */
export interface DashboardStatistics {
  totalPhones: number;
  lostPhones: number;
  foundPhones: number;
  totalUsers: number;
}

/** الحقول الفعلية المعادة من GET /dashboard/monthly-statistics?month&year */
export interface MonthlyStatistics {
  month: number;
  year: number;
  phonesAdded: number;
  usersAdded: number;
}
