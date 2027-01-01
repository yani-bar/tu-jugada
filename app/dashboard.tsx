import { useState, useEffect } from "react";
import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Clock3,
  Heart,
  Ticket,
  Shuffle,
  BookOpen,
  ArrowRight,
  Lightbulb,
} from "lucide-react";
import { argentinaDay, daily, games, quiniela, carton } from "../lib/data";
import { range, summary, pad, patterns } from "../lib/engine";
import { sources } from "../lib/sources";
import { Balls } from "./ui";
import { type Model, coverage } from "./model";
import Art from "./art";

function GamePicker({ game, go }: Model) {
  const active = quiniela(game) ? 4 : game;
  return (
    <div className="pickgame">
      <div className="gameTabs" aria-label="Elegí un juego">
        {[0, 1, 2, 3, 8, 4].map((i) => (
          <button
            key={i}
            aria-pressed={active === i}
            onClick={() => go(0, i === 4 && active === 4 ? game : i)}
          >
            {i === 4 ? "Quiniela" : games[i].name}
          </button>
        ))}
      </div>
      <label className="compact mobilePicker">
        Juego
        <select value={game} onChange={(e) => go(0, +e.target.value)}>
          {[0, 1, 2, 3, 8, 4, 5, 6, 7].map((i) => (
            <option key={i} value={i}>
              {games[i].name}
            </option>
          ))}
        </select>
      </label>
      {active === 4 && (
        <label className="compact jurisdiction">
          Zona y turno
          <select value={game} onChange={(e) => go(0, +e.target.value)}>
            {[4, 5, 6, 7].map((i) => (
              <option key={i} value={i}>
                {games[i].name.replace("Quiniela ", "")}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
export function Dashboard({
  m,
  latest,
  initialDay,
}: {
  m: Model;
  latest: React.ReactNode;
  initialDay: string;
}) {
  const [day, set] = useState(initialDay);
  useEffect(() => {
    const refresh = () => set(argentinaDay());
    refresh();
    const id = setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const { game, rule, go, rows, full, book } = m;
  const prize = m.archive.prize;
  const nums = daily(day, game);
  const stored = book.saved.some(
    (p) => p.game === game && String(p.numbers) === String(nums),
  );
  const metrics = range(rule.min, rule.max).map((n) => ({
    n,
    ...summary(rows, n),
  }));
  const dates = new Date(day + "T12:00Z").toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  const name = carton(game) ? "cartón" : "boleta";
  return (
    <>
      <GamePicker {...m} />
      <section className={carton(game) ? "hero daily kino" : "hero daily"}>
        <Art />
        <div className="inside">
          <div className="today">
            <CalendarDays size={18} />
            {dates[0].toUpperCase() + dates.slice(1)}
          </div>
          <h1>
            El pálpito <em>del día</em>
          </h1>
          <Balls numbers={nums} />
          <p>Al azar, sin valor predictivo.</p>
          <div className="row">
            <button
              className="primary"
              onClick={() => m.simulate({ game, numbers: nums })}
            >
              <Ticket size={21} />
              Simular {name}
            </button>
            <button
              className="save"
              aria-pressed={stored}
              onClick={() =>
                m.patch({
                  saved: stored
                    ? book.saved.filter(
                        (p) =>
                          p.game !== game || String(p.numbers) !== String(nums),
                      )
                    : [...book.saved, { game, numbers: nums }],
                })
              }
            >
              <Heart size={21} fill={stored ? "currentColor" : "none"} />
              {stored ? "Guardado" : "Guardar"}
            </button>
          </div>
        </div>
      </section>
      {game === 0 && (
        <div className="pot row">
          {prize && prize.date >= day ? (
            <>
              <div>
                Pozo estimado ·{" "}
                {prize.scope === "total" ? "Quini 6 completo" : "Tradicional"} ·{" "}
                {prize.date.split("-").reverse().join("/")}
                <h2>
                  {new Intl.NumberFormat("es-AR", {
                    style: "currency",
                    currency: "ARS",
                    maximumFractionDigits: 0,
                  }).format(prize.amount)}
                </h2>
              </div>
              <a href={prize.url} target="_blank" rel="noreferrer">
                Ver anuncio oficial ↗
              </a>
            </>
          ) : (
            <>
              <span>Próximo pozo · Sin monto confirmado</span>
              <a href={sources[0]} target="_blank" rel="noreferrer">
                Consultar en Lotería ↗
              </a>
            </>
          )}
        </div>
      )}
      <div className="shortcuts">
        {[Shuffle, Ticket, BookOpen].map((Icon, i) => (
          <button key={i} onClick={() => go([3, 11, 6][i], i === 2 ? 4 : game)}>
            <span>
              <Icon />
            </span>
            {
              [
                "Generar combinación",
                "Simulador de boletas",
                "Universo de los números",
              ][i]
            }
            <ArrowRight className="arrow" size={20} />
          </button>
        ))}
      </div>
      <div className="row heading">
        <h2>{rule.name} en números</h2>
        <label className="compact">
          Período
          <select
            value={m.period}
            onChange={(e) => m.setPeriod(+e.target.value)}
          >
            {[
              "Últimos 5 sorteos",
              "Últimos 10 sorteos",
              "Todo el historial",
            ].map((t, i) => (
              <option key={i} value={i}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="snapshot">
        <span className="demo">
          {m.real ? "Histórico importado" : "Datos de demostración"}
        </span>{" "}
        {coverage(rows)} {quiniela(game) && " · " + m.positions + " posiciones"}
      </div>
      {!!rows.length && (
        <>
          <div className="rankings">
            {(["count", "delay"] as const).map((key, i) => {
              const top = metrics
                .filter((item) => i || item.count > 0)
                .sort((a, b) => b[key] - a[key] || a.n - b.n)
                .slice(0, 5);
              return (
                <article key={key}>
                  <h3>
                    {i ? <Clock3 /> : <ChartNoAxesColumnIncreasing />}
                    {i ? "Más atrasados" : "Más salidores"}
                  </h3>
                  <p>
                    {i
                      ? "Sorteos seguidos sin aparecer"
                      : "Sorteos en los que aparecieron"}
                  </p>
                  {top.map((item) => (
                    <button
                      className="ranking"
                      key={item.n}
                      onClick={() => m.show(item.n)}
                    >
                      <b>{pad(item.n)}</b>
                      <span>
                        <i
                          style={{
                            width: (100 * item[key]) / (top[0][key] || 1) + "%",
                          }}
                        />
                      </span>
                      <strong>{item[key]}</strong>
                    </button>
                  ))}
                </article>
              );
            })}
          </div>
          <div className="row">
            <p>El historial no predice resultados futuros.</p>
            <button className="link" onClick={() => go(2)}>
              Ver mapa y estadísticas <ArrowRight size={18} />
            </button>
          </div>
        </>
      )}
      <div className="row heading">
        <h2>Último resultado {m.real ? "importado" : "de ejemplo"}</h2>
        <button className="link" onClick={() => go(1)}>
          Ver historial <ArrowRight size={18} />
        </button>
      </div>
      {full.length ? (
        latest
      ) : (
        <p>Sin resultados disponibles para este juego.</p>
      )}
      <div className="row">
        {sources[game] && (
          <a href={sources[game]} target="_blank" rel="noreferrer">
            Consultar resultados oficiales ↗
          </a>
        )}
        <button className="link" onClick={() => go(8)}>
          Calendario <CalendarDays size={18} />
        </button>
      </div>
      {!!rows.length && (
        <button className="fact" onClick={() => go(9)}>
          <Lightbulb />
          <span>
            <strong>¿Sabías que…?</strong> En{" "}
            {rows.filter((d) => patterns(d.numbers)[2]).length} de {rows.length}{" "}
            sorteos hubo números consecutivos.
          </span>
          <ArrowRight />
        </button>
      )}
    </>
  );
}
