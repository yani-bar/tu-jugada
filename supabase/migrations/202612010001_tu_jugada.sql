-- Ejecutar una vez en Supabase SQL Editor. Compatible con la propuesta de v0.3.
begin;
create table public.games (
 code text primary key,
 name text not null unique
);
insert into public.games values ('quini','Quini 6'),('loto','Loto Plus'),('brinco','Brinco'),
 ('telekino','Telekino'),('rekino','Rekino'),('quiniela','Quiniela');

create table public.jurisdictions (code text primary key, name text not null unique);
insert into public.jurisdictions values ('AR','Argentina'),('BA','Provincia de Buenos Aires'),('CABA','Ciudad de Buenos Aires');
create table public.official_sources (
 id smallint primary key,
 url text not null unique check(url like 'https://%'),
 reuse_authorized boolean not null default false
);
insert into public.official_sources(id,url) values
 (0,'https://apps.loteriasantafe.gov.ar/Extractos/paginas/mostrarQuini6.xhtml'),
 (1,'https://loto.loteriadelaciudad.gob.ar/'),
 (2,'https://www.loteriasantafe.gov.ar/'),
 (3,'https://cas.gob.ar/juegos/sorteos/resultados?juego=telekino'),
 (4,'https://loteria.gba.gob.ar/resultados'),
 (6,'https://quiniela.loteriadelaciudad.gob.ar/');
create table public.modalities (
 id smallint primary key,
 game_code text not null references public.games,
 jurisdiction text not null references public.jurisdictions,
 name text not null,
 source_id smallint not null references public.official_sources,
 min_number smallint not null check(min_number>=0),
 max_number smallint not null check(max_number between min_number and 99),
 result_size smallint not null check(result_size between 1 and 100),
 unique(game_code,jurisdiction,name)
);
insert into public.modalities values
 (0,'quini','AR','Tradicional',0,0,45,6),
 (1,'loto','AR','Tradicional',1,0,45,6),
 (2,'brinco','AR','Tradicional',2,0,39,6),
 (3,'telekino','AR','Sorteo principal',3,1,25,15),
 (4,'quiniela','BA','Matutina',4,0,99,20),
 (5,'quiniela','BA','Nocturna',4,0,99,20),
 (6,'quiniela','CABA','Matutina',6,0,99,20),
 (7,'quiniela','CABA','Nocturna',6,0,99,20),
 (8,'rekino','AR','Segundo sorteo',3,1,25,15);
create index modalities_source on public.modalities(source_id);

create table public.import_runs (
 id bigint generated always as identity primary key,
 modality smallint not null references public.modalities,
 started_at timestamptz not null default now(),
 ended_at timestamptz check(ended_at>=started_at),
 status text not null check(status in ('running','failed','completed','partial')),
 affected integer not null default 0 check(affected>=0),
 detail text
);
create index import_runs_recent on public.import_runs(modality,started_at desc);
alter table public.import_runs enable row level security;
revoke all on public.import_runs from public, anon, authenticated;
grant select,insert,update,delete on public.import_runs to service_role;

-- game conserva el identificador numérico de modalidad de los archivos JSON.
create table if not exists public.draws (
 game smallint not null,
 draw_id bigint not null check(draw_id>0),
 draw_date date not null,
 numbers smallint[] not null,
 extract_url text not null check(extract_url like 'https://%'),
 verified_at timestamptz not null,
 primary key(game,draw_id), unique(game,draw_date)
);
alter table public.draws add constraint draws_modality foreign key(game) references public.modalities,
 add column import_id bigint references public.import_runs,
 add constraint draws_shape check(array_ndims(numbers)=1 and array_lower(numbers,1)=1
 and cardinality(numbers)>0 and array_position(numbers,null) is null);
create index draws_import on public.draws(import_id);
create index draws_recent on public.draws(draw_date desc,game);
create function public.validate_tj_draw() returns trigger language plpgsql
 set search_path='' as $$
declare m public.modalities%rowtype;
begin
 select * into strict m from public.modalities where id=new.game;
 if cardinality(new.numbers)<>m.result_size or
    not (m.min_number<=all(new.numbers) and m.max_number>=all(new.numbers)) or
    (m.game_code<>'quiniela' and (select count(distinct n) from unnest(new.numbers) n)<>m.result_size)
 then raise exception 'Resultado incompatible con la modalidad'; end if;
 return new;
end $$;
revoke execute on function public.validate_tj_draw() from public,anon,authenticated;
create trigger check_draw before insert or update on public.draws
 for each row execute function public.validate_tj_draw();

create view public.number_history with (security_invoker=true) as
 select d.game,d.draw_id,d.draw_date,r.number,r.position
 from public.draws d cross join lateral unnest(d.numbers) with ordinality r(number,position);
revoke all on public.number_history from public,anon,authenticated;
grant select on public.number_history to anon,authenticated,service_role;

