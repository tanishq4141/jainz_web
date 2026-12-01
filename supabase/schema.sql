-- Run this once in your Supabase project's SQL Editor:
-- https://supabase.com/dashboard/project/_/sql

CREATE TABLE IF NOT EXISTS public.access_requests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  studio TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  format TEXT NOT NULL,
  logline TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'modal',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security so public anon clients cannot read/write directly;
-- the Next.js server route uses SUPABASE_SERVICE_ROLE_KEY which bypasses RLS.
ALTER TABLE public.access_requests ENABLE ROW LEVEL SECURITY;
