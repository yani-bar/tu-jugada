begin;
create table public.jackpots (
 game smallint references public.modalities(id),
 draw_date date,
 amount_ars bigint not null check(amount_ars between 1 and 9007199254740991),
 scope text not null check(scope in ('total','tradicional')),
 extract_url text not null check(extract_url like 'https://%'),
 checked_at timestamptz not null default now(),
 primary key(game,draw_date,scope)
);
alter table public.jackpots enable row level security;
revoke all on public.jackpots from public,anon,authenticated;
grant select on public.jackpots to anon,authenticated;
grant select,insert,update on public.jackpots to service_role;
create policy read_jackpots on public.jackpots for select to anon,authenticated using (true);

create function public.import_quini(batch jsonb, prize jsonb default null)
returns int language plpgsql security invoker set search_path='' as $$
declare
 origin text;
 d record;
 added int:=0;
 affected_rows int;
 run bigint;
 latest date;
 today date:=(now() at time zone 'America/Argentina/Buenos_Aires')::date;
begin
 select url into strict origin from public.official_sources where id=0 and reuse_authorized;
 if jsonb_typeof(batch) is distinct from 'array' or jsonb_array_length(batch) not between 1 and 5000
 then raise exception 'Lote inválido'; end if;
 perform pg_advisory_xact_lock(203155,0);
 insert into public.import_runs(modality,status) values (0,'running') returning id into run;
 for d in select * from jsonb_to_recordset(batch) as b(id bigint,date date,numbers smallint[],url text) loop
  if d.date>today or d.url !~ '^https://apps[.]loteriasantafe[.]gov[.]ar/' or d.id>9007199254740991
  then raise exception 'Extracto inválido'; end if;
  insert into public.draws(game,draw_id,draw_date,numbers,extract_url,verified_at,import_id)
  values (0,d.id,d.date,d.numbers,d.url,now(),run) on conflict do nothing;
  get diagnostics affected_rows=row_count;
  if affected_rows=0 and not exists(select 1 from public.draws where game=0 and draw_id=d.id and draw_date=d.date and numbers=d.numbers)
  then raise exception 'Conflicto con un sorteo existente'; end if;
  added:=added+affected_rows;
 end loop;
 select max(draw_date) into latest from public.draws where game=0;
 if prize is not null then
  if (prize->>'date')::date<=latest or (prize->>'date')::date<today or prize->>'url' !~ '^https://apps[.]loteriasantafe[.]gov[.]ar/'
  then raise exception 'Fecha o fuente del pozo inválida'; end if;
  insert into public.jackpots(game,draw_date,amount_ars,scope,extract_url)
  values(0,(prize->>'date')::date,(prize->>'amount')::bigint,prize->>'scope',prize->>'url')
  on conflict(game,draw_date,scope) do update set amount_ars=excluded.amount_ars,extract_url=excluded.extract_url,checked_at=now();
 end if;
 update public.import_runs set affected=added,status='completed',ended_at=clock_timestamp() where id=run;
 return added;
end $$;
revoke all on function public.import_quini(jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.import_quini(jsonb,jsonb) to service_role;
grant usage on sequence public.import_runs_id_seq to service_role;
notify pgrst,'reload schema';
commit;
