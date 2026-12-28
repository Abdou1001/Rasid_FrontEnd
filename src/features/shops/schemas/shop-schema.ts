import { z } from "zod";

const phoneField = z
  .string()
  .trim()
  .min(1, "رقم الهاتف مطلوب")
  .regex(/^[0-9+\s-]{7,20}$/, "أدخل رقم هاتف صحيحًا (أرقام فقط)");

/** الحقول الموثقة فقط لإنشاء حساب محل: POST /users */
export const createShopSchema = z.object({
  shop_name: z.string().trim().min(2, "اسم المحل مطلوب (حرفان على الأقل)").max(120, "اسم المحل طويل جدًا"),
  owner_name: z.string().trim().min(2, "اسم المالك مطلوب").max(120, "اسم المالك طويل جدًا"),
  phone: phoneField,
  area: z.string().trim().min(1, "المنطقة مطلوبة").max(80),
  address: z.string().trim().min(3, "العنوان مطلوب").max(250),
  password: z.string().min(8, "كلمة المرور يجب ألا تقل عن 8 أحرف").max(72, "كلمة المرور طويلة جدًا"),
});

export type CreateShopValues = z.infer<typeof createShopSchema>;

/** PATCH /users/:id/password */
export const shopPasswordSchema = z
  .object({
    password: z.string().min(8, "كلمة المرور يجب ألا تقل عن 8 أحرف").max(72),
    password_confirm: z.string().min(1, "تأكيد كلمة المرور مطلوب"),
  })
  .refine((values) => values.password === values.password_confirm, {
    path: ["password_confirm"],
    message: "كلمتا المرور غير متطابقتين",
  });

export type ShopPasswordValues = z.infer<typeof shopPasswordSchema>;

export const suspendReasonSchema = z.object({
  reason: z.string().trim().max(250, "السبب طويل جدًا").optional(),
});
