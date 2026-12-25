-- The database behind the contact form and the admin page.
-- Run it once, in the SQL Editor of a NEW and empty Supabase project in the company's own account.
-- Before running it, create your user in Authentication > Users. That user becomes the administrator.
-- Do not run it in the 2025 project.

do $$
begin
  if (select count(*) from auth.users) <> 1 then
    raise exception 'Create exactly one user in Authentication > Users first. That user becomes the administrator.';
  end if;
end $$;

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Nothing in this schema can be reached from the internet.
create schema private;

create table private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table private.admins enable row level security;
insert into private.admins select id from auth.users;

grant usage on schema private to authenticated;
grant select on private.admins to authenticated;
create policy "people see only their own row" on private.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- Enquiries: a visitor can leave one and read none. Only the administrator reads, marks and deletes them.
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  received timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 1 and 100),
  email text not null check (char_length(email) <= 200 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  phone text not null default '' check (char_length(phone) <= 30),
  message text not null default '' check (char_length(message) <= 2000),
  lang text not null check (lang in ('pt', 'en')),
  answered boolean not null default false
);
create index on public.enquiries (received);
alter table public.enquiries enable row level security;

revoke all on public.enquiries from anon, authenticated;
grant insert (name, email, phone, message, lang) on public.enquiries to anon;
grant select, delete, update (answered) on public.enquiries to authenticated;

create policy "visitors can leave an enquiry" on public.enquiries
  for insert to anon with check (true);
create policy "the administrator reads enquiries" on public.enquiries
  for select to authenticated using ((select auth.uid()) in (select user_id from private.admins));
create policy "the administrator marks enquiries" on public.enquiries
  for update to authenticated
  using ((select auth.uid()) in (select user_id from private.admins))
  with check ((select auth.uid()) in (select user_id from private.admins));
create policy "the administrator deletes enquiries" on public.enquiries
  for delete to authenticated using ((select auth.uid()) in (select user_id from private.admins));

-- A program that floods the form is stopped at 30 enquiries an hour. The visitor is then pointed to WhatsApp.
create function private.limit_enquiries() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.enquiries where received > now() - interval '1 hour') >= 30 then
    raise sqlstate 'PT429' using message = 'Too many enquiries';
  end if;
  return new;
end $$;
revoke execute on function private.limit_enquiries() from public;
create trigger limit_enquiries before insert on public.enquiries
  for each row execute function private.limit_enquiries();

-- The privacy page promises 12 months.
select cron.schedule('delete-old-enquiries', '15 3 * * *',
  $$delete from public.enquiries where received < now() - interval '12 months'$$);

-- Texts changed in the admin page, such as {"opening.title": "..."}. They are public, because the site shows them.
create table public.site_texts (
  lang text primary key check (lang in ('pt', 'en')),
  changes jsonb not null check (jsonb_typeof(changes) = 'object' and octet_length(changes::text) < 100000),
  saved timestamptz not null default now()
);
alter table public.site_texts enable row level security;

revoke all on public.site_texts from anon, authenticated;
grant select on public.site_texts to anon, authenticated;
grant insert, update on public.site_texts to authenticated;

create policy "everyone reads the texts" on public.site_texts
  for select to anon, authenticated using (true);
create policy "the administrator adds texts" on public.site_texts
  for insert to authenticated with check ((select auth.uid()) in (select user_id from private.admins));
create policy "the administrator changes texts" on public.site_texts
  for update to authenticated
  using ((select auth.uid()) in (select user_id from private.admins))
  with check ((select auth.uid()) in (select user_id from private.admins));

-- After a change of texts the host builds the site again. The address of its deploy hook works like a password:
--   insert into private.deploy_hook (url) values ('https://...');
create table private.deploy_hook (
  only_one boolean primary key default true check (only_one),
  url text not null check (url like 'https://%')
);
alter table private.deploy_hook enable row level security;

create function private.publish_texts() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  perform net.http_post(url := hook.url) from private.deploy_hook as hook;
  return null;
end $$;
revoke execute on function private.publish_texts() from public;
create trigger publish_texts after insert or update on public.site_texts
  for each statement execute function private.publish_texts();
