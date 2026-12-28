import { z } from "zod";

/** قيود الصور الموثقة: حتى 5 صور، jpeg/png/webp فقط. */
export const MAX_IMAGES = 5;
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const IMAGE_ACCEPT_ATTR = ACCEPTED_IMAGE_TYPES.join(",");

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined));

const optionalPhone = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined))
  .refine((value) => value === undefined || /^[0-9+\s-]{7,20}$/.test(value), {
    message: "أدخل رقم هاتف صحيحًا (أرقام فقط)",
  });

const optionalImei = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined))
  .refine((value) => value === undefined || /^\d{14,17}$/.test(value), {
    message: "IMEI يجب أن يتكوّن من 14–17 رقمًا",
  });

/** الحقول الموثقة في POST /lost-phones — الإلزامي: brand, model, contact. */
export const reportFieldsSchema = z.object({
  brand: z.string().trim().min(1, "الماركة مطلوبة").max(60, "اسم الماركة طويل جدًا"),
  model: z.string().trim().min(1, "الموديل مطلوب").max(80, "اسم الموديل طويل جدًا"),
  contact: z
    .string()
    .trim()
    .min(1, "رقم التواصل مطلوب")
    .regex(/^[0-9+\s-]{7,20}$/, "أدخل رقم تواصل صحيحًا (أرقام فقط)"),
  contact2: optionalPhone,
  serial_number: optionalText(60, "الرقم التسلسلي طويل جدًا"),
  imei: optionalImei,
  imei2: optionalImei,
  color: optionalText(40, "اللون طويل جدًا"),
  storage: optionalText(30, "السعة طويلة جدًا"),
  description: optionalText(600, "الوصف يجب ألا يتجاوز 600 حرف"),
});

export type ReportFieldsValues = z.infer<typeof reportFieldsSchema>;
/** نوع قيم النموذج قبل التحويل (يستخدمه React Hook Form) */
export type ReportFieldsFormValues = z.input<typeof reportFieldsSchema>;

export const reportStatusSchema = z.object({
  status: z.enum(["lost", "found", "hidden"], { message: "اختر حالة صحيحة" }),
  reason: z.string().trim().max(250, "السبب طويل جدًا").optional(),
});

export type ReportStatusValues = z.infer<typeof reportStatusSchema>;

export interface ImageValidationResult {
  valid: File[];
  error?: string;
  rejected: string[];
}

/**
 * تحقق واجهي من الصور. الحد النهائي للخادم، لكن هذا يمنع إرسال طلبات
 * ستفشل حتمًا. لا يفترض حدًّا للحجم لأن الـ Backend لم يوثّق حدًّا.
 */
export function validateImageFiles(
  files: File[],
  existingCount = 0,
  maxImages = MAX_IMAGES,
): ImageValidationResult {
  const valid: File[] = [];
  const rejected: string[] = [];

  for (const file of files) {
    const isAccepted = (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type);
    if (!isAccepted) {
      rejected.push(`${file.name} (صيغة غير مدعومة)`);
      continue;
    }
    if (existingCount + valid.length >= maxImages) {
      rejected.push(`${file.name} (تجاوز الحد ${maxImages} صور)`);
      continue;
    }
    valid.push(file);
  }

  const error =
    rejected.length > 0
      ? `تم تجاهل بعض الملفات: ${rejected.join("، ")}. المسموح ${maxImages} صور بصيغ JPEG أو PNG أو WebP.`
      : undefined;

  return { valid, error, rejected };
}
