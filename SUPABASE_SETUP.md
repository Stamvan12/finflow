# 🚀 Setup Supabase untuk FinFlow

## Langkah 1: Buat Project Supabase

1. Buka [supabase.com](https://supabase.com)
2. Klik **"Start your project"** / **"New Project"**
3. Login dengan GitHub atau email
4. Buat organization baru (jika belum ada)
5. Klik **"New Project"**
6. Isi detail project:
   - **Name**: FinFlow
   - **Database Password**: (simpan password ini!)
   - **Region**: Singapore / Asia Southeast (pilih terdekat)
   - **Pricing Plan**: Free
7. Klik **"Create new project"**
8. Tunggu 2-3 menit untuk setup selesai

## Langkah 2: Dapatkan API Keys

1. Di dashboard project Supabase
2. Klik **Settings** (icon ⚙️ di sidebar kiri bawah)
3. Pilih **API**
4. Copy dua nilai ini:
   - **Project URL** (example: https://xxxxx.supabase.co)
   - **anon public key** (string panjang yang dimulai dengan eyJ...)

## Langkah 3: Setup Environment Variables

1. Buat file `.env.local` di root project finance-app:
   ```bash
   cd "d:\PROJECT WEBSITE\TrackingJobs\finance-app"
   Copy-Item .env.local.example .env.local
   ```

2. Edit file `.env.local` dan isi dengan API keys:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your-anon-key
   ```

## Langkah 4: Setup Database

1. Di dashboard Supabase, klik **SQL Editor** di sidebar
2. Klik **"New query"**
3. Copy semua isi file `supabase-setup.sql`
4. Paste ke SQL Editor
5. Klik **"Run"** atau tekan `Ctrl + Enter`
6. Pastikan semua query berhasil (✓ hijau)

## Langkah 5: Enable Email Auth

1. Klik **Authentication** di sidebar
2. Klik **Providers**
3. Pastikan **Email** sudah enabled
4. Scroll ke bawah, klik **Email**
5. Settings:
   - ✅ Enable Email provider
   - ✅ Confirm email: OFF (untuk development, bisa ON untuk production)
6. Klik **Save**

## Langkah 6: Test Koneksi

1. Restart dev server:
   ```bash
   cd "d:\PROJECT WEBSITE\TrackingJobs\finance-app"
   npm run dev
   ```

2. Buka browser: http://localhost:3000/signup
3. Coba signup dengan email & password baru
4. Jika berhasil, cek di Supabase **Authentication > Users**
5. User baru akan muncul di sana

## Langkah 7: Deploy ke Vercel

1. Di Vercel Dashboard, buka project FinFlow
2. Klik **Settings** > **Environment Variables**
3. Tambahkan 2 variables:
   - **NEXT_PUBLIC_SUPABASE_URL**: paste URL Supabase
   - **NEXT_PUBLIC_SUPABASE_ANON_KEY**: paste anon key
4. Klik **Save**
5. Klik **Deployments** > **Redeploy** untuk apply env vars

## ✅ Selesai!

Sekarang aplikasi FinFlow sudah tersambung ke Supabase:
- ✅ User signup/login tersinkron ke semua device
- ✅ Data transaksi tersimpan di cloud
- ✅ Real-time sync antar device
- ✅ Backup otomatis oleh Supabase

## 🔗 Referensi

- [Supabase Docs](https://supabase.com/docs)
- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Next.js + Supabase Guide](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
