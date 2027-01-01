import { useState, useEffect } from "react";
import { quiniela, carton, games, demo, type Draw } from "../lib/data";
export type Archive = {
  prize?: import("../lib/prize").Prize;
  connection?: "Sin configurar" | "Conectada" | "Consulta fallida";
  meanings?: string[];
  local?: boolean;
  history: Record<number, Draw[]>;
  error?: string;
  checked?: string;
};
export type Pick = { game: number; numbers: number[]; positions?: number };
type Note = { title: string; text: string; date: string; numbers: number[] };
const empty = {
  saved: [] as Pick[],
  size: 100,
  dark: false,
  fav: [] as number[],
  notes: [] as Note[],
  tickets: [] as Pick[],
  log: [] as string[],
  alerts: false,
};
// Extracto aportado manualmente. Se usa solo sin historial de Quini 6.
const quiniExtract: Draw = {
  id: 3439,
  date: "2026-12-30",
  numbers: [9, 11, 20, 26, 33, 38],
  url: "https://jasper2.loteriasantafe.gov.ar/visualizaExtracto.php?param_ID_sor=4003439",
  firstPrize: "$ 4.830.177.844,80 · Vacante",
};
export function useModel(archive: Archive) {
  const [book, write] = useState(empty),
    [ready, start] = useState(false),
    [error, warn] = useState(false);
  const [page, setPage] = useState(0),
    [game, change] = useState(0),
    [position, setPos] = useState(3),
    [period, setPeriod] = useState(2),
    [focus, show] = useState<number | null>(null),
    [ticket, setTicket] = useState<number[]>([]);
  function patch(values: Partial<typeof empty>) {
    write((old) => ({ ...old, ...values }));
  }
  useEffect(() => {
    try {
      patch(JSON.parse(localStorage.getItem("jugada-v1") || "{}"));
    } catch {
      warn(true);
    }
    start(true);
  }, []);
  useEffect(() => {
    document.documentElement.style.fontSize = book.size + "%";
    if (ready)
      try {
        localStorage.setItem("jugada-v1", JSON.stringify(book));
      } catch {
        warn(true);
      }
  }, [ready, book]);
  const imported = Object.keys(archive.history).length > 0;
  const real = game === 0 || imported;
  function history(g: number) {
    if (g === 0 && !archive.history[0]?.length) return [quiniExtract];
    return imported ? archive.history[g] || [] : demo.history(g);
  }
  const full = history(game),
    rule = games[game],
    positions = quiniela(game) ? [1, 5, 10, 20][position] : rule.size;
  const limited = (g: number) =>
    history(g)
      .slice(0, [5, 10, Infinity][period])
      .map((d) => ({
        ...d,
        numbers: d.numbers.slice(
          0,
          quiniela(g) ? (quiniela(game) ? positions : 20) : games[g].size,
        ),
      }));
  const rows = limited(game);
  function go(p: number, g = game) {
    if (g !== game && !(carton(g) && carton(game))) setTicket([]);
    change(g);
    setPage(p);
    show(null);
    window.scrollTo(0, 0);
  }
  function simulate(p: Pick) {
    go(11, p.game);
    setTicket(p.numbers);
    if (p.positions && quiniela(p.game))
      setPos([1, 5, 10, 20].indexOf(p.positions));
  }
  function favorite(n: number) {
    patch({ fav: toggle(book.fav, n) });
  }
  return {
    book,
    patch,
    error,
    page,
    game,
    go,
    position,
    setPos,
    period,
    setPeriod,
    focus,
    show,
    ticket,
    setTicket,
    real,
    history,
    full,
    rule,
    positions,
    limited,
    rows,
    simulate,
    favorite,
    archive,
  };
}
export type Model = ReturnType<typeof useModel>;
export function toggle(list: number[], n: number) {
  return list.includes(n) ? list.filter((v) => v !== n) : [...list, n];
}
export function coverage(rows: Draw[]) {
  return rows.length
    ? rows.at(-1)!.date +
        " al " +
        rows[0].date +
        " · " +
        rows.length +
        " sorteos"
    : "Sin cobertura";
}