create table public.number_stats (
 modality smallint references public.modalities,
 number smallint check(number between 0 and 99),
 since date, until_date date check(until_date>=since),
 positions smallint check(positions>0),
 draws integer not null check(draws>0),
 frequency integer not null check(frequency between 0 and draws),
 delay integer not null check(delay between 0 and draws),
 record_delay integer not null check(record_delay between delay and draws),
 last_seen date check(last_seen between since and until_date),
 primary key(modality,number,since,until_date,positions)
);
create table public.meanings (
 number smallint primary key check(number between 0 and 99),
 meaning text not null check(length(trim(meaning))>0)
);
insert into public.meanings values
 (0,'Huevos'),
 (1,'Agua'),
 (2,'Niño'),
 (3,'San Cono'),
 (4,'Cama'),
 (5,'Gato'),
 (6,'Perro'),
 (7,'Revólver'),
 (8,'Incendio'),
 (9,'Arroyo'),
 (10,'La leche'),
 (11,'Minero'),
 (12,'Soldado'),
 (13,'La yeta'),
 (14,'Borracho'),
 (15,'Niña bonita'),
 (16,'Anillo'),
 (17,'Desgracia'),
 (18,'Sangre'),
 (19,'Pescado'),
 (20,'La fiesta'),
 (21,'La mujer'),
 (22,'El loco'),
 (23,'Cocinero'),
 (24,'Caballo'),
 (25,'Gallina'),
 (26,'La misa'),
 (27,'El peine'),
 (28,'El cerro'),
 (29,'San Pedro'),
 (30,'Santa Rosa'),
 (31,'La luz'),
 (32,'Dinero'),
 (33,'Cristo'),
 (34,'La cabeza'),
 (35,'Pajarito'),
 (36,'Manteca'),
 (37,'Dentista'),
 (38,'Piedras'),
 (39,'Lluvia'),
 (40,'El cura'),
 (41,'Cuchillo'),
 (42,'Zapatillas'),
 (43,'Balcón'),
 (44,'La cárcel'),
 (45,'Vino'),
 (46,'Tomates'),
 (47,'El muerto'),
 (48,'Muerto que habla'),
 (49,'Carne'),
 (50,'El pan'),
 (51,'Serrucho'),
 (52,'Madre e hijo'),
 (53,'El barco'),
 (54,'La vaca'),
 (55,'Los gallegos'),
 (56,'La caída'),
 (57,'Jorobado'),
 (58,'Ahogado'),
 (59,'Las plantas'),
 (60,'La Virgen'),
 (61,'Escopeta'),
 (62,'Inundación'),
 (63,'Casamiento'),
 (64,'Llanto'),
 (65,'Cazador'),
 (66,'Lombriz'),
 (67,'Mordida'),
 (68,'Sobrinos'),
 (69,'Vicios'),
 (70,'Muerto en sueños'),
 (71,'Excremento'),
 (72,'Sorpresa'),
 (73,'Hospital'),
 (74,'Gente negra'),
 (75,'Los besos'),
 (76,'Las llamas'),
 (77,'Piernas'),
 (78,'La ramera'),
 (79,'Ladrón'),
 (80,'La bocha'),
 (81,'Las flores'),
 (82,'La pelea'),
 (83,'Mal tiempo'),
 (84,'La iglesia'),
 (85,'Linterna'),
 (86,'Humo'),
 (87,'Piojos'),
 (88,'El papa'),
 (89,'La rata'),
 (90,'El miedo'),
 (91,'Excusado'),
 (92,'El médico'),
 (93,'Enamorado'),
 (94,'Cementerio'),
 (95,'Los anteojos'),
 (96,'El marido'),
 (97,'La mesa'),
 (98,'Lavandera'),
 (99,'Hermanos');
create table public.daily_picks (
 modality smallint references public.modalities,
 day date,
 numbers smallint[] not null check(cardinality(numbers)>0),
 primary key(modality,day)
);
create table public.profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '',
 created_at timestamptz not null default now()
);
create table public.favorites (
 user_id uuid references auth.users(id) on delete cascade,
 number smallint check(number between 0 and 99),
 primary key(user_id,number)
);
create table if not exists public.notebooks (
 user_id uuid primary key references auth.users(id) on delete cascade,
 contents jsonb not null check(jsonb_typeof(contents)='object'),
 revision bigint not null default 1
);
create table public.saved_combinations (
 user_id uuid references auth.users(id) on delete cascade,
 modality smallint references public.modalities,
 numbers smallint[] check(cardinality(numbers) between 1 and 20),
 primary key(user_id,modality,numbers)
);
create table public.virtual_tickets (
 user_id uuid references auth.users(id) on delete cascade,
 modality smallint references public.modalities,
 numbers smallint[] check(cardinality(numbers) between 1 and 20),
 positions smallint check(positions between 1 and 20),
 primary key(user_id,modality,numbers,positions)
);
create table public.preferences (
 user_id uuid primary key references auth.users(id) on delete cascade,
 dark boolean not null default false,
 font_scale smallint not null default 100 check(font_scale in (100,115,130)),
 alerts_enabled boolean not null default false
);
create table public.alerts (
 user_id uuid references auth.users(id) on delete cascade,
 modality smallint references public.modalities,
 number smallint check(number between 0 and 99),
 kind text check(kind in ('record','appearance')),
 primary key(user_id,modality,number,kind)
);
-- Las dos políticas de la propuesta anterior se sustituyen en la misma transacción.
drop policy if exists public_results on public.draws;
drop policy if exists personal on public.notebooks;
do $$
declare t text;
begin
 foreach t in array array['games','jurisdictions','modalities','official_sources','draws','number_stats','meanings','daily_picks'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public,anon,authenticated',t);
  execute format('grant select on public.%I to anon,authenticated',t);
  execute format('grant select,insert,update,delete on public.%I to service_role',t);
  execute format('create policy read_only on public.%I for select to anon,authenticated using (true)',t);
 end loop;
 foreach t in array array['profiles','favorites','notebooks','saved_combinations','virtual_tickets','alerts','preferences'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public,anon,authenticated',t);
  execute format('grant select,insert,update,delete on public.%I to authenticated',t);
  execute format('create policy own_rows on public.%I for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id)',t);
 end loop;
end $$;
notify pgrst,'reload schema';
commit;
