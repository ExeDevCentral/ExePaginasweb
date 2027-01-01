-- Add reservation time columns before the overlap guard is installed in migration 032.
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE public.reservations
  ADD COLUMN IF NOT EXISTS inicio_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS fin_at TIMESTAMPTZ;
