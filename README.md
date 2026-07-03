# Qazo Dashboard — Namozlarni hisoblash va ado qilish

React + Vite + Tailwind CSS asosidagi shaxsiy qazo namoz kuzatuvchi ilova.

## Sahifalar
- **Bosh sahifa** — umumiy jarayon, qolgan/ado qilingan qazo, bugungi tez ado, kun/hafta/oy/yil dinamikasi
- **Namozlar** — 6 namoz (Bomdod, Peshin, Asr, Shom, Xufton, Vitr) kartalari
- **Har namoz sahifasi** — alohida sahifa: to'liq CRUD (ado yozuvlari qo'shish/tahrirlash/o'chirish), tez ado tugmalari, ado dinamikasi charti, tarix
- **Qazo hisoblash** — vaqt oralig'ini kiriting → har namoz bo'yicha qazo avtomatik hisoblanadi (5 farz + Vitr)
- **Statistika** — kun/hafta/oy/yil chartlar, qolgan qazo taqsimoti, tugash prognozi, ketma-ket kunlar
- **Sozlamalar** — ism, tema, brend rangi, boshlang'ich sahifa, ma'lumotlar zaxirasi

## Imkoniyatlar
- 🌙 Dark mode (avtomatik + qo'lda)
- 📱 To'liq responsive (mobil drawer menyu)
- 🔔 Toast bildirishnomalar
- 🎨 Real ikonalar (lucide-react) + 6 ta brend rangi
- ⚡ Realtime yangilanish (barcha sahifalar bir zumda sinxron)
- 📊 Chart diagrammalar (recharts): area, bar, pie, stacked
- 🔎 Global qidiruv (namoz va qaydlar bo'yicha)
- 🗓️ Kun / hafta / oy / yil kesimida tahlil
- 💾 localStorage'da doimiy saqlash + JSON eksport/import

## Qazo hisoblash mantig'i
Balog'atga yetgan (namoz farz bo'lgan) sana va namozni muntazam boshlagan sana kiritiladi.
Oradagi har bir kun uchun 5 vaqt farz (Bomdod, Peshin, Asr, Shom, Xufton) va Vitr (Hanafiy mazhabida vojib) qazo hisoblanadi.
Har namoz uchun boshlang'ich qazo = oradagi kunlar soni. Ado qilingan qazolar tarix orqali ayriladi.

## Ishga tushirish
```bash
npm install
npm run dev        # http://localhost:5173
```
Build: `npm run build` → `npm run preview`

## Texnologiyalar
React 18, Vite 5, React Router 6, Tailwind CSS 3, Recharts, lucide-react, react-hot-toast

> Eslatma: hisob-kitob taxminiy yordamchi vosita bo'lib, diniy masalalarda ustoz/olimlar bilan maslahatlashish tavsiya etiladi.
# QAZO-App
