import { z } from "zod";

const optionalProfilePhone = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined))
  .refine((value) => value === undefined || /^[0-9+\s-]{7,20}$/.test(value), {
    message: "أدخل رقم هاتف صحيحًا (أرقام فقط)",
  });

const optionalProfileText = (min: number, max: number, minMsg: string, maxMsg: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined))
    .refine((value) => value === undefined || value.length >= min, { message: minMsg })
    .refine((value) => value === undefined || value.length <= max, { message: maxMsg });

/** تحقق حقول الدخول برسائل عربية واضحة. */
export const loginSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, "رقم الهاتف مطلوب")
    .regex(/^[0-9+\s-]{7,20}$/, "أدخل رقم هاتف صحيحًا (أرقام فقط)"),
  password: z.string().min(1, "كلمة المرور مطلوبة").min(6, "كلمة المرور يجب ألا تقل عن 6 أحرف"),
});

export type LoginValues = z.infer<typeof loginSchema>;

/** PATCH /auth/change-password — الحقول الموثقة في API_DOCUMENTATION.md §2.5 */
export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "كلمة المرور الحالية مطلوبة"),
    password: z
      .string()
      .min(8, "كلمة المرور الجديدة يجب ألا تقل عن 8 أحرف")
      .max(72, "كلمة المرور طويلة جدًا"),
    password_confirm: z.string().min(1, "تأكيد كلمة المرور مطلوب"),
  })
  .refine((values) => values.password === values.password_confirm, {
    path: ["password_confirm"],
    message: "كلمتا المرور غير متطابقتين",
  })
  .refine((values) => values.current_password !== values.password, {
    path: ["password"],
    message: "كلمة المرور الجديدة يجب أن تختلف عن الحالية",
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

/** PATCH /users/profile — تعديل بيانات الحساب الحالي (§3.3) */
export const updateProfileSchema = z.object({
  shop_name: optionalProfileText(2, 120, "اسم الجهة/المتجر قصير جدًا", "الاسم طويل جدًا"),
  owner_name: optionalProfileText(2, 120, "الاسم قصير جدًا", "الاسم طويل جدًا"),
  phone: optionalProfilePhone,
  area: optionalProfileText(2, 80, "اسم المنطقة قصير جدًا", "المنطقة طويلة جدًا"),
  address: optionalProfileText(3, 250, "العنوان قصير جدًا", "العنوان طويل جدًا"),
});

export type UpdateProfileFormValues = z.input<typeof updateProfileSchema>;
export type UpdateProfileValues = z.infer<typeof updateProfileSchema>;
