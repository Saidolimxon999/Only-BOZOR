# ONLY BOZOR — Arxitektura
- Frontend: Next.js + TypeScript
- 3D savdo maydoni: Three.js / React Three Fiber
- Xarita: MapLibre GL yoki mos litsenziyali provider
- Backend: Node.js API
- Database: PostgreSQL + PostGIS
- Realtime: WebSocket (buyurtma va kuryer holati)
- Auth: xavfsiz session va rollar (customer, seller, manager, courier, admin)
- Payments: litsenziyalangan bank/to‘lov hamkori

## Xavfsizlik
- Narx va jami summani serverda hisoblash.
- To‘lov ma’lumotlarini o‘z serverida saqlamaslik; provider tokenizatsiyasidan foydalanish.
- Webhook imzolarini tekshirish va idempotency.
- Oddiy NFC stiker faqat ID/URL saqlaydi; bank kartasi emas.
- NFC orqali to‘lov faqat sertifikatlangan secure element/token va to‘lov hamkori bilan. Har bir to‘lov foydalanuvchi tomonidan tasdiqlanishi shart.
