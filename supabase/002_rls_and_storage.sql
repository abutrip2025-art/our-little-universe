-- ============================================================================
-- OUR LITTLE UNIVERSE — 002_rls_and_storage.sql
-- Run this in the SQL Editor of your "our-little-universe" Supabase project.
-- Configures:
--   1. PostgreSQL schema & table GRANT privileges for anon and authenticated
--   2. Row Level Security (RLS) enabled on all tables
--   3. Public READ policies + Authenticated ADMIN-ONLY WRITE policies
--   4. Storage bucket & storage.objects RLS policies (public read, admin write)
-- Safe to re-run multiple times (idempotent).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. PostgreSQL Schema & Table Privileges (Fixes "permission denied for table ...")
-- RLS policies only run AFTER role privileges pass. Grant minimal required
-- table privileges explicitly so anon can read and authenticated admin can write.
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Ensure anon never has write privileges on application tables
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.memories FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.memory_photos FROM anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.special_dates FROM anon;

-- Public (anonymous) read-only access
GRANT SELECT ON TABLE public.memories TO anon;
GRANT SELECT ON TABLE public.memory_photos TO anon;
GRANT SELECT ON TABLE public.special_dates TO anon;

-- Authenticated admin read + write access (required for CRUD + FK checks)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.memories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.memory_photos TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.special_dates TO authenticated;

-- Allow authenticated updates to invoke the updated_at trigger function
GRANT EXECUTE ON FUNCTION public.set_updated_at() TO authenticated;

-- ----------------------------------------------------------------------------
-- 2. Enable Row Level Security on all application tables
-- ----------------------------------------------------------------------------
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.special_dates ENABLE ROW LEVEL SECURITY;

-- Public signups MUST remain disabled in Supabase Authentication -> Settings,
-- with only your admin account created in Authentication -> Users.
-- That way only your authenticated admin account has `auth.role() = 'authenticated'`.
--
-- Optional extra belt-and-suspenders admin email check:
-- Replace `auth.role() = 'authenticated'` in the write policies below with:
--   auth.role() = 'authenticated'
--   AND lower(auth.jwt() ->> 'email') = 'your-admin-email@example.com'

-- ----------------------------------------------------------------------------
-- 3. RLS Policies for public.memories
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated couple can read memories" ON public.memories;
DROP POLICY IF EXISTS "Authenticated couple can insert memories" ON public.memories;
DROP POLICY IF EXISTS "Authenticated couple can update memories" ON public.memories;
DROP POLICY IF EXISTS "Authenticated couple can delete memories" ON public.memories;
DROP POLICY IF EXISTS "Public can read memories" ON public.memories;
DROP POLICY IF EXISTS "Admin can insert memories" ON public.memories;
DROP POLICY IF EXISTS "Admin can update memories" ON public.memories;
DROP POLICY IF EXISTS "Admin can delete memories" ON public.memories;

CREATE POLICY "Public can read memories"
  ON public.memories
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin can insert memories"
  ON public.memories
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin can update memories"
  ON public.memories
  FOR UPDATE
  TO authenticated
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin can delete memories"
  ON public.memories
  FOR DELETE
  TO authenticated
  USING (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- 4. RLS Policies for public.memory_photos
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated couple can read memory photos" ON public.memory_photos;
DROP POLICY IF EXISTS "Authenticated couple can insert memory photos" ON public.memory_photos;
DROP POLICY IF EXISTS "Authenticated couple can update memory photos" ON public.memory_photos;
DROP POLICY IF EXISTS "Authenticated couple can delete memory photos" ON public.memory_photos;
DROP POLICY IF EXISTS "Public can read memory photos" ON public.memory_photos;
DROP POLICY IF EXISTS "Admin can insert memory photos" ON public.memory_photos;
DROP POLICY IF EXISTS "Admin can update memory photos" ON public.memory_photos;
DROP POLICY IF EXISTS "Admin can delete memory photos" ON public.memory_photos;

CREATE POLICY "Public can read memory photos"
  ON public.memory_photos
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin can insert memory photos"
  ON public.memory_photos
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin can update memory photos"
  ON public.memory_photos
  FOR UPDATE
  TO authenticated
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin can delete memory photos"
  ON public.memory_photos
  FOR DELETE
  TO authenticated
  USING (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- 5. RLS Policies for public.special_dates
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated couple can read special dates" ON public.special_dates;
DROP POLICY IF EXISTS "Authenticated couple can insert special dates" ON public.special_dates;
DROP POLICY IF EXISTS "Authenticated couple can update special dates" ON public.special_dates;
DROP POLICY IF EXISTS "Authenticated couple can delete special dates" ON public.special_dates;
DROP POLICY IF EXISTS "Public can read special dates" ON public.special_dates;
DROP POLICY IF EXISTS "Admin can insert special dates" ON public.special_dates;
DROP POLICY IF EXISTS "Admin can update special dates" ON public.special_dates;
DROP POLICY IF EXISTS "Admin can delete special dates" ON public.special_dates;

CREATE POLICY "Public can read special dates"
  ON public.special_dates
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admin can insert special dates"
  ON public.special_dates
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin can update special dates"
  ON public.special_dates
  FOR UPDATE
  TO authenticated
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admin can delete special dates"
  ON public.special_dates
  FOR DELETE
  TO authenticated
  USING (auth.role() = 'authenticated');

-- ----------------------------------------------------------------------------
-- 6. Storage Bucket: our-private-memories
-- public = true enables public read access to photos/ and music/ files,
-- while all uploads, updates, and deletions remain strictly admin-only via RLS.
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'our-private-memories',
  'our-private-memories',
  true,
  52428800, -- 50 MB max per file (supports high-res photos & lossless/MP3 music)
  ARRAY[
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/ogg',
    'audio/mp4',
    'audio/x-m4a',
    'audio/aac',
    'audio/flac'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ----------------------------------------------------------------------------
-- 7. Storage RLS Policies for bucket "our-private-memories"
--   - Public (anon + authenticated) can read files in photos/ and music/
--   - Only authenticated admin can INSERT, UPDATE, or DELETE files
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated couple can read private memories" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated couple can upload private memories" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated couple can update private memories" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated couple can delete private memories" ON storage.objects;
DROP POLICY IF EXISTS "Public can read photos and music" ON storage.objects;
DROP POLICY IF EXISTS "Admin can upload photos and music" ON storage.objects;
DROP POLICY IF EXISTS "Admin can update photos and music" ON storage.objects;
DROP POLICY IF EXISTS "Admin can delete photos and music" ON storage.objects;

CREATE POLICY "Public can read photos and music"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (
    bucket_id = 'our-private-memories'
    AND (storage.foldername(name))[1] IN ('photos', 'music')
  );

CREATE POLICY "Admin can upload photos and music"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'our-private-memories'
    AND (storage.foldername(name))[1] IN ('photos', 'music')
  );

CREATE POLICY "Admin can update photos and music"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'our-private-memories'
    AND (storage.foldername(name))[1] IN ('photos', 'music')
  )
  WITH CHECK (
    bucket_id = 'our-private-memories'
    AND (storage.foldername(name))[1] IN ('photos', 'music')
  );

CREATE POLICY "Admin can delete photos and music"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'our-private-memories'
    AND (storage.foldername(name))[1] IN ('photos', 'music')
  );
