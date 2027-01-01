"use client";
import { useState } from "react";
import { games, quiniela, argentinaDay } from "../../lib/data";
import { sources } from "../../lib/sources";
import { sqlBatch } from "../../lib/import";
import { Select } from "../ui";

export default function Upload() {
  const [game, choose] = useState(0),
    [url, source] = useState(sources[0]),
    [date, when] = useState(""),
    [id, number] = useState(""),
    [nums, enter] = useState(""),
    [json, paste] = useState(""),
    [batch, review] = useState<ReturnType<typeof sqlBatch> | null>(null),
    [error, fail] = useState(""),
    [checked, confirm] = useState(false),
    [copied, notify] = useState(false);
  const rule = games[game];
  function reset() {
    review(null);
    fail("");
    confirm(false);
    notify(false);
  }
  function prepare() {
    reset();
    try {
      const tokens = nums.trim().split(/[\s,;]+/);
      if (
        !json.trim() &&
        tokens.some(
          (t) => !(quiniela(game) ? /^\d{1,4}$/ : /^\d{1,2}$/).test(t),
        )
      )
        throw Error("Revisá los números ingresados.");
      review(
        sqlBatch(
          json.trim()
            ? JSON.parse(json)
            : [
                {
                  game,
                  date,
                  id: Number(id),
                  numbers: tokens.map((t) => Number(t) % 100),
                  url,
                  verified: true,
                },
              ],
        ),
      );
    } catch (e) {
      fail(e instanceof SyntaxError ? "JSON inválido" : String(e));
    }
  }
  return (
    <div className="site">
      <main className="wrap py-6 max-w-3xl">
        <a href="/">← Tu Jugada</a>
        <h1>Preparar extractos</h1>
        <article>
          <p>
            Solo para administración. Esta pantalla no publica datos. Usá
            extractos oficiales con autorización de reutilización.
          </p>
          <form
            onChange={reset}
            onSubmit={(e) => {
              e.preventDefault();
              prepare();
            }}
          >
            <details>
              <summary>Importar varios sorteos en JSON</summary>
              <label>
                Pegá el lote normalizado. Si tiene contenido reemplaza el
                formulario individual.
                <textarea
                  value={json}
                  onChange={(e) => paste(e.target.value)}
                />
              </label>
            </details>
            {!json.trim() && (
              <>
                <Select
                  label="Juego y modalidad"
                  options={games.map((g) => g.name + " · " + g.mode)}
                  value={game}
                  onChange={(g) => {
                    choose(g);
                    source(sources[g]);
                    enter("");
                    number("");
                  }}
                />
                <a
                  className="inline-block"
                  href={sources[game]}
                  target="_blank"
                  rel="noreferrer"
                >
                  Abrir fuente oficial ↗
                </a>
                <div className="filters">
                  <label>
                    Fecha
                    <input
                      type="date"
                      required
                      value={date}
                      max={argentinaDay()}
                      onChange={(e) => when(e.target.value)}
                    />
                  </label>
                  <label>
                    N.º de sorteo
                    <input
                      required
                      inputMode="numeric"
                      pattern="[0-9]+"
                      value={id}
                      onChange={(e) => number(e.target.value)}
                    />
                  </label>
                </div>
                <label>
                  Enlace público del extracto
                  <input
                    type="url"
                    required
                    value={url}
                    onChange={(e) => source(e.target.value)}
                  />
                </label>
                <label>
                  {rule.size} números en orden, separados por espacios o comas
                  <textarea
                    required
                    value={nums}
                    onChange={(e) => enter(e.target.value)}
                  />
                </label>
                {quiniela(game) && (
                  <p>
                    Se conservan las dos últimas cifras de cada premio, incluso
                    si se repiten.
                  </p>
                )}
              </>
            )}
            <button className="primary">Revisar datos</button>
          </form>
          {error && <p role="alert">{error}</p>}
        </article>
        {batch && (
          <article>
            <h2>Revisá {batch.rows.length} sorteos</h2>
            {batch.rows.map((r) => (
              <section key={r.game + "-" + r.id}>
                <a href={r.url} target="_blank" rel="noreferrer">
                  {games[r.game].name} · {r.date} · N.º {r.id} ↗
                </a>
                <p className="text-xl font-bold">
                  {r.numbers.map((n) => String(n).padStart(2, "0")).join(" · ")}
                </p>
              </section>
            ))}
            <label>
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => confirm(e.target.checked)}
              />{" "}
              Cotejé los datos con los extractos y tengo permiso para
              publicarlos.
            </label>
            {checked && (
              <>
                <p>
                  En Supabase abrí SQL Editor → New query. Pegá el SQL y pulsá
                  Run. Al cargar el primer sorteo la demo se desactiva para
                  todos los juegos.
                </p>
                <button
                  className="primary"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(batch.sql);
                      notify(true);
                    } catch {
                      fail("Seleccioná y copiá el SQL manualmente.");
                    }
                  }}
                >
                  {copied ? "SQL copiado" : "Copiar SQL"}
                </button>
                <textarea
                  aria-label="SQL para Supabase"
                  readOnly
                  value={batch.sql}
                  onFocus={(e) => e.target.select()}
                />
                <a href="/api/estado">Comprobar cantidad de sorteos</a>
              </>
            )}
          </article>
        )}
      </main>
    </div>
  );
}
