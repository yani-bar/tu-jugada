import { approvedURL } from "./sources.ts";
export type Prize = {
  date: string;
  amount: number;
  scope: "total" | "tradicional";
  url: string;
};
export function validPrize(p: Prize, day: string, last: string) {
  try {
    approvedURL(0, p.url);
    return (
      ["total", "tradicional"].includes(p.scope) &&
      Number.isSafeInteger(p.amount) &&
      p.amount > 0 &&
      /^\d{4}-\d\d-\d\d$/.test(p.date) &&
      new Date(p.date).toISOString().slice(0, 10) === p.date &&
      p.date >= day &&
      p.date > last
    );
  } catch {
    return false;
  }
}
