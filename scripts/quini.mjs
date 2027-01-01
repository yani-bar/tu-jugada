import { parseHTML } from "linkedom";
import { pathToFileURL } from "node:url";
import { argentinaDay } from "../lib/data.ts";
import { sources, approvedURL } from "../lib/sources.ts";
import { validPrize } from "../lib/prize.ts";
import { sqlBatch } from "../lib/import.ts";

function iso(date) {
  return date.split("/").reverse().join("-");
}
function santaFe(doc) {
  function selected(id) {
    const options = [
      ...doc.querySelectorAll(`[id="form:${id}Seleccionado_input"] option`),
    ];
    const marked = options.filter((o) => o.hasAttribute("selected"));
    if (marked.length > 1) throw Error("Formato ambiguo");
    return (marked[0] ?? options[0])?.textContent.trim() ?? "";
  }
  const months =
    "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(
      " ",
    );
  const [, name, year] =
    selected("mes")
      .toLowerCase()
      .match(/^(\w+) (\d{4})$/) ?? [];
  const month = months.indexOf(name) + 1;
  const [, weekday, day, serial] =
    selected("sorteo").match(/^(\p{L}+) (\d{1,2}) - (\d{3,6})$/u) ?? [];
  const date = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const links = doc.querySelectorAll('a[href*="param_ID_sor="]');
  const panels = doc.querySelectorAll('[id="form:quini6DialogForm1"]');
  const panel = panels[0];
  const balls = [...(panel?.querySelectorAll(".cuadrado b") ?? [])].map((b) =>
    b.textContent.trim(),
  );
  if (
    !year ||
    !month ||
    !serial ||
    links.length !== 1 ||
    links[0].getAttribute("href") !==
      "https://jasper2.loteriasantafe.gov.ar/visualizaExtracto.php?param_ID_sor=400" +
        serial ||
    new Date(date).toLocaleDateString("es-AR", {
      weekday: "long",
      timeZone: "UTC",
    }) !== weekday.toLowerCase() ||
    panels.length !== 1 ||
    panel.previousElementSibling?.textContent.trim() !==
      "Tradicional Primer Sorteo" ||
    balls.length !== 6 ||
    balls.some((n) => !/^\d{2}$/.test(n))
  )
    throw Error("Formato de extracto de Santa Fe inválido");
  const cells = (selector) =>
    [...panel.querySelectorAll(selector)].map((c) => c.textContent.trim());
  const headers = cells("thead th");
  const [label, amount, winners] = cells("tbody tr:first-child td");
  const firstPrize =
    headers[1] === "POZO $" &&
    headers[2] === "Ganadores" &&
    label === "1° Premio" &&
    /^\d{1,3}(\.\d{3})*,\d{2}$/.test(amount) &&
    /^(VACANTE\*?|[\d.]+)$/.test(winners)
      ? { amount, winners }
      : null;
  return {
    batch: [
      {
        game: 0,
        verified: true,
        url: sources[0],
        date,
        id: Number(serial),
        numbers: balls.map(Number),
      },
    ],
    prize: null,
    firstPrize,
  };
}
export function extract(html) {
  const { document } = parseHTML(html);
  document
    .querySelectorAll("script,style,noscript,template,[hidden]")
    .forEach((el) => el.remove());
  if (document.getElementById("form:sorteoSeleccionado_input"))
    return santaFe(document);
  const text = (document.body || document).textContent
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const draws = [
    ...text.matchAll(
      /\bsorteo\s*(?:n(?:ro)?[.°º]*)?\s*:?\s*(\d{3,6})\s*(?:-|del|fecha|:|\s)*\s*(\d\d\/\d\d\/\d{4})\b/gi,
    ),
  ];
  const numbers = [
    ...text.matchAll(
      /\btradicional(?:\s+(?:primer sorteo|primera|1[°º]))?\s*:?\s*(\d\d(?:[\s,-]+\d\d){5})\b(?![\s,-]+\d\d\b)/gi,
    ),
  ];
  if (
    !/quini\s*6/i.test(text) ||
    draws.length !== 1 ||
    numbers.length !== 1 ||
    numbers[0].index < draws[0].index
  )
    throw Error("Formato de extracto no reconocido o ambiguo");
  const batch = [
    {
      game: 0,
      verified: true,
      url: sources[0],
      date: iso(draws[0][2]),
      id: Number(draws[0][1]),
      numbers: numbers[0][1].split(/[\s,-]+/).map(Number),
    },
  ];
  const matches = [
    ...text.matchAll(
      /proximo sorteo\s*:?\s*(\d\d\/\d\d\/\d{4})\s*[-·]?\s*pozo (total|tradicional) estimado\s*:?\s*\$\s*(\d{1,3}(?:\.\d{3})+)(?:,00)?(?=\s*(?:$|pesos\b|ARS\b))/gi,
    ),
  ];
  const prize =
    matches.length === 1
      ? {
          url: sources[0],
          date: iso(matches[0][1]),
          scope: matches[0][2].toLowerCase(),
          amount: Number(matches[0][3].replaceAll(".", "")),
        }
      : null;
  return { batch, prize };
}
export function validate({ batch, prize = null }) {
  if (
    !Array.isArray(batch) ||
    batch.length > 5000 ||
    batch.some((r) => r.game !== 0)
  )
    throw Error("Solo Quini 6 Tradicional");
  const { rows } = sqlBatch(batch);
  const latest = rows[0];
  if (prize && !validPrize(prize, argentinaDay(), latest.date))
    throw Error("Pozo inválido o vencido");
  return { batch: rows, prize };
}
async function read() {
  const url = approvedURL(0, process.env.QUINI_FEED || sources[0]);
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, {
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (r.status >= 500) throw Error("Fuente temporalmente inaccesible");
      if (!r.ok)
        throw new RangeError("Fuente rechazó la consulta: " + r.status);
      const raw = await r.text();
      if (process.env.QUINI_FEED) {
        const data = JSON.parse(raw);
        return Array.isArray(data) ? { batch: data } : data;
      }
      return extract(
        raw.replace(/<\/(td|span|p|div|li|tr|h[1-6])>/gi, " </$1>"),
      );
    } catch (e) {
      if (
        i === 2 ||
        e instanceof RangeError ||
        e instanceof SyntaxError ||
        e.message.startsWith("Formato")
      )
        throw e;
      await new Promise((resolve) => setTimeout(resolve, 2000 * (i + 1)));
    }
  }
}
async function main() {
  if (process.env.QUINI_AUTHORIZED !== "true")
    throw Error("Falta autorización de la fuente");
  const data = await read();
  const payload = validate(data);
  if (!process.env.QUINI_FEED && data.firstPrize)
    console.log(
      "Primer premio del sorteo",
      payload.batch[0].id,
      data.firstPrize,
    );
  const latest = payload.batch[0];
  console.log(
    "Sorteos:",
    payload.batch.length,
    "Último:",
    latest.id,
    latest.date,
    latest.numbers,
    "Pozo estimado próximo sorteo:",
    payload.prize?.amount ?? "sin dato",
  );
  if (process.env.PUBLISH !== "true") return;
  const base = new URL(process.env.SUPABASE_URL);
  const key = process.env.SUPABASE_SECRET_KEY;
  if (
    !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(base.origin) ||
    !key?.startsWith("sb_secret_")
  )
    throw Error("Revisar configuración de Supabase");
  const result = await fetch(base.origin + "/rest/v1/rpc/import_quini", {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  if (!result.ok) throw Error("Supabase rechazó el lote: " + result.status);
  console.log("Nuevos sorteos:", await result.json());
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
