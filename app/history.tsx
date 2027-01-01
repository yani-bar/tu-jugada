import { useState } from "react";
import { quiniela, games } from "../lib/data";
import { coverage, type Model } from "./model";
import { hits, patterns } from "../lib/engine";
import { sources } from "../lib/sources";
import { Balls, Meter } from "./ui";
function Month({
  dates,
  value,
  select,
}: {
  dates: string[];
  value: string;
  select: (d: string) => void;
}) {
  const [ym, update] = useState(value.slice(0, 7));
  if (!ym) return null;
  const [year, month] = ym.split("-").map(Number);
  const days = new Date(year, month, 0).getDate();
  const start = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const months = [...new Set(dates.map((d) => d.slice(0, 7)))];
  return (
    <div>
      <label>
        Mes del sorteo
        <select value={ym} onChange={(e) => update(e.target.value)}>
          {months.map((d) => (
            <option key={d} value={d}>
              {new Date(d + "-01T12:00:00Z").toLocaleDateString("es-AR", {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              })}
            </option>
          ))}
        </select>
      </label>
      <div className="month">
        {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map((d) => (
          <b key={d}>{d}</b>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = ym + "-" + String(i + 1).padStart(2, "0");
          return (
            <button
              key={date}
              style={i === 0 ? { gridColumnStart: start + 1 } : {}}
              disabled={!dates.includes(date)}
              aria-pressed={date === value}
              aria-label={date}
              onClick={() => select(date)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
export function Calendar(m: Model) {
  const [a, setA] = useState(m.full[0]?.date || ""),
    [b, setB] = useState(m.full[1]?.date || "");
  const first = m.full.find((d) => d.date === a),
    second = m.full.find((d) => d.date === b);
  return (
    <article>
      <h2>Compará dos fechas</h2>
      <p>{coverage(m.full)} · tocá los días resaltados o ingresá una fecha.</p>
      <div className="filters">
        {[a, b].map((date, i) => (
          <div key={i}>
            <label>
              Fecha {i + 1}
              <input
                type="date"
                value={date}
                onChange={(e) => (i ? setB : setA)(e.target.value)}
              />
            </label>
            <select
              aria-label={"Fechas disponibles " + i}
              value={m.full.some((d) => d.date === date) ? date : ""}
              onChange={(e) => (i ? setB : setA)(e.target.value)}
            >
              <option value="">Elegir sorteo</option>
              {m.full.map((d) => (
                <option key={d.date}>{d.date}</option>
              ))}
            </select>
            <Month
              key={date.slice(0, 7)}
              dates={m.full.map((d) => d.date)}
              value={date || m.full[0]?.date || ""}
              select={i ? setB : setA}
            />
          </div>
        ))}
      </div>
      {[a, b].map((day, i) => {
        const row = m.full.find((d) => d.date === day);
        return (
          <section key={i}>
            <h3>{day}</h3>
            {m.book.notes
              .filter((n) => day && n.date.slice(5) === day.slice(5))
              .map((entry, j) => (
                <p key={j}>
                  {entry.title} · {entry.text}
                </p>
              ))}
            {row ? (
              <Balls numbers={row.numbers} />
            ) : (
              <p>Sin sorteo disponible para esa fecha.</p>
            )}
          </section>
        );
      })}
      {first && second && (
        <>
          <h3>
            En común ·{" "}
            {hits([...new Set(first.numbers)], second.numbers).length}
          </h3>
          <Balls numbers={hits([...new Set(first.numbers)], second.numbers)} />
        </>
      )}
    </article>
  );
}
export function Curiosities(m: Model) {
  const other = m.game >= 6 ? m.game - 2 : m.game + 2;
  const labels = [
    "Pares espejo",
    "Terminaciones repetidas",
    "Consecutivos",
    "Capicúas",
    "Repetición del sorteo anterior",
    "Coincidencia con " + games[other]?.name,
  ];
  return (
    <article>
      <h2>¿Qué tan raro es?</h2>
      <p>
        Sorteos con al menos un caso sobre el total comparable. Estos patrones
        describen el pasado.
      </p>
      {labels.slice(0, quiniela(m.game) ? 6 : 5).map((label, k) => {
        const events = m.rows.flatMap((d, i) => {
          const prev =
            k === 5
              ? m.limited(other).find((r) => r.date === d.date)
              : m.rows[i + 1];
          if (k >= 4 && !prev) return [];
          return [
            {
              d,
              ok:
                k < 4
                  ? patterns(d.numbers)[k]
                  : hits(d.numbers, prev.numbers).length > 0,
            },
          ];
        });
        const matches = events.filter((e) => e.ok);
        return (
          <details key={k}>
            <summary>
              {label} · {matches.length}/{events.length}
            </summary>
            {events.length ? (
              <Meter
                label="Porcentaje"
                value={Math.round((matches.length * 100) / events.length)}
                max={100}
              />
            ) : (
              <p>Sin datos comparables</p>
            )}
            {matches.map(({ d }) => (
              <section key={d.id}>
                {d.date}
                <Balls numbers={d.numbers} />
              </section>
            ))}
          </details>
        );
      })}
    </article>
  );
}
export function Sources(m: Model) {
  return (
    <article>
      <h2>Estado de las fuentes</h2>
      <a href="/carga">Administración · Preparar extractos →</a>
      <p>
        Supabase · {m.archive.connection} ·{" "}
        {Object.keys(m.archive.history).length
          ? m.archive.local
            ? "Archivo local"
            : "Sorteos de la base"
          : "Sin sorteos en la base"}
      </p>
      <p>
        Las consultas automáticas están desactivadas por defecto. La
        verificación de cada extracto corresponde al responsable de la
        importación.
      </p>
      <p>Última carga correcta · {m.archive.checked || "pendiente"}</p>
      <p>{m.archive.error}</p>
      {games.map((g, i) => {
        const manual = i === 0 && !m.archive.history[0]?.length;
        const rows = manual ? m.history(i) : m.archive.history[i] || [];
        return (
          <section key={i}>
            <h3>{g.name}</h3>
            <p>
              {manual
                ? "Extracto manual · Sin actualización automática"
                : rows.length
                  ? "Verificación declarada al importar"
                  : "Pendiente de verificación"}{" "}
              · {coverage(rows)}
            </p>
            {!manual && rows.length > 0 && (
              <p>
                Última actualización ·{" "}
                {rows
                  .map((r) => r.updated)
                  .sort()
                  .at(-1)}
              </p>
            )}
            {sources[i] ? (
              <a href={sources[i]} rel="noreferrer" target="_blank">
                Consultar sitio oficial ↗
              </a>
            ) : (
              "Fuente por definir"
            )}
          </section>
        );
      })}
    </article>
  );
}
