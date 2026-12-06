# Arah Desain: Yurr Portfolio

> Dokumen ini memberi arah visual. Aturan antislop tetap berlaku sebagai filter di atasnya.
> Baca field desainnya (identitas, palet, tipografi, dial, batas dosis), bukan sebagai perintah buta.

## Design Read

Reading this as: portofolio pribadi seorang full-stack developer dan mahasiswa Teknik Komputer untuk perekrut, kolaborator, dan calon klien, dengan bahasa visual instrumen navigasi luar angkasa, dial ENERGY 2 / RHYTHM 3 / MOTION 2.

## Dial

| Dial | Nilai | Alasan |
| --- | --- | --- |
| ENERGY | 2 | Portofolio harus menyapa dengan percaya diri, tetapi perekrut memindai isi lebih dulu. Energi datang dari tipografi dan objek orbital, bukan dari dekorasi yang berteriak. |
| RHYTHM | 3 | Tiap bagian punya pekerjaan berbeda: intro sinematik, kartu profil, keyboard 3D, timeline karya, grid pencapaian, form dan bola partikel. Komposisinya harus ikut berbeda. |
| MOTION | 2 | Gerak menjelaskan ruang dan hierarki: reveal saat scroll, transisi halaman, interaksi orbital dan partikel. Tidak ada gerak dekoratif yang berputar terus tanpa tujuan. |

## Identitas

Portofolio ini adalah **peta bintang dari sebuah perjalanan belajar**, bukan wallpaper nebula.

Instrumennya kini keyboard 3D, node orbital berbasis CSS/SVG, dan bola partikel Canvas 2D. UI berperan sebagai konsol tipis yang mengarahkan perhatian ke instrumen dan karya itu, bukan konsol yang menutupi isinya.

Kalimat identitas:

> Terbang di antara karya, bukan di antara efek.

Motif identitas tunggal: **star chart**. Garis busur tipis, tick koordinat pendek, dan medan bintang jarang. Motif ini muncul di tepi bagian dan ruang kosong, tidak pernah menimpa teks atau kontrol. Alasannya: memberi rasa "navigasi" yang khas, menyambung tema orbit, dan membedakan portofolio ini dari template gelap bergradien.

## Prinsip

1. **Isi dulu, atmosfer kemudian.** Efek tidak boleh lebih terang, lebih tajam, atau lebih cepat dari judul, karya, dan kontak.
2. **Satu titik fokus per layar.** Tiap bagian memilih satu hal yang paling penting. Sisanya menurunkan kontras.
3. **Tiap teknik punya alasan tertulis.** Kalau alasannya tidak bisa satu baris, teknik itu dibuang.
4. **Identitas dari keputusan, bukan tumpukan tren.** Tidak ada orb, glow, glass, grid, dan noise sekaligus.
5. **Nyata atau tidak ada.** Data, angka, testimoni, dan tautan hanya ditampilkan kalau sumbernya ada.

## Palet

Fondasi gelap dan token di bawah sudah dipakai proyek. Pertahankan sebagai sumber kebenaran saat implementasi.

| Peran | Nilai | Pemakaian | Alasan |
| --- | --- | --- | --- |
| Void navy | `#070B14` | Latar halaman | Gelap yang tenang, membuat bintang, teks, dan visual terbaca tanpa terasa hitam pekat. |
| Surface | `rgba(15, 23, 42, 0.6)` | Kartu dan panel | Memisahkan bidang dari latar tanpa perlu blur di semua tempat. |
| Border | `rgba(30, 41, 59, 0.8)` | Tepi kartu diam | Batas tenang, tidak bersaing dengan isi. |
| Border hover | `rgba(56, 189, 248, 0.5)` | Tepi kartu saat hover atau fokus | Umpan balik interaksi, bukan dekorasi diam. |
| Teks utama | `#F8FAFC` | Judul dan isi penting | Kontras tinggi untuk pemindaian cepat. |
| Teks sekunder | `#CBD5E1` | Deskripsi | Tetap nyaman dibaca, satu tingkat di bawah judul. |
| Teks redup | `#94A3B8` | Metadata, label kecil | Hanya untuk informasi pendukung, tidak untuk paragraf. |
| Signal cyan | `#38BDF8` | Aksi utama, tautan, fokus, nav aktif | Satu aksen yang konsisten menandai "bisa ditekan" dan "sedang aktif". |
| Indigo | `#818CF8` | Hanya atmosfer dan gradien progres | Memberi kedalaman malam, bukan warna tombol kedua. |
| Amber | `#FBBF24` | Hanya status kredensial atau pencapaian nyata | Aksen langka supaya tetap berarti saat muncul. |

