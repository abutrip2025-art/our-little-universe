-- ============================================================================
-- OUR LITTLE UNIVERSE — 001_schema.sql
-- Run this first in the SQL Editor of your NEW "our-little-universe" Supabase project.
-- ============================================================================

-- Enable pgcrypto / uuid generation if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. memories table
-- Stores each personal memory, anchored to the user-entered event date.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  caption TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  romantic_quote TEXT NOT NULL DEFAULT '',
  memory_date DATE NOT NULL,
  category TEXT NOT NULL DEFAULT 'Everyday Magic',
  location TEXT NOT NULL DEFAULT '',
  is_favourite BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.memories IS 'Private chronological couple memories ordered by memory_date.';
COMMENT ON COLUMN public.memories.memory_date IS 'Actual calendar date of the memory (never upload date or filename).';

-- ----------------------------------------------------------------------------
-- 2. memory_photos table
-- Stores references to photos in the private "our-private-memories" bucket.
-- Cascading delete removes photo records automatically when a memory is deleted.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.memory_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  memory_id UUID NOT NULL REFERENCES public.memories(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL CHECK (char_length(trim(storage_path)) > 0),
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.memory_photos IS 'Ordered private photo paths belonging to a memory.';

-- ----------------------------------------------------------------------------
-- 3. special_dates table
-- Stores relationship milestones and important anniversary dates.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.special_dates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (char_length(trim(title)) > 0),
  event_date DATE NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.special_dates IS 'Key relationship milestones such as First Met, 1st Anniversary, and 2nd Anniversary.';

-- ----------------------------------------------------------------------------
-- Indexes for fast chronological sorting & On-This-Day filtering
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_memories_date_asc
  ON public.memories (memory_date ASC, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_memories_favourite
  ON public.memories (is_favourite)
  WHERE is_favourite = true;

CREATE INDEX IF NOT EXISTS idx_memory_photos_memory_order
  ON public.memory_photos (memory_id, display_order ASC);

CREATE INDEX IF NOT EXISTS idx_special_dates_event_date
  ON public.special_dates (event_date ASC);

-- ----------------------------------------------------------------------------
-- Automatic updated_at timestamp trigger
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_memories_updated_at ON public.memories;
CREATE TRIGGER trg_memories_updated_at
  BEFORE UPDATE ON public.memories
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
