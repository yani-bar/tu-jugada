"use client";
import { useEffect, useState } from "react";
import {
  House,
  Trophy,
  ChartColumn,
  Shuffle,
  Heart,
  Settings,
  Moon,
  Sun,
  ArrowRight,
  CalendarDays,
  Clover,
  Star,
  Zap,
  Ticket,
  Info,
  Trash2,
  ChevronRight,
  History,
} from "lucide-react";
import { games, demo, sample, frequencies } from "../lib/data";
import Art from "./art";

const pages = [
  "Inicio",
  "Resultados",
  "Estadísticas",
  "Combinaciones",
  "Mis números",
  "Accesibilidad",
];
const icons = [House, Trophy, ChartColumn, Shuffle, Heart, Settings];
const pad = (n: number) => String(n).padStart(2, "0");
function dateText(date: string) {
  return new Date(date + "T12:00:00Z").toLocaleDateString("es-AR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
function Balls({ numbers }: { numbers: number[] }) {
  return (
    <div className="balls">
      {numbers.map((n,i) => (
        <span key={i}>{pad(n)}</span>
      ))}
    </div>
  );
}
type Saved = { game: number; numbers: number[] };
export default function Home() {
  const [page, setPage] = useState(0),
    [game, setGame] = useState(0),
    [index, setIndex] = useState(0);
  const [dark, toggle] = useState(false),
    [size, resize] = useState(100);
  const [saved, save] = useState<Saved[]>([]),
    [pick, choose] = useState<number[]>([]);
  const [ready, init] = useState(false),
    [warning, warn] = useState(false);
  const [limit, period] = useState(30),
    [rank, inspect] = useState(0);
  useEffect(() => {
    try {
      const prefs = JSON.parse(localStorage.getItem("jugada-v1") || "{}");
      toggle(prefs.dark ?? false);
      resize(prefs.size ?? 100);
      save(prefs.saved ?? []);
    } catch {
      warn(true);
    }
    init(true);
  }, []);
  useEffect(() => {
    document.documentElement.style.fontSize = size + "%";
    if (ready)
      try {
        localStorage.setItem(
          "jugada-v1",
          JSON.stringify({ saved, size, dark }),
        );
      } catch {
        warn(true);
      }
  }, [saved, size, dark, ready]);
  function go(p: number, g = game) {
    if (g !== game) {
      choose([]);
      setGame(g);
    }
    setIndex(0);
    inspect(0);
    setPage(p);
    window.scrollTo(0, 0);
  }
  const history = demo.history(game),
    current = games[game];
  const stats = frequencies(history.slice(0, limit)).slice(0, 10);
  const duplicate = saved.some(
    (s) => s.game === game && String(s.numbers) === String(pick),
  );
  function card(g: number, i = 0) {
    const draw = demo.history(g)[i],
      Icon = [Clover, Star, Zap, Ticket][g] ?? Ticket;
    return (
      <article key={g}>
        <div className="flex items-center gap-3 flex-wrap">
          <div className={"badge b" + g}>
            <Icon size={26} />
          </div>
          <div>
            <h3>{games[g].name}</h3>
            <small>{games[g].mode}</small>
          </div>
          <small className="date">
            <CalendarDays size={16} />
            {dateText(draw.date)}
          </small>
        </div>
        <Balls numbers={draw.numbers} />
        <div className="row borderTop">
          <small>Sorteo N.º {draw.id}</small>
          {page === 0 ? (
            <button className="link" onClick={() => go(1, g)}>
              Ver resultados <ChevronRight size={18} />
            </button>
          ) : (
            <button className="link" onClick={() => go(2, g)}>
              Ver estadísticas <ChartColumn size={18} />
            </button>
          )}
        </div>
      </article>
    );
  }
  return (
    <div className={dark ? "site dark" : "site"}>
      <header>
        <div className="wrap row">
          <button className="brand" onClick={() => go(0)}>
            <img src="/icon.svg" width="42" alt="" />
            Tu Jugada
          </button>
          <nav>
            {pages.slice(0, 5).map((title, i) => {
              const Icon = icons[i];
              return (
                <button
                  key={title}
                  aria-label={title}
                  aria-current={page === i ? "page" : undefined}
                  onClick={() => go(i)}
                >
                  <Icon size={20} />
                  <span className="full">{title}</span>
                  <span className="short">
                    {
                      [
                        "Inicio",
                        "Resultados",
                        "Gráficos",
                        "Combinar",
                        "Mis números",
                      ][i]
                    }
                  </span>
                </button>
              );
            })}
          </nav>
          <div className="flex gap-2">
            <button
              className="round"
              aria-label={dark ? "Modo claro" : "Modo oscuro"}
              onClick={() => toggle(!dark)}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <button
              className="round"
              aria-label="Accesibilidad"
              onClick={() => go(5)}
            >
              <Settings />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {page === 0 ? (
          <>
            <section className="hero">
              <Art />
              <div className="relative">
                <div className="demo">
                  <Info size={16} /> Datos de demostración
                </div>
                <h1>
                  Tu jugada, <em>al día.</em>
                </h1>
                <p>
                  Consultá resultados históricos y explorá estadísticas
                  <br className="wide" /> de las loterías argentinas.
                </p>
                <button className="primary" onClick={() => go(1)}>
                  Consultar resultados <ArrowRight size={21} />
                </button>
              </div>
            </section>
            <div className="row heading">
              <h2>
                <History />
                Últimos sorteos
              </h2>
              <button className="link" onClick={() => go(1)}>
                Ver todos <ArrowRight size={18} />
              </button>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {games.map((_, i) => card(i))}
            </div>
          </>
        ) : (
          <>
            <div className="demo">
              <Info size={16} /> Datos de demostración
            </div>
            <h1>{page === 2 ? "Explorador estadístico" : pages[page]}</h1>
            {page <= 3 && (
              <div className="filters">
                <label>
                  Juego
                  <select
                    value={game}
                    onChange={(e) => go(page, +e.target.value)}
                  >
                    {games.map((g, i) => (
                      <option key={i} value={i}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                </label>
                {page === 1 && (
                  <label>
                    Fecha del sorteo
                    <select
                      value={index}
                      onChange={(e) => setIndex(+e.target.value)}
                    >
                      {history.map((d, i) => (
                        <option key={i} value={i}>
                          {dateText(d.date)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {page === 2 && (
                  <label>
                    Período
                    <select
                      value={limit}
                      onChange={(e) => {
                        period(+e.target.value);
                        inspect(0);
                      }}
                    >
                      {[5, 10, 30].map((n) => (
                        <option key={n} value={n}>
                          Últimos {n} sorteos
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )}
            {page === 1 && (
              <>
                {card(game, index)}
                <div className="row mt-4">
                  <button
                    disabled={index === 29}
                    onClick={() => setIndex(index + 1)}
                  >
                    ← Anterior
                  </button>
                  <button disabled={!index} onClick={() => setIndex(index - 1)}>
                    Siguiente →
                  </button>
                </div>
              </>
            )}
            {page === 2 && (
              <article>
                <h2>Los 10 números más frecuentes</h2>
                <p>
                  Las frecuencias históricas no predicen resultados futuros.
                </p>
                <p aria-live="polite">
                  El {pad(stats[rank][0])} apareció en {stats[rank][1]} de{" "}
                  {limit} sorteos ({Math.round((stats[rank][1] * 100) / limit)}{" "}
                  %).
                </p>
                {stats.map(([n, count], i) => (
                  <button
                    key={n}
                    className="bar"
                    aria-pressed={rank === i}
                    onClick={() => inspect(i)}
                  >
                    {pad(n)}
                    <span>
                      <b style={{ width: (count * 100) / limit + "%" }} />
                    </span>
                    {count}
                  </button>
                ))}
              </article>
            )}
            {page === 3 && (
              <article>
                <h2>Armá tu combinación</h2>
                <p>
                  Elegí {current.size} números o generá una selección al azar.
                  Ninguna combinación tiene ventaja.
                </p>
                <div className="flex gap-2 flex-wrap my-5">
                  {Array.from(
                    { length: current.max - current.min + 1 },
                    (_, i) => i + current.min,
                  ).map((n) => (
                    <button
                      className="round"
                      key={n}
                      aria-pressed={pick.includes(n)}
                      disabled={
                        !pick.includes(n) && pick.length === current.size
                      }
                      onClick={() =>
                        choose(
                          pick.includes(n)
                            ? pick.filter((x) => x !== n)
                            : [...pick, n].sort((a, b) => a - b),
                        )
                      }
                    >
                      {pad(n)}
                    </button>
                  ))}
                </div>
                <p aria-live="polite">
                  {pick.length} de {current.size} seleccionados
                </p>
                <div className="flex gap-4 flex-wrap">
                  <button
                    className="primary"
                    onClick={() => choose(sample(game))}
                  >
                    <Shuffle />
                    Al azar
                  </button>
                  <button
                    disabled={duplicate || pick.length !== current.size}
                    onClick={() => save([...saved, { game, numbers: pick }])}
                  >
                    <Heart />
                    {duplicate ? "Guardada" : "Guardar"}
                  </button>
                  <button onClick={() => choose([])}>Limpiar</button>
                </div>
              </article>
            )}
            {page === 4 && (
              <div className="grid gap-4">
                <p>
                  {saved.length
                    ? "Tus combinaciones se guardan en este navegador."
                    : "Todavía no guardaste combinaciones."}
                </p>
                {saved.map((s, i) => (
                  <article key={i}>
                    <div className="row">
                      <h3>{games[s.game].name}</h3>
                      <button
                        aria-label="Eliminar combinación"
                        onClick={() => save(saved.filter((_, j) => i !== j))}
                      >
                        <Trash2 />
                      </button>
                    </div>
                    <Balls numbers={s.numbers} />
                  </article>
                ))}
                <button
                  className="primary justify-self-start"
                  onClick={() => go(3)}
                >
                  Crear combinación
                </button>
              </div>
            )}
            {page === 5 && (
              <article>
                <h2>Tamaño del texto</h2>
                <div className="flex flex-wrap my-5 gap-3">
                  {[100, 115, 130].map((n) => (
                    <button
                      key={n}
                      className="round"
                      aria-pressed={n === size}
                      onClick={() => resize(n)}
                    >
                      {n}%
                    </button>
                  ))}
                </div>
                <button className="primary" onClick={() => toggle(!dark)}>
                  {dark ? "Usar modo claro" : "Usar modo oscuro"}
                </button>
              </article>
            )}
          </>
        )}
        {warning && (
          <p role="alert">
            No se pudieron guardar tus preferencias en este navegador.
          </p>
        )}
        <footer>
          Tu Jugada · v0.1 · Todos los resultados son simulados. No se realizan
          apuestas.
        </footer>
      </main>
    </div>
  );
}
