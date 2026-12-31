import { useState } from "react";
import { quiniela, carton, games, sample } from "../lib/data";
import { range, generate, pad, duel, hits } from "../lib/engine";
import { toggle, type Model, type Pick } from "./model";
import { Balls, Select, Meter } from "./ui";
function Grid({
  m,
  selected,
  set,
  max,
}: {
  m: Model;
  selected: number[];
  set: (a: number[]) => void;
  max: number;
}) {
  return (
    <div className="actions">
      {range(m.rule.min, m.rule.max).map((n) => (
        <button
          className="round"
          key={n}
          disabled={!selected.includes(n) && selected.length >= max}
          aria-pressed={selected.includes(n)}
          onClick={() => set(toggle(selected, n).sort((a, b) => a - b))}
        >
          {pad(n)}
          {m.book.fav.includes(n) ? "♥" : ""}
        </button>
      ))}
    </div>
  );
}
function Combo({ m, numbers }: { m: Model; numbers: number[] }) {
  const item = { game: m.game, numbers };
  const saved = m.book.saved.some(
    (s) =>
      s.game === m.game &&
      String([...s.numbers].sort()) === String([...numbers].sort()),
  );
  return (
    <section>
      <Balls numbers={numbers} />
      <div className="actions">
        <button
          disabled={saved}
          onClick={() => m.patch({ saved: [...m.book.saved, item] })}
        >
          {saved ? "Guardada" : "Guardar"}
        </button>
        <button onClick={() => m.simulate(item)}>Simular</button>
      </div>
    </section>
  );
}
export function Lab(m: Model) {
  const { min, max, size } = m.rule;
  const [k, length] = useState(quiniela(m.game) ? 1 : size),
    [inc, include] = useState<number[]>([]),
    [exc, exclude] = useState<number[]>([]),
    [mode, setMode] = useState(0);
  const [low, start] = useState(min),
    [high, end] = useState(max),
    [last, ending] = useState(""),
    [even, pairs] = useState(0),
    [amount, count] = useState(0),
    [batch, set] = useState<number[][] | null>(null);
  function run() {
    const pool = range(low, high).filter(
      (n) => !exc.includes(n) && (!last || last.includes(String(n % 10))),
    );
    set(generate(k, inc, pool, even - 1, amount + 1));
  }
  return (
    <article>
      <h2>
        {carton(m.game)
          ? "Cartones de práctica"
          : "Laboratorio de combinaciones"}
      </h2>
      {carton(m.game) && (
        <p>
          Los cartones reales ya traen sus números. Acá solo explorás
          combinaciones.
        </p>
      )}
      <p>
        Incluí {k} para armar una combinación manual o dejá lugares libres para
        el azar. Los filtros solo limitan la selección, sin ventaja predictiva.
      </p>
      {quiniela(m.game) && (
        <Select
          label="Cantidad de terminaciones a explorar"
          options={range(1, 20)}
          value={k - 1}
          onChange={(i) => {
            length(i + 1);
            pairs(0);
            include([]);
            set(null);
          }}
        />
      )}
      <div className="actions">
        <button aria-pressed={!mode} onClick={() => setMode(0)}>
          Incluir ({inc.length}/{k})
        </button>
        <button aria-pressed={!!mode} onClick={() => setMode(1)}>
          Excluir ({exc.length})
        </button>
        <button
          onClick={() =>
            include(
              m.book.fav
                .filter((n) => n >= min && n <= max && !exc.includes(n))
                .slice(0, k),
            )
          }
        >
          Usar favoritos compatibles
        </button>
        <button
          onClick={() => {
            include([]);
            exclude([]);
            start(min);
            end(max);
            pairs(0);
            ending("");
            count(0);
            set(null);
          }}
        >
          Limpiar
        </button>
      </div>
      <Grid
        m={m}
        selected={mode ? exc : inc}
        set={(a) => {
          if (mode) {
            exclude(a);
            include(inc.filter((n) => !a.includes(n)));
          } else {
            include(a);
            exclude(exc.filter((n) => !a.includes(n)));
          }
        }}
        max={mode ? 100 : k}
      />
      {!!inc.length && (
        <>
          <p>Incluidos · tocá para ver una ficha</p>
          <Balls numbers={inc} />
        </>
      )}
      {!!exc.length && (
        <>
          <p>Excluidos</p>
          <Balls numbers={exc} />
        </>
      )}
      <div className="filters">
        <Select
          label="Desde"
          options={range(min, max)}
          value={low - min}
          onChange={(i) => start(i + min)}
        />
        <Select
          label="Hasta"
          options={range(min, max)}
          value={high - min}
          onChange={(i) => end(i + min)}
        />
        <Select
          label="Paridad"
          options={[
            "Libre",
            ...range(0, k).map((n) => n + " pares · " + (k - n) + " impares"),
          ]}
          value={even}
          onChange={pairs}
        />
        <label>
          Terminaciones permitidas
          <input
            placeholder="Todas o ej. 037"
            value={last}
            onChange={(e) => ending(e.target.value.replace(/\D/g, ""))}
          />
        </label>
        <Select
          label="Combinaciones"
          value={amount}
          options={range(1, 10)}
          onChange={count}
        />
      </div>
      <button className="primary" onClick={run}>
        {inc.length === k ? "Confirmar selección" : "Generar al azar"}
      </button>
      {batch && (
        <>
          <p role="status">
            {batch.length
              ? "Última generación · " +
                batch.length +
                " combinaciones distintas"
              : "Sin combinaciones posibles. Revisá las restricciones."}
          </p>
          {batch.map((numbers) => (
            <Combo key={numbers.join()} m={m} numbers={numbers} />
          ))}
        </>
      )}
      <button className="link" onClick={() => m.go(10)}>
        Comparar guardadas →
      </button>
    </article>
  );
}
export function Duel(m: Model) {
  const [ids, set] = useState<number[]>([]);
  const combos = m.book.saved.filter((p) => p.game === m.game);
  return (
    <article>
      <h2>Elegí dos o más combinaciones</h2>
      <p>
        Cada número cuenta una vez por sorteo. Las diferencias pasadas no
        otorgan ventajas futuras.
      </p>
      {combos.map((p, i) => (
        <button
          className="choice"
          key={i}
          aria-pressed={ids.includes(i)}
          onClick={() => set(toggle(ids, i))}
        >
          {p.numbers.map(pad).join(" · ")}
        </button>
      ))}
      {combos.length < 2 && (
        <button className="primary" onClick={() => m.go(3)}>
          Crear combinaciones
        </button>
      )}
      {ids.length >= 2 &&
        ids.map((i) => {
          const p = combos[i],
            d = duel(m.rows, p.numbers);
          return (
            <section key={i}>
              <Balls numbers={p.numbers} />
              <Meter
                label="Aciertos totales"
                max={
                  m.rows.length *
                  Math.max(...combos.map((c) => c.numbers.length))
                }
                value={d.total}
              />
              <p>Distribución por cantidad de aciertos</p>
              {d.distribution.map((v, k) =>
                v ? (
                  <Meter
                    key={k}
                    label={k + " aciertos"}
                    value={v}
                    max={m.rows.length}
                  />
                ) : null,
              )}
              <details>
                <summary>Ver por sorteo</summary>
                {d.counts.map((v, j) => (
                  <p key={j}>
                    {m.rows[j].date} · {v} aciertos
                  </p>
                ))}
              </details>
            </section>
          );
        })}
    </article>
  );
}
export function Simulator(m: Model) {
  const { ticket, setTicket, book, patch, game, rule, positions, full } = m;
  const [day, set] = useState(0),
    [result, report] = useState("");
  const valid = quiniela(game)
    ? ticket.length > 0 && ticket.length <= 20
    : ticket.length === rule.size;
  const item = { game, numbers: ticket, positions };
  const duplicate = book.tickets.some(
    (t) => JSON.stringify(t) === JSON.stringify(item),
  );
  function run() {
    const draw = full[day],
      match = hits(ticket, draw.numbers.slice(0, positions));
    const sibling = game === 3 ? 8 : 3;
    const paired = carton(game)
      ? m.history(sibling).find((d) => d.date === draw.date && d.id === draw.id)
      : null;
    const line = [
      m.real ? "Histórico" : "Demo",
      rule.name,
      draw.date,
      ticket.map(pad).join(" "),
      quiniela(game) ? positions + " posiciones" : "",
      match.length + " aciertos " + match.map(pad).join(" "),
      carton(game)
        ? games[sibling].name +
          " · " +
          (paired
            ? hits(ticket, paired.numbers).length + " aciertos"
            : "sin extracto coincidente")
        : "",
    ]
      .filter(Boolean)
      .join(" · ");
    patch({ log: [line, ...book.log] });
    report(line);
  }
  return (
    <article>
      <h2>
        {carton(game) ? "Cartón virtual" : "Boleta virtual"} · {rule.name}
      </h2>
      <p>
        Sin dinero real.{" "}
        {quiniela(game)
          ? "Elegí de 1 a 20 terminaciones para comparar."
          : carton(game)
            ? "El cartón real viene impreso. Generá uno de práctica o copiá sus 15 números del 01 al 25. Comparamos el mismo cartón con Telekino y Rekino."
            : "Elegí " + rule.size + " números."}
      </p>
      <Select
        label="Sorteo"
        options={full.map((d) => d.date)}
        value={day}
        onChange={set}
      />
      <div className="actions">
        {book.saved
          .filter((p) => p.game === game || (carton(game) && carton(p.game)))
          .map((p, i) => (
            <button key={i} onClick={() => setTicket(p.numbers)}>
              Usar {p.numbers.map(pad).join(" ")}
            </button>
          ))}
      </div>
      {carton(game) && (
        <div className="row my-4">
          <button className="primary" onClick={() => setTicket(sample(game))}>
            Generar cartón
          </button>
          <strong>{ticket.length} de 15</strong>
        </div>
      )}
      <Grid m={m} selected={ticket} set={setTicket} max={rule.size} />
      <Balls numbers={ticket} />
      <div className="actions">
        <button onClick={() => setTicket([])}>Limpiar</button>
        <button
          disabled={!valid || duplicate}
          onClick={() => patch({ tickets: [item, ...book.tickets] })}
        >
          {duplicate ? "Boleta guardada" : "Guardar boleta"}
        </button>
        <button
          className="primary"
          disabled={!valid || !full.length}
          onClick={run}
        >
          Simular
        </button>
      </div>
      <p role="status">{result && "Última simulación · " + result}</p>
      <details>
        <summary>Historial de simulaciones ({book.log.length})</summary>
        {book.log.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </details>
    </article>
  );
}
export function Notebook(m: Model) {
  const { book, patch } = m;
  const [title, name] = useState(""),
    [text, note] = useState(""),
    [date, when] = useState(""),
    [numbers, set] = useState<number[]>([]);
  function collection(key: "saved" | "tickets") {
    return book[key].map((p: Pick, i) => (
      <section key={i}>
        <h3>
          {games[p.game].name}{" "}
          {quiniela(p.game) && p.positions ? "· primeras " + p.positions : ""}
        </h3>
        <Balls numbers={p.numbers} />
        <div className="actions">
          <button onClick={() => m.simulate(p)}>Simular</button>
          {key === "saved" && (
            <button onClick={() => m.go(10, p.game)}>Comparar</button>
          )}
          <button
            onClick={() =>
              patch({ [key]: book[key].filter((_, j) => i !== j) })
            }
          >
            Eliminar
          </button>
        </div>
      </section>
    ));
  }
  return (
    <>
      <article>
        <h2>Mi cuaderno</h2>
        <p>
          Solo en este navegador. Tocá una ficha para consultar su historial o
          quitar el favorito.
        </p>
        <Balls numbers={book.fav} />
        <button className="link" onClick={() => m.go(6)}>
          Buscar favoritos →
        </button>
        <h3>Listas y recuerdos</h3>
        <div className="filters">
          <label>
            Título
            <input value={title} onChange={(e) => name(e.target.value)} />
          </label>
          <label>
            Fecha opcional
            <input
              type="date"
              value={date}
              onChange={(e) => when(e.target.value)}
            />
          </label>
        </div>
        <label>
          Nota
          <textarea value={text} onChange={(e) => note(e.target.value)} />
        </label>
        <details>
          <summary>Elegir números ({numbers.length})</summary>
          <div className="actions">
            {range().map((n) => (
              <button
                key={n}
                aria-pressed={numbers.includes(n)}
                onClick={() => set(toggle(numbers, n))}
              >
                {pad(n)}
              </button>
            ))}
          </div>
        </details>
        <button
          className="primary"
          disabled={!title.trim()}
          onClick={() => {
            patch({ notes: [{ title, text, date, numbers }, ...book.notes] });
            name("");
            note("");
            when("");
            set([]);
          }}
        >
          Guardar lista
        </button>
        {book.notes.map((entry, i) => (
          <section key={i}>
            <h3>
              {entry.title} · {entry.date}
            </h3>
            <p>{entry.text}</p>
            <Balls numbers={entry.numbers} />
            <button
              onClick={() =>
                patch({ notes: book.notes.filter((_, j) => j !== i) })
              }
            >
              Eliminar lista
            </button>
          </section>
        ))}
      </article>
      <article>
        <h2>Combinaciones ({book.saved.length})</h2>
        {collection("saved")}
        <button className="primary" onClick={() => m.go(3)}>
          Crear combinación
        </button>
      </article>
      <article>
        <h2>Boletas ({book.tickets.length})</h2>
        {collection("tickets")}
        <button className="link" onClick={() => m.go(11)}>
          Ir al simulador →
        </button>
      </article>
    </>
  );
}
