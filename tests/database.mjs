import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import test from "node:test";
import assert from "node:assert/strict";
import { words } from "../lib/words.ts";
import { games } from "../lib/data.ts";

test("migración, permisos públicos y aislamiento entre cuentas", async (t) => {
  const pg = await PGlite.create();
  t.after(() => pg.close());
  const query = async (sql) => (await pg.query(sql)).rows;
  const a = "00000000-0000-4000-8000-000000000001",
    b = "00000000-0000-4000-8000-000000000002";
  await pg.exec(`create role anon; create role authenticated; create role service_role bypassrls;
 create schema auth; create table auth.users(id uuid primary key);
 insert into auth.users values ('${a}'),('${b}');
 create function auth.uid() returns uuid language sql stable as $$select current_setting('request.jwt.claim.sub',true)::uuid$$;
 grant usage on schema auth to authenticated;`);
  await pg.exec(
    await readFile("supabase/migrations/202612010001_tu_jugada.sql", "utf8"),
  );
  const insert =
    "insert into draws(game,draw_id,draw_date,numbers,extract_url,verified_at) values (0,1,'2025-01-01','{0,2,3,4,5,6}','https://example.org',now())";
  await pg.exec("set role service_role");
  await assert.rejects(query(insert.replace("0,2,3", "2,2,3")), /incompatible/);
  await query(insert);
  await assert.rejects(query(insert), /duplicate key/);
  await pg.exec("reset role;set role anon");
  assert.equal((await query("select * from number_history")).length, 6);
  assert.deepEqual(
    (await query("select meaning from meanings order by number")).map(
      (r) => r.meaning,
    ),
    words,
  );
  assert.deepEqual(
    (
      await query(
        "select min_number,max_number,result_size from modalities order by id",
      )
    ).map(Object.values),
    games.map((g) => [g.min, g.max, g.size]),
  );
  await assert.rejects(query("select * from import_runs"), /permission denied/);
  await assert.rejects(query("select * from notebooks"), /permission denied/);
  await assert.rejects(query("delete from draws"), /permission denied/);
  await pg.exec(
    `reset role;set role authenticated;set request.jwt.claim.sub='${a}'`,
  );
  await assert.rejects(query(insert), /permission denied/);
  await query(`insert into notebooks values ('${a}','{}',1)`);
  await assert.rejects(
    query(`insert into favorites values ('${b}',2)`),
    /row-level security/,
  );
  await pg.exec(`set request.jwt.claim.sub='${b}'`);
  assert.deepEqual(await query("select * from notebooks"), []);
  assert.deepEqual(
    await query("update notebooks set revision=2 returning *"),
    [],
  );
  await pg.exec(`set request.jwt.claim.sub='${a}'`);
  assert.equal((await query("select revision from notebooks"))[0].revision, 1);
});
