import { z } from "zod";

/** الحقول الموثقة لإنشاء/تعديل مركز شرطة. */
export const stationSchema = z.object({
  station_name: z.string().trim().min(2, "اسم المركز مطلوب").max(120, "الاسم طويل جدًا"),
  area: z.string().trim().min(1, "المنطقة مطلوبة").max(80, "المنطقة طويلة جدًا"),
  phone_number: z
    .string()
    .trim()
    .min(1, "رقم الهاتف مطلوب")
    .regex(/^[0-9+\s-]{6,20}$/, "أدخل رقم هاتف صحيحًا (أرقام فقط)"),
  address: z.string().trim().max(250, "العنوان طويل جدًا").optional(),
  notes: z.string().trim().max(400, "الملاحظات طويلة جدًا").optional(),
});

export type StationValues = z.infer<typeof stationSchema>;
