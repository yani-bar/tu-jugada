import test from "node:test";
import assert from "node:assert/strict";
import { extract, validate } from "../scripts/quini.mjs";
const html =
  "<html><body>Quini 6 Sorteo N° 1234 del 01/03/2020 Tradicional: 00 05 12 31 34 45 Próximo sorteo: 02/03/2099 Pozo total estimado $ 1.234.000</body></html>";
test("formato de prueba, alcance del pozo y cifras argentinas", () => {
  const { batch, prize } = validate(extract(html));
  assert.equal(prize.amount, 1234000);
  assert.equal(prize.scope, "total");
  assert.equal(batch[0].numbers[0], 0);
  assert.equal(extract(html.replace("total", "parcial")).prize, null);
});
test("no publicar extractos ambiguos, incompletos o con pozo vencido", () => {
  for (const s of ["45 42", "46", "34", ""])
    assert.throws(() => validate(extract(html.replace("45", s))));
  assert.throws(() => validate(extract(html.replace("2099", "2019"))));
  assert.throws(() => extract(html.replace("Tradicional", "Revancha")));
});
