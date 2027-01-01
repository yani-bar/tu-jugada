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

test("Santa Fe cruza el PDF y la fecha y separa el premio histórico del futuro", () => {
  const sample = `<html><body>
 <select id="form:mesSeleccionado_input"><option selected>Marzo 2020</option></select>
 <select id="form:sorteoSeleccionado_input"><option>Domingo 1 - 1234</option><option>Otro</option></select>
 <a href="https://jasper2.loteriasantafe.gov.ar/visualizaExtracto.php?param_ID_sor=4001234"></a>
 <h3>Tradicional Primer Sorteo</h3><div id="form:quini6DialogForm1">
 ${["00", "01", "03", "20", "31", "44"].map((n) => `<div class="cuadrado"><b>${n}</b></div>`).join("")}
 <table><thead><tr><th>Premio</th><th>POZO $</th><th>Ganadores</th></tr></thead>
 <tbody><tr><td>1° Premio</td><td>1.000,50</td><td>VACANTE*</td></tr></tbody></table></div>
 <div class="cuadrado"><b>45</b></div></body></html>`;
  const result = extract(sample);
  assert.equal(result.firstPrize.amount, "1.000,50");
  assert.equal(result.prize, null);
  assert.deepEqual(validate(result).batch[0].numbers, [0, 1, 3, 20, 31, 44]);
  for (const bad of ["4001234", "Domingo", "Primer Sorteo"])
    assert.throws(() => extract(sample.replace(bad, "otro")));
});
