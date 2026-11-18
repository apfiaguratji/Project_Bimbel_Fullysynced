# Bimbel Cerdas — Next.js (Vercel) + Supabase

Arsitektur sesuai diagram v5: Frontend + Backend (API Routes) di **Vercel**, database/login/storage di **Supabase**.

## Jalankan di laptop (localhost)
1. Pasang Node.js LTS (versi 20.6 atau lebih baru).
2. Supabase: buat project di supabase.com → **SQL Editor** → tempel isi `supabase/schema.sql` → Run.
3. Salin `.env.example` menjadi `.env.local`, isi dari Supabase **Project Settings → API**: URL, anon key, service_role key. `CRON_SECRET` isi bebas.
4. Terminal di folder ini:
   ```
   npm install
   npm run seed      # membuat akun demo + data contoh
   npm run dev
   ```
5. Buka http://localhost:4000 — akun demo (password `Bimbel123!`): pemilik@bimbel.test, admin@bimbel.test, tutor@bimbel.test, ortu@bimbel.test

## Deploy ke Vercel
Upload folder ke GitHub → vercel.com → Import → isi 4 environment variable yang sama (`.env.local`) → Deploy. `vercel.json` sudah menjadwalkan cron harian `/api/cron/harian` (membuat tagihan SPP bulanan & menandai Tunggakan).
