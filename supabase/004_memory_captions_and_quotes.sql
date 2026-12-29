-- ============================================================================
-- OUR LITTLE UNIVERSE — 004_memory_captions_and_quotes.sql
-- Safe migration for existing databases: preserves all existing memories & photos.
-- Adds optional caption and saved romantic_quote columns to public.memories.
-- ============================================================================

ALTER TABLE public.memories
  ADD COLUMN IF NOT EXISTS caption TEXT NOT NULL DEFAULT '';

ALTER TABLE public.memories
  ADD COLUMN IF NOT EXISTS romantic_quote TEXT NOT NULL DEFAULT '';

COMMENT ON COLUMN public.memories.caption IS 'Optional short caption written by the author for a memory.';
COMMENT ON COLUMN public.memories.romantic_quote IS 'Saved romantic quote generated on save (editable in Memory Studio).';
