import { validPrize } from "../prize";
import { serverClient } from "./server";
import { games, quiniela, argentinaDay } from "../data";
import { approvedURL } from "../sources";
import type { Archive } from "../../app/model";

export async function readDatabase(): Promise<Archive> {
  try {
    const db = serverClient();
    if (!db) return { history: {}, connection: "Sin configurar" };
    const [catalog, meanings] = await Promise.all([
      db
        .from("modalities")
        .select("id,min_number,max_number,result_size")
        .order("id"),
      db.from("meanings").select("number,meaning").order("number"),
    ]);
    if (catalog.error || meanings.error) throw Error("catalog");
    if (
      !games.every((rule, id) => {
        const item = catalog.data[id];
        return (
          item?.id === id &&
          item.min_number === rule.min &&
          item.max_number === rule.max &&
          item.result_size === rule.size
        );
      }) ||
      meanings.data.length !== 100 ||
      !meanings.data.every(
        (item, i) => item.number === i && typeof item.meaning === "string",
      )
    )
      throw Error("schema");
    const history: Archive["history"] = {};
    let offset = 0,
      total = 0,
      checked: string | undefined;
    do {
      const { data, error, count } = await db
        .from("draws")
        .select("game,draw_id,draw_date,numbers,extract_url,verified_at", {
          count: "exact",
        })
        .not("verified_at", "is", null)
        .order("draw_date", { ascending: false })
        .order("game")
        .range(offset, offset + 999);
      if (error || count === null || (!data.length && offset < count))
        throw Error("draws");
      total = count;
      for (const row of data) {
        const {
          game,
          draw_id: id,
          draw_date: date,
          numbers,
          extract_url: url,
          verified_at: updated,
        } = row;
        const rule = games[game];
        if (
          !rule ||
          !Number.isSafeInteger(id) ||
          !Array.isArray(numbers) ||
          numbers.length !== rule.size ||
          numbers.some(
            (n) => !Number.isInteger(n) || n < rule.min || n > rule.max,
          ) ||
          (!quiniela(game) && new Set(numbers).size !== rule.size)
        )
          throw Error("invalid");
        approvedURL(game, url);
        const rows = (history[game] ??= []);
        if (rows.at(-1)?.date === date) throw Error("duplicate");
        rows.push({ date, id, numbers, url, updated });
        if (!checked || Date.parse(updated) > Date.parse(checked))
          checked = updated;
      }
      offset += data.length;
    } while (offset < total);
    let prize;
    if (history[0]?.length) {
      const day = argentinaDay();
      const { data } = await db
        .from("jackpots")
        .select("date:draw_date,amount:amount_ars,scope,url:extract_url")
        .eq("game", 0)
        .gte("draw_date", day)
        .order("draw_date")
        .order("checked_at", { ascending: false })
        .limit(5);
      prize = data?.find((p) => validPrize(p, day, history[0][0].date));
    }
    return {
      prize,
      history,
      checked,
      connection: "Conectada",
      meanings: meanings.data.map((row) => row.meaning),
    };
  } catch {
    return { history: {}, connection: "Consulta fallida" };
  }
}
