# Supabase sozlash — ONLY BOZOR
1. Supabase loyihasi yarating.
2. Project Settings → API dan Project URL va anon/public key oling.
3. Hosting Environment Variables'ga NEXT_PUBLIC_SUPABASE_URL va NEXT_PUBLIC_SUPABASE_ANON_KEY kiriting. Lokal uchun .env.local.
4. SQL Editor'da supabase/schema.sql faylini bajaring.
5. Authentication → Providers'da Google va Phone'ni yoqing.
6. Google Cloud OAuth Client ID/Secret yarating. Authorized redirect URI: https://PROJECT_REF.supabase.co/auth/v1/callback. Supabase Google provider'iga Client ID/Secret kiriting.
7. Phone OTP uchun SMS provider'ni (masalan Twilio) ulang.
8. Authentication sozlamalarida Anonymous sign-ins'ni yoqing.
9. URL Configuration'da sayt domenini Site URL va Redirect URLs ro‘yxatiga qo‘shing.
Xavfsizlik: service_role key hech qachon frontendga yoki NEXT_PUBLIC_ o‘zgaruvchiga qo‘yilmaydi.
Izoh: Supabase standart Auth username bilan bevosita login qilmaydi. Ushbu versiyada username profilga saqlanadi; parol bilan kirish email orqali, telefon alohida SMS OTP orqali.