Aturan paket:

- Maksimal satu aksen aktif per layar. Cyan menandai aksi, indigo hanya latar, amber hanya bukti nyata.
- Tidak ada makna yang disampaikan lewat warna saja. Status selalu punya teks atau ikon.
- Kontras minimum WCAG AA: 4.5:1 untuk teks normal, 3:1 untuk teks 18px ke atas.
- Gradien hanya untuk satu lapisan atmosfer atau progres. Tidak ada gradien yang menutupi seluruh halaman.

## Tipografi

| Peran | Keluarga | Ukuran dan bobot | Alasan |
| --- | --- | --- | --- |
| Display | Plus Jakarta Sans 800 | `clamp(2.4rem, 5vw, 4rem)`, tracking `-0.03em` | Geometris dan rapat, cocok untuk nama dan judul bagian yang harus langsung terbaca. |
| Body dan UI | Plus Jakarta Sans 400/500/600, fallback Segoe UI | 0.95rem sampai 1.1rem, line-height 1.6 sampai 1.75 | Satu keluarga untuk isi dan kontrol menjaga ritme dan mengurangi beban unduh. |
| Editorial | Georgia | Satu baris di intro saja | Kontras serif yang hangat di antara angka dan mesin, menandai sisi "craft". |
| Telemetri | `ui-monospace`, SFMono, Menlo | Maksimal 0.75rem, huruf besar, tracking lebar | Hanya untuk label status, koordinat, dan progres yang benar-benar pendek. Tidak untuk judul atau paragraf. |

Aturan:

- Maksimal dua keluarga ditambah satu mono. Tidak ada font keempat.
- Monospace tidak dipakai untuk meniru terminal atau mengisi ruang kosong.
- Label huruf besar dengan tracking lebar hanya untuk telemetri pendek, bukan untuk judul bagian.
- Panjang baris isi dibatasi sekitar 65 karakter supaya enak dibaca di desktop lebar.

## Latar dan Atmosfer

Latar adalah satu sistem, bukan kumpulan efek.

| Lapisan | Batas dosis | Alasan |
| --- | --- | --- |
| Void navy | Selalu | Dasar gelap yang konsisten dari atas ke bawah. |
| Wash radial | Maksimal dua, opacity 0.15 atau kurang, blur 100px ke atas, `pointer-events: none` | Memberi kedalaman malam tanpa membuat teks tenggelam. |
| Medan bintang | Sekitar 80 titik, tiga tingkat kecerahan, diam kecuali twinkle lambat 8 detik ke atas | Menandai ruang, bukan hujan partikel. |
| Grain | Opacity 0.03 atau kurang | Menghilangkan pita gradien dan memberi tekstur halus. |
| Motif star chart | Maksimal satu busur atau tick per bagian, `aria-hidden="true"` | Identitas navigasi yang khas dan tenang. |
| Cincin orbit | Hanya di node orbital Home, tipis dan tidak menutupi teks | Memberi skala pada orbit tanpa menjadi grid latar. |

Yang dihapus dari arah lama:

- Enam orb aurora blur yang tersebar di seluruh halaman. Ganti dengan maksimal dua wash radial yang jauh lebih redup.
- Grid 64px sebagai latar seluruh halaman. Tidak ada grid latar; skala datang dari cincin orbit yang tipis.
- Glow di kartu, tombol, badge, ikon, latar, dan border sekaligus. Glow hanya untuk fokus dan nav aktif, maksimal dua elemen per layar.
- Label telemetri palsu seperti koordinat acak atau "ONLINE SYSTEM" tanpa status nyata. Ganti dengan label yang benar-benar berubah, misalnya bagian aktif atau pilihan bahasa.

