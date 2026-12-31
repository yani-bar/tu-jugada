-- Propuesta para una instalación nueva. Revisar antes de ejecutar.
begin;
create table public.notebooks (
 user_id uuid primary key references auth.users(id) on delete cascade,
 contents jsonb not null check (jsonb_typeof(contents) = 'object'),
 revision bigint not null default 1
);
alter table public.notebooks enable row level security;
revoke all on public.notebooks from anon, authenticated;
grant select, insert, update, delete on public.notebooks to authenticated;
create policy personal on public.notebooks for all to authenticated
 using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);

create table public.draws (
 game smallint not null check (game between 0 and 8),
 draw_id bigint not null check (draw_id>0),
 draw_date date not null,
 numbers smallint[] not null,
 extract_url text not null check (extract_url like 'https://%'),
 verified_at timestamptz not null,
 primary key(game,draw_id),
 unique(game,draw_date),
 check (cardinality(numbers) = case when game<3 then 6 when game in (3,8) then 15 else 20 end)
);
alter table public.draws enable row level security;
revoke all on public.draws from anon, authenticated;
grant select on public.draws to anon, authenticated;
create policy public_results on public.draws for select to anon, authenticated using (true);
commit;
