# FitCheck — Mix & Match Outfit Pribadi + Pinterest AI

Aplikasi web *full-stack* untuk mengelola **Digital Wardrobe**, menyinkronkan referensi gaya dari **Pinterest (OAuth 2.0 API v5 + opsi fallback URL/upload manual)**, dan menghasilkan rekomendasi kombinasi *outfit* yang dipersonalisasi untuk **kulit sawo matang (warm undertone)** serta proporsi tubuh **168 cm / 63 kg**.

## Tech Stack
- **Frontend:** Next.js 14 (App Router), React, TypeScript, Tailwind CSS, `next-themes` (Dark/Light Mode)
- **Backend:** Node.js 22, Express, TypeScript, Multer
- **Database:** **Supabase PostgreSQL** *(dengan fallback otomatis ke Local JSON Demo bila `DATABASE_URL` belum diisi)*
- **Storage Foto:** Supabase Storage *(opsional, fallback otomatis ke disk lokal `backend/uploads/`)*
- **AI Vision & Styling:** Google Gemini 2.5 Flash *(opsional, fallback otomatis ke Colorimetry & Proportion Styling Engine bawaan)*

---

## Struktur Proyek
```text
fitcheck/
├── .env.example                 # Template env backend
├── .nvmrc                       # Node.js 22.23.2
├── database/
│   ├── schema.sql               # DDL lengkap PostgreSQL untuk Supabase SQL Editor
│   └── seed.sql                 # Data demo (sawo matang, 168cm/63kg, 13 item wardrobe, 3 board, 6 pin)
├── backend/                     # Express + TypeScript API (port 4000)
│   ├── public/sample-assets/    # 19 ilustrasi SVG editorial siap tampil
│   └── src/
│       ├── config/env.ts
│       ├── prompts/             # Prompt AI Vision & Outfit Matching
│       ├── repositories/        # Unified Store (Supabase PG & Local JSON Fallback)
│       ├── routes/              # profile, pinterest, wardrobe, outfits
│       └── services/            # storage, vision, pinterest, styling
└── frontend/                    # Next.js 14 + Tailwind CSS UI (port 3000)
    └── src/
        ├── app/                 # Dashboard, Wardrobe, Pinterest Sync, Studio, Saved
        ├── components/
        └── lib/
```

---

## 1. Setup Database Supabase PostgreSQL

1. Buka [Supabase Dashboard](https://supabase.com/dashboard) dan buat proyek baru (Gratis).
2. Masuk ke menu **SQL Editor** → **New query**.
3. Salin seluruh isi [`database/schema.sql`](database/schema.sql) lalu klik **Run**.
4. *(Opsional tapi disarankan untuk uji cepat)* Jalankan seluruh isi [`database/seed.sql`](database/seed.sql) agar akun demo (sawo matang, 168 cm, 63 kg), 13 item lemari, dan 3 board Pinterest langsung terisi.
5. Ambil connection string PostgreSQL dari **Project Settings → Database → Connection string → URI** (pilih *Session pooler* atau *Transaction pooler*).
6. Salin `.env.example` menjadi `backend/.env` dan tempelkan nilai `DATABASE_URL`.
7. *(Opsional — Cloud Image Storage)* Uncomment bagian bawah `database/schema.sql` untuk membuat bucket publik `fitcheck-media`, lalu isi `SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` di `backend/.env`.

---

## 2. Konfigurasi Opsional (Pinterest & Gemini Vision)

Isi di `backend/.env` jika Anda ingin mengaktifkan integrasi live:

- **Google Gemini Vision (`GEMINI_API_KEY`):**  
  Dapatkan API key dari Google AI Studio. Jika kosong, upload pakaian tetap berfungsi dengan ekstraksi heuristik lokal, dan Mix & Match menggunakan *Colorimetry & Proportion Engine* bawaan.
- **Pinterest OAuth 2.0 & API v5 (`PINTEREST_CLIENT_ID`, `PINTEREST_CLIENT_SECRET`):**  
  Buat aplikasi di Pinterest Developers, daftarkan Redirect URI:  
  `http://localhost:4000/api/pinterest/callback`  
  Jika belum diisi (atau masih mode *sandbox*), gunakan tombol **Muat Board Demo**, **Input Link URL**, atau **Upload Manual** langsung di tab **Pinterest Sync**.

---

## 3. Cara Menjalankan Lokal

Pastikan menggunakan **Node.js 22** (tercantum di `.nvmrc`):

```bash
nvm use 22.23.2
```

### Jalankan Backend (Terminal 1)
```bash
cd backend
cp ../.env.example .env   # edit jika ingin menghubungkan Supabase / Gemini / Pinterest
npm install
npm run dev
```
Server backend aktif di `http://localhost:4000` (cek `http://localhost:4000/api/health`).

### Jalankan Frontend (Terminal 2)
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Buka **`http://localhost:3000`** di browser Anda.

---

## 4. Fitur Utama
- **Dashboard:** Ringkasan lemari, board aktif, outfit favorit, editor Profil Styling Personal (warna kulit, undertone, tinggi, berat badan, BMI), plus palet warna rekomendasi kulit sawo matang.
- **Digital Wardrobe:** Multi-upload (*drag & drop* hingga 12 foto sekaligus), kategorisasi otomatis/manual (*Top, Bottom, Outer, Shoes, Accessory*), tampilan dot HEX warna, edit detail, dan filter/pencarian.
- **Pinterest Sync:** OAuth 2.0 API v5, tombol *Mock Demo*, serta fallback input link URL & upload manual. Pilih board dan pin mana saja yang aktif sebagai acuan styling.
- **Mix & Match Studio:** Filter acara (*Casual, Kerja, Hangout, Formal*) dan cuaca (*Panas, Mendung, Hujan, Indoor AC*), tampilan *outfit canvas* berdampingan (*side-by-side*), alasan kecocokan, catatan kulit sawo matang, tips proporsi 168 cm / 63 kg, tombol **Acak / Shuffle**, dan **Simpan ke Favorit**.
- **Saved Outfits:** Koleksi kombinasi favorit dengan filter acara.
- **Dark Mode & Light Mode:** Toggle halus di sidebar desktop maupun header mobile.
