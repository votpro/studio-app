# Studio — Yoga / Pilates dərs rezervasiyası

Müştəri dərsə yazılır, **gəlişini təsdiq edir**, ləğv edir. Yer boşalanda gözləmə siyahısındakı növbəti şəxs avtomatik keçir.
Studiya dərsləri, paketləri, check-in-i və hesabatı idarə edir.

- Tələblər: [`TELEBLER.md`](TELEBLER.md)
- Verilənlər bazası: [`supabase/schema.sql`](supabase/schema.sql)
- Ekran görüntüləri: [`screenshots/`](screenshots)

## 0. Demo (Supabase olmadan)

```bash
npm install
VITE_DEMO=1 npm run dev
```

Məlumatlar nümunədir və yalnız brauzerdə saxlanılır (`src/demo.ts`).

## 1. Supabase-i qurun (5 dəqiqə)

1. [supabase.com](https://supabase.com) → **New project** (region: *Frankfurt*, Bakıya ən yaxın olanıdır).
2. **SQL Editor → New query** → `supabase/schema.sql` faylının hamısını yapışdırın → **Run**.
3. **Authentication → Sign In / Providers → Email**:
   - test zamanı **"Confirm email"** seçimini söndürə bilərsiniz, belə ki qeydiyyatdan sonra dərhal daxil olunur.
4. **Project Settings → API** bölməsindən `Project URL` və `anon public` açarını götürün.
5. *(Könüllü)* Təsdiq etməyənlərin yerini avtomatik boşaltmaq üçün: **Database → Extensions → pg_cron** aktiv edin və
   `supabase/optional_auto_release.sql` faylını işə salın.

## 2. Tətbiqi işə salın

Kompüterinizdə [Node.js 20+](https://nodejs.org) olmalıdır.

```bash
cp .env.example .env      # sonra .env-ə URL və anon açarı yazın
npm install
npm run dev               # http://localhost:5173
```

Telefondan yoxlamaq üçün: `npm run dev -- --host`, sonra telefonda kompüterin IP ünvanını açın.

## 3. İnternetə çıxarın (pulsuz)

[Vercel](https://vercel.com) və ya [Netlify](https://netlify.com) → layihəni yükləyin → Environment Variables bölməsinə
`VITE_SUPABASE_URL` və `VITE_SUPABASE_ANON_KEY` dəyərlərini əlavə edin.
Vercel-də səhifələr arası keçid üçün `vercel.json` artıq hazırdır.
Sonra Supabase → Authentication → URL Configuration bölməsində saytın ünvanını **Site URL** kimi yazın.

## İlk istifadə

1. Özünüz qeydiyyatdan keçin → **İdarə** → studiyanı yaradın (siz *sahib* olursunuz).
2. **Paketlər** → məs. "8 dərs / 30 gün / 80 ₼".
3. **Dərslər** → dərs əlavə edin (həftəlik təkrar seçə bilərsiniz).
4. Müştəri qeydiyyatdan keçir → siz **Müştərilər** bölməsində onu tapıb paket verirsiniz (nağd/kart).
5. Müştəri dərsə yazılır → "Gəlirəm ✓" basır → siz dərs günü **Siyahı** ekranında "Gəldi / Gəlmədi" qeyd edirsiniz.

## Necə işləyir (qısa)

| Hadisə | Nəticə |
|---|---|
| Yazılma, yer var | `booked`, paketdən 1 dərs çıxılır |
| Yazılma, yer yoxdur | `waitlist`, dərs çıxılmır |
| "Gəlirəm" | `confirmed` |
| Vaxtında ləğv | dərs paketə qayıdır, gözləmə siyahısı irəliləyir |
| Gec ləğv (cutoff saatından sonra) | `late_cancel`, dərs qayıtmır, gözləmə siyahısı irəliləyir |
| Studiya dərsi ləğv edir | hamının dərsi qaytarılır |
| Tutum artırılır | gözləmə siyahısından avtomatik keçirilir |

Bütün kredit və yer əməliyyatları **serverdə** (Postgres funksiyalarında) aparılır. Müştəri bazaya birbaşa yaza bilmir,
Row Level Security yalnız oxumağa icazə verir. Son yer üçün eyni anda gələn iki sorğu növbəyə düzülür.

## Növbəti addımlar (roadmap)

- WhatsApp Business API ilə avtomatik xatırlatma (indi admin bir kliklə WhatsApp mesajı göndərə bilir)
- Onlayn ödəniş (yerli bank ödəniş şlüzü)
- QR ilə check-in, reformer aparatı seçimi
- Rus dili
- Mağazalarda (App Store / Google Play) yayım üçün Capacitor ilə paketləmə
