-- Narmada Saving and Credit Co-operative — Supabase setup
--
-- Run this once in the Supabase SQL editor for the project in
-- NEXT_PUBLIC_SUPABASE_URL. It creates the private table and storage bucket
-- used by the vendor enlistment form, contact inbox and editable website content.
--
-- The website writes with the service-role key, so the table and bucket are
-- intentionally NOT readable or writable with the publishable/anon key.

create table if not exists public.vendor_submissions (
  reference       text primary key,
  submitted_at    timestamptz not null default now(),
  business_name   text not null,
  contact_person  text not null,
  phone           text not null,
  email           text not null,
  pan_vat         text not null,
  address         text not null,
  category        text not null,
  experience      text not null,
  files           jsonb not null default '[]'::jsonb,
  ip              text,
  user_agent      text
);

create index if not exists vendor_submissions_submitted_at_idx
  on public.vendor_submissions (submitted_at desc);

-- Row Level Security: no policies means anon/auth clients cannot read or write.
-- The service-role key bypasses RLS for the server-side admin pages.
alter table public.vendor_submissions enable row level security;

-- Contact messages are private and readable only through the authenticated
-- server-side admin API.
create table if not exists public.contact_messages (
  id              uuid primary key default gen_random_uuid(),
  submitted_at    timestamptz not null default now(),
  name            text not null,
  email           text not null,
  phone           text,
  subject         text,
  message         text not null,
  read_at         timestamptz
);

create index if not exists contact_messages_submitted_at_idx
  on public.contact_messages (submitted_at desc);

alter table public.contact_messages enable row level security;

-- One JSON document contains the editable public site content. The server
-- validates admin access before reading or writing it.
create table if not exists public.site_content (
  id          text primary key check (id = 'main'),
  content     jsonb not null,
  updated_at  timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- Private storage bucket for uploaded PDFs/JPGs.
insert into storage.buckets (id, name, public)
values ('vendor-documents', 'vendor-documents', false)
on conflict (id) do nothing;

-- Public images are served by their generated, non-sensitive URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- No storage policies are added: only the service role can read/write the
-- bucket. Admin downloads are streamed through an authenticated Next.js route.