## Susunan dan Narasi

Urutan dan section ID yang ada tidak berubah. Yang diatur adalah komposisi tiap bagian supaya ritme tidak seragam.

| Bagian | Pekerjaan | Komposisi | Hindari |
| --- | --- | --- | --- |
| Home, `#home` | Menyapa dan menunjukkan karakter | Split asimetris: teks kiri, node orbital CSS/SVG kanan, cincin dan HUD telemetri sebagai jembatan | Judul dan subjudul di tengah dengan dua tombol generik |
| About, `#about-me` | Mengenal orangnya | Kartu hero lebar dengan teks, tombol CV, GitHub, LinkedIn, dan kartu ID 3D | Daftar skill berbentuk grid ikon |
| Tech Stack, `#tech-stack` | Membuktikan kedalaman teknis | Split: salinan kategori di kiri, keyboard 3D interaktif di kanan | Logo wall tanpa konteks |
| Works, `#works` | Menunjukkan hasil | Timeline kronologis dengan kartu proyek dan modal detail | Tiga kartu identik tanpa hierarki |
| Experience, `#experience` | Menunjukkan perjalanan | Timeline vertikal dengan tanda waktu | Kartu statistik tanpa sumber |
| Achievements, `#achievements` | Membuktikan pengakuan | Grid kartu dengan gambar dan lightbox | Badge "most popular" atau angka karangan |
| Contact, `#contact` | Membuka percakapan | Split: form di satu sisi, tautan langsung dan bola partikel Canvas 2D di sisi lain | Form tanpa label atau tanpa umpan balik |
| Footer | Menutup dengan tenang | Satu baris identitas dan navigasi yang benar-benar ada | Empat kolom template Product, Company, Resources, Legal |
| Admin, `/admin` | Mengelola data nyata | Meja kerja padat, kontras lebih netral, tanpa atmosfer kosmik | Mewarisi semua efek dekoratif halaman publik |

Aturan komposisi:

- Setiap bagian memilih satu fokus. Di Works, fokusnya timeline. Di Contact, fokusnya form.
- Jangan mengulang pola "judul tengah, subjudul, lalu grid kartu" di lebih dari dua bagian berurutan.
- Ruang kosong dipakai untuk memisahkan, bukan untuk diisi orb atau bintang tambahan.

## Komponen

**Navigasi.** Tetap strip tipis di atas. Tautan hanya ke bagian yang benar-benar ada: Home, About Me, Tech Stack, Work, Organization and Experience, Achievement. Status aktif ditandai cyan plus `aria-current`, bukan warna saja. Di layar kecil, menu dibuka lewat tombol yang bisa ditutup dengan Escape. Pemilih bahasa ID dan EN selalu terlihat.

**Tombol dan tautan.** Aksi utama memakai cyan pekat dengan teks gelap. Aksi sekunder memakai outline. Tidak ada tombol tanpa tujuan. Target sentuh minimal 44px. Hover, active, fokus, dan disabled punya keadaan yang berbeda dan tidak hanya mengandalkan warna.

**Kartu.** Permukaan `rgba(15, 23, 42, 0.6)` dengan border tipis. Backdrop blur hanya boleh di dua tempat: kartu hero dan modal detail proyek. Kartu timeline tidak memakai blur. Bayangan hanya muncul pada elemen yang memang terangkat, seperti modal dan kartu yang di-hover.

**Modal.** Detail proyek dan lightbox pencapaian harus menangkap fokus, bisa ditutup dengan Escape dan tombol tutup, mengembalikan fokus ke pemicu, dan tidak menggeser tata letak saat terbuka.

**Form.** Setiap field punya label terlihat, pesan validasi, status mengirim, sukses, dan gagal. Tidak ada placeholder yang menggantikan label.

**Tag dan kredensial.** Tag teknologi memakai teks kecil dengan border tenang. Amber hanya untuk kredensial yang benar-benar bisa dibuktikan.

## Gerak

