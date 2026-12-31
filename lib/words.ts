export const words =
  "Huevos|Agua|Niño|San Cono|Cama|Gato|Perro|Revólver|Incendio|Arroyo|La leche|Minero|Soldado|La yeta|Borracho|Niña bonita|Anillo|Desgracia|Sangre|Pescado|La fiesta|La mujer|El loco|Cocinero|Caballo|Gallina|La misa|El peine|El cerro|San Pedro|Santa Rosa|La luz|Dinero|Cristo|La cabeza|Pajarito|Manteca|Dentista|Piedras|Lluvia|El cura|Cuchillo|Zapatillas|Balcón|La cárcel|Vino|Tomates|El muerto|Muerto que habla|Carne|El pan|Serrucho|Madre e hijo|El barco|La vaca|Los gallegos|La caída|Jorobado|Ahogado|Las plantas|La Virgen|Escopeta|Inundación|Casamiento|Llanto|Cazador|Lombriz|Mordida|Sobrinos|Vicios|Muerto en sueños|Excremento|Sorpresa|Hospital|Gente negra|Los besos|Las llamas|Piernas|La ramera|Ladrón|La bocha|Las flores|La pelea|Mal tiempo|La iglesia|Linterna|Humo|Piojos|El papa|La rata|El miedo|Excusado|El médico|Enamorado|Cementerio|Los anteojos|El marido|La mesa|Lavandera|Hermanos".split(
    "|",
  );
export const related: Record<number, string> = {
  0: "huevo desayuno",
  1: "rio mar pileta",
  2: "nene chico bebe hijo",
  5: "michi felino mascota",
  6: "can cachorro mascota perro",
  7: "pistola arma",
  8: "fuego",
  13: "mala suerte",
  14: "ebrio",
  15: "nena chica quinceañera",
  16: "alianza joya",
  19: "pez peces",
  20: "cumpleaños festejo aniversario",
  24: "potro yegua",
  32: "plata billetes pesos",
  35: "ave pajaro",
  39: "tormenta",
  43: "casa",
  44: "prision",
  47: "muerte difunto",
  52: "mama familia",
  53: "bote",
  54: "toro",
  60: "maria",
  63: "boda matrimonio novios",
  64: "lagrimas llorar",
  71: "caca",
  73: "salud",
  75: "amor beso",
  76: "fuego",
  79: "robo",
  81: "rosas jardin",
  83: "tormenta",
  89: "raton",
  92: "doctor salud",
  93: "amor pareja",
  95: "lentes gafas",
  96: "esposo",
  99: "familia hermano",
};
export const groups: Record<string, number[]> = {
  Animales: [5, 6, 19, 24, 25, 35, 54, 66, 87, 89],
  Naturaleza: [1, 8, 9, 28, 38, 39, 59, 62, 81, 83, 86],
  Objetos: [4, 7, 16, 27, 32, 41, 42, 51, 53, 61, 80, 85, 95, 97],
  Personas: [
    2, 3, 11, 12, 14, 15, 21, 22, 23, 29, 30, 33, 37, 40, 52, 55, 57, 60, 65,
    68, 74, 78, 79, 88, 92, 93, 96, 98, 99,
  ],
};
export function norm(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
export function discover(text: string) {
  return (
    [...norm(text)].reduce(
      (sum, c) =>
        sum + (/[a-z]/.test(c) ? c.charCodeAt(0) - 96 : Number(c) || 0),
      0,
    ) % 100
  );
}
