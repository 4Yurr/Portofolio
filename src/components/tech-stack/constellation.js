import { SiArduino, SiCloudflare, SiEspressif, SiGithub, SiGooglecolab, SiLaravel, SiPostgresql, SiPython, SiReact, SiSupabase, SiTailwindcss, SiTensorflow, SiTypescript, SiVercel, SiVite } from 'react-icons/si'

export const nodes = [
  ['React', SiReact, 'Frontend', 18, 32, 'Menyusun antarmuka dari komponen interaktif.', 'Builds interfaces from interactive components.'],
  ['TypeScript', SiTypescript, 'Frontend', 31, 14, 'Memeriksa tipe data sebelum kode dijalankan.', 'Checks data types before code runs.'],
  ['Tailwind CSS', SiTailwindcss, 'Frontend', 10, 60, 'Menyusun tata letak responsif dengan kelas utilitas.', 'Styles responsive layouts with utility classes.'],
  ['Vite', SiVite, 'Tools', 8, 15, 'Menjalankan server pengembangan dan membangun aset web.', 'Serves web apps locally and builds production assets.'],
  ['Next.js / Vercel', SiVercel, 'Frontend', 31, 53, 'Menghubungkan aplikasi Next.js dengan preview dan deployment di Vercel.', 'Connects Next.js apps to previews and deployments on Vercel.'],
  ['Laravel', SiLaravel, 'Backend', 37, 79, 'Menangani rute, logika server, dan akses basis data di PHP.', 'Handles routing, server logic, and data access in PHP.'],
  ['Supabase', SiSupabase, 'Backend', 49, 29, 'Menyediakan PostgreSQL, autentikasi, dan penyimpanan berkas.', 'Provides PostgreSQL, authentication, and file storage.'],
  ['PostgreSQL', SiPostgresql, 'Backend', 56, 66, 'Menyimpan data relasional dan menjalankan kueri SQL.', 'Stores relational data and processes SQL queries.'],
  ['Python', SiPython, 'IoT & AI', 72, 48, 'Mengolah data dan menjalankan eksperimen pembelajaran mesin.', 'Processes data and runs machine learning experiments.'],
  ['TensorFlow / AI', SiTensorflow, 'IoT & AI', 85, 70, 'Melatih model dan menjalankan inferensi.', 'Trains models and runs inference.'],
  ['GitHub', SiGithub, 'Tools', 19, 82, 'Menyimpan repositori Git dan memfasilitasi ulasan kode.', 'Hosts Git repositories and supports code review.'],
  ['Cloudflare', SiCloudflare, 'Tools', 49, 90, 'Mengelola DNS dan distribusi konten melalui jaringan edge.', 'Manages DNS and content delivery at the edge.'],
  ['Arduino', SiArduino, 'IoT & AI', 90, 16, 'Membantu membuat prototipe rangkaian dan firmware.', 'Supports circuit and firmware prototyping.'],
  ['ESP32', SiEspressif, 'IoT & AI', 71, 18, 'Menghubungkan sensor dan perangkat melalui mikrokontroler nirkabel.', 'Connects sensors and devices using a wireless microcontroller.'],
  ['Google Colab', SiGooglecolab, 'IoT & AI', 75, 88, 'Menjalankan notebook Python bersama di browser.', 'Runs shared Python notebooks in the browser.'],
].map(([name, Icon, category, x, y, id, en]) => ({ name, Icon, category, x, y, id, en }))

// Each pair occurs once. Either endpoint can activate the connection.
export const edges = [
  ['React', ['TypeScript', 'Tailwind CSS', 'Vite', 'Next.js / Vercel', 'GitHub']],
  ['TypeScript', ['Vite', 'Next.js / Vercel', 'Supabase']],
  ['Tailwind CSS', ['Vite', 'Next.js / Vercel', 'Laravel']],
  ['Vite', ['GitHub']],
  ['Next.js / Vercel', ['Supabase', 'Cloudflare', 'GitHub']],
  ['Laravel', ['PostgreSQL', 'GitHub', 'Cloudflare']],
  ['Supabase', ['PostgreSQL', 'Python', 'ESP32']],
  ['PostgreSQL', ['Python']],
  ['Python', ['TensorFlow / AI', 'Google Colab', 'ESP32', 'GitHub']],
  ['TensorFlow / AI', ['Google Colab']],
  ['GitHub', ['Cloudflare']],
  ['Arduino', ['ESP32']],
].flatMap(([from, targets]) => targets.map(to => [from, to]))