| Gerak | Durasi dan easing | Tujuan |
| --- | --- | --- |
| Reveal saat scroll | 0.4 sampai 0.7 detik, ease out | Mengantar mata ke isi baru tanpa menunda bacaan. |
| Transisi halaman | 0.3 sampai 0.7 detik | Menjaga kesinambungan saat pindah bagian. |
| Hover kartu dan tombol | 0.15 sampai 0.25 detik | Memberi umpan balik langsung. |
| Orbit dan partikel | Lambat, hanya saat terlihat | Menghidupkan instrumen, bukan mengalihkan perhatian. |
| Kilau judul | 9 detik, loop lambat, ease in out | Menandai judul display sebagai permukaan kaca tanpa menambah glow. Berhenti saat reduced motion. |

Aturan:

- `prefers-reduced-motion: reduce` menghentikan orbit, dust, twinkle, parallax, dan reveal. Konten tetap tampil tanpa animasi.
- Keyboard 3D berhenti merender dan bola partikel berhenti menggambar saat keluar dari viewport. Orbit Home juga berhenti saat tidak terlihat.
- Tidak ada animasi yang berjalan lebih dari 5 detik tanpa kontrol jeda, kecuali gerak yang benar-benar bisa dihentikan lewat reduced motion.
- Tidak semua elemen memakai fade up, float, scale, dan bounce sekaligus.

## State

| Permukaan | Kosong | Memuat | Galat |
| --- | --- | --- | --- |
| Works | Label jelas bahwa proyek sedang dikurasi, tanpa kartu palsu | Placeholder bentuk, bukan tangkapan layar produk palsu | Pesan gagal dan tombol coba lagi |
| Experience | Ajakan mengisi data dari panel admin | Placeholder baris timeline | Pesan gagal dan tombol coba lagi |
| Achievements | Label belum ada pencapaian | Placeholder kartu | Pesan gagal dan tombol coba lagi |
| Contact | Tidak berlaku | Tombol berubah menjadi status mengirim | Pesan gagal yang menjelaskan langkah berikutnya |
| Admin | Petunjuk mengisi entri pertama | Status memuat data lokal | Pesan galat penyimpanan |

Aturan:

- State kosong tidak boleh menyamar sebagai konten jadi.
- Skeleton hanya untuk memuat, tidak pernah dipakai sebagai gambar produk di hero.
- Semua state memakai token warna dan tipografi yang sama dengan tampilan normal.

## Aksesibilitas

- Semua kontrol bisa dijangkau dengan Tab, diaktifkan dengan Enter atau Space, dan modal ditutup dengan Escape.
- Fokus selalu terlihat. `outline: none` tanpa pengganti dilarang.
- Setiap tombol ikon punya `aria-label`. Setiap gambar punya `alt`, kosong bila dekoratif.
- Kursor kustom hanya hiasan. Kursor asli dan fokus keyboard tetap bekerja.
- Satu `h1` per halaman, urutan heading tidak melompat, landmark `header`, `nav`, `main`, `footer` dipakai.
- Bahasa halaman mengikuti pemilih ID atau EN.
- Semua lapisan dekoratif memakai `aria-hidden="true"` dan `pointer-events: none`.
- Teks tetap terbaca saat gambar, kanvas, atau font gagal dimuat.

## Responsif

- Uji pada 360px, 768px, 1024px, dan 1440px ke atas.
- Tidak ada overflow horizontal. Kanvas, kartu, dan teks tidak boleh keluar dari kontainer.
- Split dua kolom menjadi satu kolom di bawah 900px. Keyboard 3D dan bola partikel menyesuaikan tinggi, bukan mengecilkan kontrol.
- Navigasi berubah menjadi tombol menu dengan target sentuh 44px.
- Kurangi bintang, busur, dan blur lebih dulu sebelum mengecilkan teks atau tombol.
- Hormati safe area di perangkat berlekuk.

## Performa

