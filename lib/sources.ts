const cas = "https://cas.gob.ar/juegos/sorteos/resultados?juego=telekino";
export const sources = [
  "https://apps.loteriasantafe.gov.ar/Extractos/paginas/mostrarQuini6.xhtml",
  "https://loto.loteriadelaciudad.gob.ar/",
  "https://www.loteriasantafe.gov.ar/",
  cas,
  "https://loteria.gba.gob.ar/resultados",
  "https://loteria.gba.gob.ar/resultados",
  "https://quiniela.loteriadelaciudad.gob.ar/",
  "https://quiniela.loteriadelaciudad.gob.ar/",
  cas,
];
export function approvedURL(game: number, value: string) {
  const u = new URL(value);
  if (
    !sources[game] ||
    u.origin !== new URL(sources[game]).origin ||
    u.username ||
    u.password
  )
    throw Error("Origen incorrecto");
  return u;
}
