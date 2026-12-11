# Yur Portfolio

Website portofolio pribadi **Yuraddin (Yur)**, mahasiswa Teknik Komputer Universitas Syiah Kuala dan Full-Stack Developer.

## Fitur Utama
- **Navigasi & Koreografi Animasi:** Animasi scroll dan animasi tap menu terpisah yang disesuaikan dengan layout setiap bagian (Home, About Me, Tech Stack, Karya, Organisasi & Pengalaman, Achievement, dan Kontak) serta mendukung `prefers-reduced-motion`.
- **Visual Interaktif:** Poster editorial Home dengan ArcDock, monogram 3D `Yur.` interaktif (Three.js), peta konstelasi Tech Stack, linimasa Karya dan Pengalaman, arsip sertifikat folder 3D, serta terminal Kontak.
- **Sinkronisasi Realtime GitHub + Backend Supabase:** Bagian Karya otomatis tersinkronisasi dengan repositori publik GitHub (`4Yurr`), sedangkan halaman `/admin` terhubung ke Supabase Auth, PostgreSQL (RLS), dan Storage untuk mengelola Pengalaman, Pencapaian, serta override Karya.
- **Dwibahasa (ID / EN):** Pengalih bahasa langsung di navigasi atas.

## Teknologi
- **Frontend:** React 19, Vite, Tailwind CSS, Framer Motion, Three.js, React Icons
- **Backend & Hosting:** Supabase (Auth, Postgres RLS, Storage), GitHub REST API, Vercel

## Menjalankan Secara Lokal
```bash
npm install
cp .env.example .env
# Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env
npm run dev
```

Skema database, kebijakan RLS, dan bucket Storage tersedia di `supabase/schema.sql`.
