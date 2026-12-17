# Supabase ulash bo‘yicha yo‘riqnoma

ONLY BOZOR hozir GitHub Pages'da statik eksport sifatida ishlaydi. Supabase Auth + Postgres bilan brauzer orqali ulash mumkin, lekin RLS siyosatlari majburiy.

## 1. Supabase loyihasi
1. Supabase'da yangi loyiha yarating.
2. SQL Editor'da `docs/supabase-schema.sql` faylini to‘liq ishga tushiring.
3. Project Settings → API bo‘limidan Project URL va publishable/anon key qiymatlarini oling.

## 2. GitHub Pages sozlamasi
Repository → Settings → Secrets and variables → Actions → Variables bo‘limida:
- `NEXT_PUBLIC_SUPABASE_URL` = Project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` = publishable/anon key

Keyin GitHub Actions workflow build bosqichiga shu ikki variable'ni environment sifatida uzatish kerak. Hozirgi statik demo ularni hali ishlatmaydi; keyingi integratsiya commitida Auth, buyurtma API va real vaqt kuzatuvi ulanadi.

## 3. Xavfsizlik
- `service_role` yoki maxfiy server kalitini hech qachon frontendga, GitHub Pages'ga yoki ochiq repoga joylamang.
- Role (merchant/courier/admin) ni foydalanuvchi o‘zi tanlab o‘zgartira olmaydi; tasdiqlash server/admin orqali bo‘lishi kerak.
- Narx, ombor qoldig‘i, yetkazish haqi va kuryer tayinlash server tomonda tekshirilishi shart.
- Haqiqiy to‘lov uchun litsenziyalangan to‘lov provayderi va server-side webhook kerak.

## 4. Hozirgi holat
Savatcha, buyurtmalar, sevimlilar va 3D do‘kon maketi shu brauzer qurilmasida localStorage orqali saqlanadi. Bu boshqa qurilmalar bilan sinxronlashmaydi va haqiqiy backend o‘rnini bosmaydi.