- Tidak menambah scene WebGL layar penuh baru. Keyboard 3D tetap memakai React Three Fiber; node orbital memakai CSS/SVG dan bola partikel memakai Canvas 2D.
- Batasi `dpr` dan hentikan render saat tidak terlihat.
- Sediakan ruang untuk kanvas dan media supaya tidak ada pergeseran tata letak.
- Gambar dan video punya `width` dan `height` atau `aspect-ratio`.
- Tidak ada skrip pihak ketiga yang memblokir render di `head`. Skrip terjemahan dimuat dengan `defer` atau `async`.
- Jangan melaporkan skor Lighthouse atau Web Vitals yang belum diukur.

## Aturan Konten

- Hanya tampilkan data nyata: proyek, pengalaman, pencapaian, tautan, dan CV yang memang ada.
- Tanpa angka tanpa sumber, tanpa testimoni fiktif, tanpa klaim keamanan atau performa yang tidak terbukti.
- Tanpa tautan navigasi ke halaman yang belum ada. Tautan eksternal memakai tujuan nyata dan `rel="noreferrer"`.
- Logo berupa teks `YURR.` yang sudah ada. Foto profil memakai berkas nyata di proyek. Jangan membuat logo, avatar, atau wajah baru tanpa instruksi.
- Placeholder ditulis jujur: `[REAL DATA]` atau "Coming soon", bukan konten yang menyamar sebagai final.
- Salinan mengikuti bahasa yang dipilih. Tidak ada em dash. Tidak ada kata pengisi seperti seamless, revolutionary, atau next generation.

## Batas Dosis

Ringkasan hal yang tidak boleh terjadi bersamaan:

- Enam orb blur, grid penuh halaman, glow di semua komponen, dan glass di semua permukaan.
- Backdrop blur di lebih dari dua elemen.
- Glow di lebih dari dua elemen per layar.
- Lebih dari satu aksen aktif per layar.
- Lebih dari dua keluarga font ditambah mono.
- Kartu fitur dengan ukuran, ikon, padding, dan tata letak identik tanpa alasan hierarki.
- Animasi template di semua elemen sekaligus.
- Label telemetri dekoratif yang berpura-pura menjadi status nyata.

## Alasan Satu Baris

| Keputusan | Alasan |
| --- | --- |
| Latar gelap navy | Membuat karya, teks, dan visual terbaca, sekaligus cocok dengan instrumen orbit yang sudah ada. |
| Cyan sebagai aksen | Satu warna untuk aksi dan fokus, mudah dipindai di latar gelap. |
| Indigo hanya di atmosfer | Menambah kedalaman tanpa bersaing dengan cyan sebagai warna aksi. |
| Plus Jakarta Sans | Rapat dan tegas untuk judul, tetap nyaman untuk isi, sudah dipakai proyek. |
| Georgia satu baris | Menandai sisi craft di intro tanpa menambah keluarga font ketiga untuk seluruh halaman. |
| Star chart sebagai motif | Menyatukan tema luar angkasa dengan narasi perjalanan karya, dan menggantikan dekorasi nebula generik. |
| Cincin hanya di node orbital | Cincin itu menjelaskan jalur satelit, sedangkan grid latar hanya dekorasi tanpa tujuan. |
| Glass maksimal dua elemen | Menjaga efek tetap istimewa dan tidak mengaburkan seluruh antarmuka. |
| RHYTHM 3 | Setiap bagian punya pekerjaan berbeda, jadi komposisinya harus ikut berbeda. |

## Definisi Selesai

- Identitas terbaca sebagai instrumen navigasi star chart, bukan template nebula.
- Semua bagian nyata dan urutannya utuh: Home, About, Tech Stack, Works, Experience, Achievements, Contact, Footer, Admin.
- Tidak ada overflow horizontal di 360px, 768px, 1024px, dan 1440px.
- Semua tautan menuju bagian atau tujuan yang ada.
- Semua kontrol punya perilaku nyata, keadaan fokus, dan target sentuh 44px.
- Works, Experience, Achievements, Contact, dan Admin punya state kosong, memuat, dan galat.
- Tidak ada angka, testimoni, atau klaim tanpa sumber.
- Reduced motion menghentikan gerak dekoratif.
- Tema gelap konsisten dan kontras teks lolos WCAG AA.
- Halaman dijalankan, build lolos, dan setiap kontrol diklik satu per satu sebelum dinyatakan selesai.
