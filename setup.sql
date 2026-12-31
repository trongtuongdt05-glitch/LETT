create table if not exists public.nep (
 id text primary key, v integer not null default 0, data jsonb not null
);
alter table public.nep enable row level security;
revoke all on public.nep from public, anon, authenticated;
grant select,insert,update,delete on public.nep to service_role;
insert into public.nep(id,data) values ('main','{"users":[],"houses":[]}'::jsonb) on conflict do nothing;
