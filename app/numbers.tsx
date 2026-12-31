import { useState, useRef, useEffect } from "react";
import { range, summary, mirror, pad } from "../lib/engine";
import {
  words as fallback,
  groups,
  norm,
  related,
  discover,
} from "../lib/words";
import { Balls, Select, Meter } from "./ui";
import { coverage, type Model } from "./model";
import { quiniela, games } from "../lib/data";
export function Dictionary({ show, archive }: Model) {
  const words = archive.meanings ?? fallback;
  const [query, search] = useState(""),
    [category, filter] = useState(0);
  const labels = ["Todos", ...Object.keys(groups), "Otros"];
  const term = norm(query.trim()).replace(
    /^(sone con |sueno con |un |una |el |la )+/,
    "",
  );
  const items = range().filter(
    (n) =>
      (!category ||
        (groups[labels[category]]?.includes(n) ??
          !Object.values(groups).flat().includes(n))) &&
      (!term ||
        (/^\d+$/.test(term)
          ? n === +term
          : norm(words[n] + " " + (related[n] || "")).includes(term))),
  );
  return (
    <article>
      <p>
        Los significados varían por región. Algunos términos históricos pueden
        resultar ofensivos.
      </p>
      <div className="filters">
        <label>
          Palabra o número
          <input
            type="search"
            placeholder="Ej. cachorro, boda, 07"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <Select
          label="Categoría"
          options={labels}
          value={category}
          onChange={filter}
        />
      </div>
      <div className="tiles">
        {items.map((n) => (
          <button key={n} onClick={() => show(n)}>
            <b>{pad(n)}</b>
            {words[n]}
          </button>
        ))}
      </div>
      {!items.length && "Sin coincidencias"}
    </article>
  );
}
export function Discover() {
  const [value, set] = useState(""),
    [date, calendar] = useState("");
  return (
    <article>
      <h2>Una asociación para recordar</h2>
      <p>
        Sumamos las letras (A = 1, Z = 26, sin tildes, Ñ = N) y cada dígito de
        la fecha o número. Usamos las últimas dos cifras. Es un juego recreativo
        sin valor predictivo.
      </p>
      <div className="filters">
        <label>
          Nombre, palabra, número o acontecimiento
          <input value={value} onChange={(e) => set(e.target.value)} />
        </label>
        <label>
          Cumpleaños o fecha especial
          <input
            type="date"
            value={date}
            onChange={(e) => calendar(e.target.value)}
          />
        </label>
      </div>
      {(value.trim() || date) && <Balls numbers={[discover(value + date)]} />}
    </article>
  );
}
export function Profile(m: Model) {
  const words = m.archive.meanings ?? fallback;
  const ref = useRef<HTMLDialogElement>(null);
  const n = m.focus!,
    g = n >= m.rule.min && n <= m.rule.max ? m.game : 4;
  const rows = m.limited(g),
    s = summary(rows, n);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
  }, [n]);
  const add = m.game === g ? m.ticket : [];
  const canAdd = add.length < games[g].size || add.includes(n);
  return (
    <dialog
      aria-label="Ficha de número"
      ref={ref}
      onCancel={() => m.show(null)}
    >
      <div className="row">
        <button onClick={() => m.show((n + 99) % 100)}>← Anterior</button>
        <button onClick={() => m.show((n + 1) % 100)}>Siguiente →</button>
        <button onClick={() => m.show(null)}>Cerrar ✕</button>
      </div>
      <svg width="100%" height="125" viewBox="0 0 300 125" aria-hidden>
        <g transform="translate(150 62)">
          {range(0, 9).map((i) => (
            <ellipse
              key={i}
              rx={25 + (n % 10)}
              ry="14"
              cx="28"
              transform={`rotate(${36 * i + n})`}
              fill={`hsl(${80 + n * 2} 66% 64%)`}
              stroke="#125344"
            />
          ))}
          <circle r="37" fill="#06483f" />
          <text y="12" fontSize="36" fill="white" textAnchor="middle">
            {pad(n)}
          </text>
        </g>
      </svg>
      <h2>
        {pad(n)} · {words[n]}
      </h2>
      <p>Tradición popular argentina · las versiones pueden variar.</p>
      {related[n] && <p>Asociaciones recreativas · {related[n]}</p>}
      <div className="actions">
        <button
          aria-pressed={m.book.fav.includes(n)}
          onClick={() => m.favorite(n)}
        >
          {m.book.fav.includes(n) ? "♥ Favorito" : "♡ Guardar favorito"}
        </button>
        <button
          disabled={!canAdd}
          onClick={() =>
            m.simulate({ game: g, numbers: [...new Set([...add, n])] })
          }
        >
          {canAdd ? "Ir al simulador" : "Boleta completa"}
        </button>
        <button onClick={() => m.show(mirror(n))}>
          Espejo {pad(mirror(n))}
        </button>
      </div>
      <p>
        {games[g].name} · {m.real ? "Histórico importado" : "Demostración"} ·{" "}
        {coverage(rows)}{" "}
        {quiniela(g)
          ? " · primeras " + (quiniela(m.game) ? m.positions : 20)
          : ""}
      </p>
      {!!rows.length && (
        <>
          <p>
            Presente en {s.count} sorteos (
            {Math.round((s.count * 100) / rows.length)} %). Última aparición ·{" "}
            {s.last || "sin registro"}
          </p>
          <p>
            Atraso actual · {s.delay} sorteos. Récord observado · {s.record}.
            Intervalo medio ·{" "}
            {s.interval?.toFixed(1) ?? "sin suficientes datos"}.
          </p>
          <p>
            Frecuencia en todo el archivo · {summary(m.history(g), n).count} de{" "}
            {m.history(g).length} sorteos (todas las posiciones).
          </p>
          <p>Los atrasos no anticipan apariciones.</p>
          <details>
            <summary>Historial de apariciones ({s.count})</summary>
            {s.seen.map((i) => (
              <p key={i}>
                {rows[i].date} · N.º {rows[i].id}
              </p>
            ))}
          </details>
        </>
      )}
    </dialog>
  );
}
export function Radar(m: Model) {
  const [mode, set] = useState(0),
    [n, pick] = useState(m.rule.min);
  const labels = [
    "Frecuencia",
    "Atraso actual",
    "Última aparición",
    "Récord de atraso",
    "Favoritos",
  ];
  const nums = range(m.rule.min, m.rule.max);
  const cells = nums.map((i) => {
    const s = summary(m.rows, i);
    return {
      i,
      s,
      value: [
        s.count,
        s.delay,
        s.last ? m.rows.length - s.delay : 0,
        s.record,
        +m.book.fav.includes(i),
      ][mode],
    };
  });
  const max = Math.max(1, ...cells.map((c) => c.value));
  const s = summary(m.rows, n);
  return (
    <>
      <article>
        <h2>Mapa de números</h2>
        <p>
          Para explorar del 00 al 99 elegí una quiniela. Cada sorteo cuenta una
          vez. Los atrasos y frecuencias no predicen el futuro.
        </p>
        <Select label="Mostrar" options={labels} value={mode} onChange={set} />
        <p>
          De claro a intenso · 0 a {max}{" "}
          {mode === 2
            ? "(más reciente)"
            : mode === 4
              ? "(favorito)"
              : "sorteos"}
          . Tocá para abrir la ficha.
        </p>
        <div className="heat">
          {cells.map(({ i, s, value }) => (
            <button
              key={i}
              style={{
                background: `hsl(${84 + (value / max) * 68} 60% ${94 - (value / max) * 31}%)`,
              }}
              onClick={() => m.show(i)}
            >
              <strong>{pad(i)}</strong>
              <small>{mode === 2 ? s.last?.slice(5) || "—" : value}</small>
            </button>
          ))}
        </div>
        <label>
          <input
            type="checkbox"
            checked={m.book.alerts}
            onChange={(e) => m.patch({ alerts: e.target.checked })}
          />{" "}
          Mostrar atrasos que igualan el máximo observado
        </label>
        {m.book.alerts && (
          <Balls
            numbers={cells
              .filter((c) => c.s.delay && c.s.delay === c.s.record && c.s.count)
              .map((c) => c.i)}
          />
        )}
      </article>
      <article>
        <h2>Evolución</h2>
        <Select
          label="Número"
          value={n - m.rule.min}
          options={nums.map(pad)}
          onChange={(i) => pick(nums[i])}
        />
        <p>
          {s.count} apariciones · intervalo medio{" "}
          {s.interval?.toFixed(1) ?? "indeterminado"} · atraso {s.delay} ·
          récord {s.record} · última {s.last || "sin registro"}
        </p>
        <p>
          Presencia por sorteo, del más antiguo al más reciente. Elegí una barra
          para consultar la fecha.
        </p>
        <Timeline key={n + "-" + m.period} {...m} n={n} />
        {quiniela(m.game) && (
          <>
            <h3>Comparar jurisdicciones y horarios</h3>
            {games.slice(4, 8).map((game, i) => (
              <div key={i}>
                <p>
                  {game.name} · {coverage(m.limited(i + 4))}
                </p>
                <Meter
                  label={pad(n)}
                  value={summary(m.limited(i + 4), n).count}
                  max={m.limited(i + 4).length}
                />
              </div>
            ))}
          </>
        )}
      </article>
    </>
  );
}
function Timeline({ rows, n }: Model & { n: number }) {
  const [i, set] = useState(0);
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (line.current) line.current.scrollLeft = line.current.scrollWidth;
  }, []);
  return (
    <>
      <div className="timeline" ref={line}>
        {rows
          .map((d, j) => (
            <button
              key={j}
              aria-label={d.date}
              aria-pressed={i === j}
              onClick={() => set(j)}
              style={{ height: d.numbers.includes(n) ? 84 : 44 }}
            />
          ))
          .reverse()}
      </div>
      <p>
        {rows[i].date} · {rows[i].numbers.includes(n) ? "Presente" : "Ausente"}
      </p>
    </>
  );
}
