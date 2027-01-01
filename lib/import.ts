import { quiniela, games, argentinaDay } from "./data.ts";
import { approvedURL } from "./sources.ts";
export function merge(
  history: Record<number, import("./data.ts").Draw[]>,
  items: unknown,
) {
  if (!Array.isArray(items) || !items.length) throw Error("Sin resultados");
  const next = structuredClone(history);
  for (const { game, date, id, numbers, url, verified } of items) {
    const rule = games[game];
    if (
      !Number.isInteger(game) ||
      !rule ||
      verified !== true ||
      !Number.isSafeInteger(id) ||
      id <= 0 ||
      typeof date !== "string" ||
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      date > argentinaDay()
    )
      throw Error("Identificación, fecha o verificación inválida");
    if (typeof url !== "string" || url.length > 2048 || /[\s\\]/.test(url))
      throw Error("URL inválida");
    approvedURL(game, url);
    if (
      !Array.isArray(numbers) ||
      numbers.length !== rule.size ||
      numbers.some(
        (n) => !Number.isInteger(n) || n < rule.min || n > rule.max,
      ) ||
      (!quiniela(game) && new Set(numbers).size !== rule.size)
    )
      throw Error("Resultado incompleto o inválido");
    const rows = (next[game] ??= []);
    const old = rows.find((r) => r.id === id || r.date === date);
    if (old) {
      if (
        old.date !== date ||
        old.id !== id ||
        String(old.numbers) !== String(numbers)
      )
        throw Error("Conflicto con el histórico");
      continue;
    }
    rows.push({ date, id, numbers, url, updated: new Date().toISOString() });
    rows.sort((a, b) => b.date.localeCompare(a.date));
  }
  return next;
}

// El lote se transporta como datos hexadecimales, sin interpolar SQL del formulario.
export function sqlBatch(items: unknown) {
  const history = merge({}, items);
  const rows = Object.entries(history).flatMap(([g, list]) =>
    list.map(({ id, date, numbers, url }) => ({
      game: +g,
      id,
      date,
      numbers,
      url,
    })),
  );
  const hex = Array.from(new TextEncoder().encode(JSON.stringify(rows)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
  const sql = `begin;
lock table public.draws in share row exclusive mode;
create temporary table tj_batch on commit drop as
select * from jsonb_to_recordset(convert_from(decode('${hex}','hex'),'UTF8')::jsonb)
as x(game smallint,id bigint,date date,numbers smallint[],url text);

do $batch$
declare
 g smallint;
 run bigint;
 added integer;
begin
 if exists(select 1 from tj_batch b join public.draws d
 on d.game=b.game and (d.draw_id=b.id or d.draw_date=b.date)
 where (d.draw_id,d.draw_date,d.numbers) is distinct from (b.id,b.date,b.numbers))
 then raise exception 'Conflicto con un sorteo existente. Se cancela el lote completo.'; end if;
 for g in select distinct game from tj_batch loop
 insert into public.import_runs(modality,status) values(g,'running') returning id into run;
 insert into public.draws(game,draw_id,draw_date,numbers,extract_url,verified_at,import_id)
 select game,id,date,numbers,url,now(),run from tj_batch where game=g
 on conflict(game,draw_id) do nothing;
 get diagnostics added=row_count;
 update public.import_runs set status='completed',ended_at=clock_timestamp(),affected=added where id=run;
 end loop;
end $batch$;
commit;
select game,count(*) as sorteos,max(draw_date) as ultimo from public.draws group by game order by game;`;
  return { rows, sql };
}
