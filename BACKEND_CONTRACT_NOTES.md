# ملاحظات عقد الـ Backend — ما ينقص وما هو مفترض

> هذه الوثيقة هي المرجع لما **لم** يُنفَّذ بسبب نقص في العقد، وما نُفِّذ بافتراض
> صريح يحتاج تأكيدًا. لم يُختلق أي endpoint أو حقل استجابة.

---

## 1. سجل العمليات (Audit) — `مفقود بالكامل`

**الوضع الحالي:** `/audit-logs` تعرض صفحة توضيحية فقط، بلا أي طلب شبكة وبلا بيانات.

**السبب:** التوثيق يذكر أن تغييرات الحالة تُسجَّل في `report_status_history`
و`audit_logs`، لكنه لا يوثّق أي مسار لقراءتها.

**المطلوب من Backend:**

```
GET /api/audit-logs?page&limit&from&to&action&user_id&report_id
Authorization: admin فقط
Response: { status, statusCode, results: AuditLog[], pagination }
AuditLog: { _id, action, entity_type, entity_id, actor: { id, name, role },
            from_value, to_value, reason, created_at }
```

متى توفّر هذا العقد، يُضاف `services/audit.api.ts` + hook + جدول واحد، وتُستبدل
صفحة التوضيح دون أي تغيير في التخطيط.

---

## 2. `GET /dashboard/monthly-statistics` — بنية الحقول غير موثّقة

**الوضع الحالي:** الاستجابة تُقرأ كـ `unknown` وتُحلَّل دفاعيًا في
`src/features/analytics/monthly-contract.ts`.

- إن وُجدت سلسلة زمنية → يُرسم مخطط (أعمدة للبلاغات + خط للمحلات).
- إن وُجدت إجماليات فقط → تُعرض الإجماليات + تنبيه بأن السلسلة غير متاحة.
- إن لم يتطابق أي شكل → **لا تُعرض أرقام**، بل حالة "عقد غير مؤكد" مع مفاتيح الاستجابة
  الفعلية في بيئة التطوير.

**قائمة المرشّحين المستخدمة (مؤقتة):**

| النوع | المفاتيح |
| --- | --- |
| مصفوفة السلسلة | `daily`, `days`, `series`, `data`, `timeline`, `chart`, `by_day`, `statistics` |
| تسمية النقطة | `date`, `day`, `label`, `_id`, `created_at` |
| عدد البلاغات | `reports`, `lost_phones`, `count`, `total`, `added_reports`, `total_reports` |
| عدد المحلات | `users`, `registered_users`, `new_users`, `users_count`, `added_users` |

**المطلوب:** تثبيت الشكل نهائيًا، مثال مقترح:

```json
{
  "status": "success",
  "results": [
    { "date": "2026-11-01", "reports": 3, "users": 1 }
  ]
}
```

عند التثبيت: تُحذف قائمة المرشّحين وتُستبدل بنوع واحد صريح في `monthly-contract.ts` فقط.

---

## 3. تعديل بيانات محل إداريًا — `مفقود`

**الوضع الحالي:** لا يوجد نموذج تعديل لبيانات المحل. صفحة `/shops/[id]` تعرض البيانات
وتتيح الإيقاف/التفعيل وتغيير كلمة المرور فقط، مع تنبيه صريح بغياب الـ endpoint.

**السبب:** `PATCH /users/profile` يخص الحساب الحالي، ولا يوجد مسار إداري موثّق لتعديل
محل آخر (`shop_name`, `owner_name`, `area`, `address`, `phone`).

**المطلوب:**

```
PATCH /api/users/:id
Body: { shop_name?, owner_name?, area?, address?, phone? }
admin فقط — ومنع تغيير phone إلى رقم مستخدم
```

---

## 4. معاملات الاستعلام على المسارات الإدارية — غير مؤكدة

| المسار | تُستخدم في الواجهة | تحتاج تأكيد |
| --- | --- | --- |
| `GET /lost-phones/dashboard` | `page`, `limit`, `search`, `status`, `created_from`, `created_to` | الكل عدا ما وثّقته API_DOCUMENTATION |
| `GET /police-stations/dashboard` | `page`, `limit`, `search`, `area`, `is_active` | `area`, `is_active`, `search` |
| `GET /users` | `page`, `limit`, `search`, `status`, `role`, `created_from`, `created_to` | موثّقة بالكامل |

عند إرسال معامل غير مدعوم، معظم الخوادم تتجاهله بصمت — لذلك تظهر ملاحظة شفافة داخل
واجهة البلاغات (`ContractNotice`) تخبر المستخدم أن الفلاتر الزمنية قد لا تُطبَّق.

**المطلوب:** تأكيد القائمة المدعومة أو تطبيعها في الـ Backend.

---

## 5. تسلسل صور التعديل — `deleted_images` / `replace_images` (مُحدَّث وفق `API_DOCUMENTATION.md` §4.6)

**الوضع الحالي:** منطق معزول في `src/services/lost-phones.api.ts`:

- قراءة الصور تدعم `phone_images: [{ id, image_url, is_primary }]` (الموثّق في §4.1) مع توافق خلفي لـ `images: string[]`.
- تعديل حقول/حذف صور فقط (بلا صور جديدة) → **JSON**: `{ ...fields, deleted_images: Array<number | string>, replace_images?: true }`.
- وجود صور جديدة → **multipart** مع `deleted_images[]` كسلسلة متكرّرة (أرقام معرّفات الصور) أو `replace_images=true` + `images` للجديد.
- خيار `replace_images` متاح صراحةً كـ Checkbox في نافذة تعديل البلاغ (مُعطّل افتراضيًا).

**المطلوب تأكيده:** حد أقصى لحجم الملف بالبايت/الميجابايت (الواجهة لا تفترض حدًّا)، وصيغة `deleted_images[]` داخل `multipart/form-data`.

---

## 6. إعدادات CORS وCookie (خارج الواجهة)

لأن الكوكي تُرسل عبر المتصفح من دومين اللوحة إلى دومين الـ API:

- `Access-Control-Allow-Origin` يجب أن يكون دومين اللوحة **بالتحديد** (لا `*`).
- `Access-Control-Allow-Credentials: true`.
- الكوكي: `SameSite=None; Secure; HttpOnly` عند اختلاف النطاقين، أو النطاق المشترك (Same-Site)
  عند توحيدهما.
- تأكيد وجود حماية CSRF إن كانت الكوكي تُرسل تلقائيًا مع طلبات التغيير.

لا تحاول الواجهة تجاوز هذه الإعدادات.

---

## 7. ملاحظة: تغيير كلمة مرور الأدمن — `تم التوثيق والتنفيذ`

بعد توثيق `PATCH /api/auth/change-password` في `API_DOCUMENTATION.md` §2.5 بالحقول:
`{ current_password, password, password_confirm }`، تم تنفيذ النموذج الكامل
(`ChangePasswordDialog`) وربطه بقائمة حساب الأدمن في الشريط العلوي مع تحقق
React Hook Form + Zod. وكذلك تم تفعيل تعديل الملف الشخصي عبر `PATCH /api/users/profile` (§3.3).
