"use client";
import { useState } from "react";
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
  ChevronRight,
  History,
} from "lucide-react";
import { games, frequencies } from "../lib/data";
import Art from "./art";

import { useModel, coverage, type Archive } from "./model";
import { Open, Balls, Select } from "./ui";
import { Lab, Duel, Simulator, Notebook } from "./lab";
import { Calendar, Curiosities, Sources } from "./history";
import { Dictionary, Discover, Radar, Profile } from "./numbers";
import {
  BookOpen,
  CalendarSearch,
  Orbit,
  Scale,
  Database,
  Lightbulb,
} from "lucide-react";
const pages = [
  "Inicio",
  "Resultados",
  "Estadísticas",
  "Combinaciones",
  "Mis números",
  "Accesibilidad",
  "Diccionario popular",
  "Descubrí tu número",
  "Máquina del tiempo",
  "Curiosidades",
  "Duelo de combinaciones",
  "Simulador de boletas",
  "Fuentes",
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

const tools = [
  BookOpen,
  Orbit,
  CalendarSearch,
  Lightbulb,
  Scale,
  Ticket,
  Database,
];
export default function Home({ archive }: { archive: Archive }) {
  const m = useModel(archive);
  const {
    book: { dark, size },
    page,
    game,
    go,
    history,
    full,
    rows,
    real,
  } = m;
  const toggle = (dark: boolean) => m.patch({ dark }),
    resize = (size: number) => m.patch({ size });
  const [date, select] = useState("");
  const index = Math.max(
    0,
    full.findIndex((d) => d.date === date),
  );
  const stats = frequencies(rows).slice(0, 10);
  const [number, inspect] = useState(-1);
  const selected = stats.find(([n]) => n === number) || stats[0];
  const label = real ? "Histórico importado" : "Datos de demostración";
  function card(g: number, i = 0) {
    const draw = history(g)[i],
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
        {draw.url && (
          <a target="_blank" rel="noreferrer" href={draw.url}>
            Extracto oficial ↗
          </a>
        )}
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
    <Open.Provider value={m.show}>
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
                    <Info size={16} /> {label}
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
                <h2>Explorá Tu Jugada</h2>
              </div>
              <div className="tiles tools">
                {tools.map((Icon, i) => (
                  <button key={i} onClick={() => go(i + 6, i === 0 ? 4 : game)}>
                    <Icon />
                    {pages[i + 6]}
                  </button>
                ))}
              </div>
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
                {games.map((_, i) => (history(i).length ? card(i) : null))}
              </div>
            </>
          ) : (
            <>
              <div className="demo">
                <Info size={16} /> {label}
              </div>

              <h1>{page === 2 ? "Radar estadístico" : pages[page]}</h1>
              {[1, 2, 3, 8, 9, 10, 11].includes(page) && (
                <div className="filters">
                  <Select
                    label="Juego y modalidad"
                    value={game}
                    options={games.map((g) => g.name + " · " + g.mode)}
                    onChange={(i) => {
                      select("");
                      go(page, i);
                    }}
                  />
                  {page === 1 && !!full.length && (
                    <Select
                      label="Fecha del sorteo"
                      value={index}
                      options={full.map((d) => dateText(d.date))}
                      onChange={(i) => select(full[i].date)}
                    />
                  )}
                  {[2, 9, 10].includes(page) && (
                    <Select
                      label="Período"
                      value={m.period}
                      options={["Últimos 5", "Últimos 10", "Todo el historial"]}
                      onChange={m.setPeriod}
                    />
                  )}
                  {game >= 4 && [2, 9, 10, 11].includes(page) && (
                    <Select
                      label="Posiciones"
                      options={[
                        "A la cabeza",
                        "Primeras 5",
                        "Primeras 10",
                        "Primeras 20",
                      ]}
                      value={m.position}
                      onChange={m.setPos}
                    />
                  )}
                </div>
              )}
              {[2, 9, 10].includes(page) && (
                <p className="mb-5">
                  {coverage(rows)} · {label}
                </p>
              )}
              {!full.length && [1, 11].includes(page) && (
                <p>Sin resultados disponibles para esta modalidad.</p>
              )}
              {page === 1 && !!full.length && (
                <>
                  {card(game, index)}
                  <div className="row">
                    <button
                      disabled={index === full.length - 1}
                      onClick={() => select(full[index + 1].date)}
                    >
                      ← Anterior
                    </button>
                    <button
                      disabled={!index}
                      onClick={() => select(full[index - 1].date)}
                    >
                      Siguiente →
                    </button>
                  </div>
                </>
              )}
              {page === 2 && !!rows.length && (
                <>
                  <Radar key={game} {...m} />
                  <article>
                    <h2>Los 10 más frecuentes</h2>
                    <button onClick={() => m.show(selected[0])}>
                      Ficha {pad(selected[0])} · {selected[1]} de {rows.length}{" "}
                      sorteos →
                    </button>
                    {stats.map(([n, count]) => (
                      <button
                        className="bar"
                        key={n}
                        aria-pressed={selected[0] === n}
                        onClick={() => inspect(n)}
                      >
                        {pad(n)}
                        <span>
                          <b
                            style={{ width: (count * 100) / rows.length + "%" }}
                          />
                        </span>
                        {count}
                      </button>
                    ))}
                  </article>
                </>
              )}
              {page === 3 && <Lab key={game} {...m} />}
              {page === 4 && <Notebook {...m} />}
              {page === 6 && <Dictionary {...m} />}
              {page === 7 && <Discover />}
              {page === 8 && <Calendar key={game} {...m} />}
              {page === 9 && <Curiosities {...m} />}
              {page === 10 && !!rows.length && <Duel key={game} {...m} />}
              {page === 11 && <Simulator key={game} {...m} />}
              {page === 12 && <Sources {...m} />}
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
          {m.focus !== null && <Profile {...m} />}
          {m.error && (
            <p role="alert">
              No se pudieron guardar tus preferencias en este navegador.
            </p>
          )}
          <footer>Tu Jugada · v0.2 · {label}. No se realizan apuestas.</footer>
        </main>
      </div>
    </Open.Provider>
  );
}
