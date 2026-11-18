# Setup Bimbel Cerdas — Supabase dan Vercel

1. Install Node.js 20 LTS dan buka folder yang berisi package.json.
2. Buat project Supabase. Jalankan `supabase/schema.sql` melalui SQL Editor pada database baru.
3. Salin `.env.example` menjadi `.env.local` di folder utama proyek dan isi:
```
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=SERVICE_ROLE_KEY
CRON_SECRET=buat-string-rahasia-panjang
FONNTE_TOKEN=
```
Jangan pernah menaruh service role key pada variabel NEXT_PUBLIC_, jangan commit .env.local, dan jangan kirim key rahasia ke chat.
4. Jalankan `npm install`, `npm run seed`, lalu `npm run dev`. Default port proyek adalah 4000.
5. Akun demo dari seed: pemilik@bimbel.test, admin@bimbel.test, tutor@bimbel.test, tutor2@bimbel.test, ortu@bimbel.test. Password awal: `Bimbel123!`. Ganti sebelum produksi.
6. Vercel: push ke GitHub, import repository, tambahkan semua environment variables di Project Settings → Environment Variables, lalu Deploy. Atur Supabase Authentication → URL Configuration dengan domain Vercel.
7. Pendaftaran publik saat ini hanya untuk Orang Tua. Admin/Pemilik/Tutor dibuat oleh pengelola. Pembayaran adalah pencatatan manual, bukan payment gateway. WhatsApp memerlukan token Fonnte valid.
8. Uji semua alur pada project Supabase staging sebelum memakai data produksi. ZIP ini tidak dapat membuktikan koneksi ke akun Supabase atau keberhasilan deploy milikmu.
