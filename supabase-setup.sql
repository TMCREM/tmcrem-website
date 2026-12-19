-- TMCREM: one-time setup for the church's Supabase project.
-- Paste all of this into Supabase > SQL Editor > New query, then press Run. Safe to run again.
-- Creates two private tables and one private file folder. Nobody can read them from the
-- internet; only the TMCREM website and admin site can, using the secret key kept in Vercel.

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  phone text not null,
  email text not null,
  unit text not null,
  experience text,
  reason text not null,
  status text not null default 'new' check (status in ('new', 'reviewing', 'approved', 'rejected')),
  admin_note text,
  reviewed_at timestamptz
);

create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  email text not null,
  amount numeric(14,2) not null check (amount > 0),
  paid_on date not null,
  purpose text not null,
  file_path text not null,
  file_name text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_note text,
  reviewed_at timestamptz
);

-- Lock both tables: with row level security on and no policies, the public keys can do nothing.
alter table public.applications enable row level security;
alter table public.receipts enable row level security;
revoke all on public.applications, public.receipts from anon, authenticated;
grant all on public.applications, public.receipts to service_role;

-- Private folder for receipt files (max 5 MB, photos and PDFs only).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

select 'TMCREM setup done' as result;
