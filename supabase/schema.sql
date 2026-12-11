-- =============================================================================
-- Yur Portfolio - Supabase Schema, Row Level Security (RLS), and Storage
-- Jalankan seluruh isi file ini di Supabase Dashboard -> SQL Editor -> Run
-- =============================================================================

-- 1. Tabel Works (Karya)
create table if not exists public.works (
  id text primary key,
  title text not null,
  year integer not null,
  description text not null,
  tech_stack text[] not null default '{}',
  live_url text not null default '',
  repo_url text not null default '',
  image_url text not null default '',
  created_at timestamptz not null default now()
);

-- 2. Tabel Experiences (Organisasi & Pengalaman)
create table if not exists public.experiences (
  id text primary key,
  role text not null,
  organization text not null,
  year text not null,
  location text not null default '',
  description text not null default '',
  highlights text[] not null default '{}',
  logo_url text not null default '',
  created_at timestamptz not null default now()
);

-- 3. Tabel Achievements (Pencapaian & Sertifikat)
create table if not exists public.achievements (
  id text primary key,
  title text not null,
  issuer text not null default '',
  year text not null,
  level text not null default '',
  description text not null default '',
  credential_url text not null default '',
  image_url text not null default '',
  created_at timestamptz not null default now()
);

-- 4. Aktifkan Row Level Security (RLS) pada semua tabel
alter table public.works enable row level security;
alter table public.experiences enable row level security;
alter table public.achievements enable row level security;

-- 5. Policy baca publik (pengunjung portofolio bisa melihat semua data)
drop policy if exists "Public read works" on public.works;
create policy "Public read works"
  on public.works for select
  using (true);

drop policy if exists "Public read experiences" on public.experiences;
create policy "Public read experiences"
  on public.experiences for select
  using (true);

drop policy if exists "Public read achievements" on public.achievements;
create policy "Public read achievements"
  on public.achievements for select
  using (true);

-- 6. Policy tulis khusus admin yang sudah login via Supabase Auth
drop policy if exists "Admin manage works" on public.works;
create policy "Admin manage works"
  on public.works for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin manage experiences" on public.experiences;
create policy "Admin manage experiences"
  on public.experiences for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admin manage achievements" on public.achievements;
create policy "Admin manage achievements"
  on public.achievements for all
  to authenticated
  using (true)
  with check (true);

-- 7. Storage Bucket untuk gambar proyek, kegiatan, dan sertifikat
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

drop policy if exists "Public view portfolio media" on storage.objects;
create policy "Public view portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admin upload portfolio media" on storage.objects;
create policy "Admin upload portfolio media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-media');

drop policy if exists "Admin update portfolio media" on storage.objects;
create policy "Admin update portfolio media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-media')
  with check (bucket_id = 'portfolio-media');

drop policy if exists "Admin delete portfolio media" on storage.objects;
create policy "Admin delete portfolio media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-media');
