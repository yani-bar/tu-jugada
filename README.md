# Tu Jugada 0.3

Aplicación exploratoria en español argentino con Next.js, TypeScript y Tailwind. Se usa sin registro. No acepta apuestas ni pagos. Las frecuencias y los atrasos describen el período observado y no predicen resultados.

## Instalación

Usá Node.js 24 y npm en la raíz del repositorio.

```sh
npm ci
npm run dev
```

Abrí http://localhost:3000. No necesitás credenciales. Para producción, detené el servidor de desarrollo y ejecutá los siguientes comandos.

```sh
npm test
npm run build
npm start
```

Para repetir el recorrido opcional en Chromium, con la aplicación de demostración corriendo y Python 3 disponible, instalá Playwright con `python -m pip install playwright` y `python -m playwright install chromium`. Ejecutá `python tests/browser.py 3000` indicando el puerto del servidor. Se comprueban las pantallas en 390 y 1360 píxeles.

## Inicio y cartones

Elegí el juego en Inicio. El pálpito usa un generador seudoaleatorio con la fecha de Buenos Aires y el juego como semilla. Se mantiene igual al recargar y cambia cada día. En Quiniela muestra tres terminaciones. Desde la tarjeta podés guardarlo o simularlo. Tocá cualquier bolilla de resultados o barra del inicio para abrir la ficha. Las barras comparan los cinco valores más altos de cada grupo con su máximo. Los empates se ordenan por número.

Telekino y Rekino comparten un cartón virtual de 15 números distintos entre 01 y 25. Los cartones reales son preimpresos. El simulador permite copiar uno o generar un ejemplo y contar coincidencias por separado. El segundo extracto solo se compara si coincide el número de sorteo y la fecha. Cada modalidad tiene historial, mapa, estadísticas y atrasos propios. No se verificaron las condiciones vigentes de premios ni se simula elegibilidad para cobrarlos. Para incorporar extractos normalizados usá dos registros independientes con los ID 3 y 8. No hay consultas en vivo a CAS.

## Recorridos

- En Inicio elegí Diccionario, buscá «cachorro» y abrí la ficha del 06. Podés guardarlo como favorito o enviarlo al simulador. La tabla es orientativa y no está cotejada por región. Las palabras relacionadas son ayudas recreativas. Las ilustraciones son diseños geométricos generados por número.
- En Estadísticas elegí una quiniela para explorar el mapa completo. Al seleccionar otras modalidades se muestran solo los números correspondientes. Activá las alertas para ver máximos observados en pantalla.
- En Combinaciones elegí números obligatorios, exclusiones, rango, terminaciones y paridad. El generador intenta hasta 500 selecciones y puede devolver menos combinaciones distintas que las solicitadas. Guardá dos del mismo juego para compararlas en Duelo.
- En el simulador elegí modalidad y sorteo. En Quiniela se comparan de 1 a 20 terminaciones distintas contra las primeras 1, 5, 10 o 20 posiciones. Es un ejercicio de coincidencias, sin equivalencia monetaria. No se calcularon costos ni premios por falta de datos oficiales verificados.
- En Mis números guardá listas y recuerdos. El calendario compara dos fechas y muestra recuerdos con igual día y mes. Preferencias, favoritos, notas, combinaciones, boletas e historial quedan en localStorage bajo jugada-v1. Borrar los datos del navegador elimina el cuaderno.
- El engranaje permite aumentar la letra y cambiar de tema.

## Cálculos y cobertura

Los sorteos se ordenan del más reciente al más antiguo. Cada número cuenta como máximo una vez por sorteo, incluso si se repite en diferentes posiciones. El atraso actual es la cantidad de sorteos consecutivos sin aparición desde el más reciente. El récord incluye las rachas parciales en ambos extremos de la ventana. Si nunca apareció, ambos valores son el largo de la ventana. El intervalo medio es la distancia media en sorteos entre apariciones consecutivas. Para calcularlo hacen falta dos apariciones. En Duelo se suma la cantidad de números distintos acertados en cada sorteo. Las comparaciones por jurisdicción usan las fechas disponibles indicadas para cada serie. Las coincidencias cruzadas requieren igual fecha y turno.

## Datos e importación

**Ninguna fuente oficial está conectada.** El proxy del entorno restringió las consultas, incluida CAS, con HTTP 403. No se verificaron permisos de reutilización ni formatos de origen. El panel Fuentes incluye los enlaces y el estado. Sin históricos se generan 30 sorteos ficticios por modalidad, con fechas y reglas ilustrativas. Al importar un histórico, las modalidades sin datos quedan vacías y se desactiva la demostración globalmente.

| ID | Modalidad | Página pendiente de verificación |
|---|---|---|
|0|Quini 6 Tradicional|[Santa Fe](https://apps.loteriasantafe.gov.ar/Extractos/paginas/mostrarQuini6.xhtml)|
|1|Loto Plus Tradicional|[Ciudad](https://loto.loteriadelaciudad.gob.ar/)|
|2|Brinco|[Santa Fe](https://www.loteriasantafe.gov.ar/)|
|3|Telekino|[CAS](https://cas.gob.ar/juegos/sorteos/resultados?juego=telekino)|
|4 y 5|Quiniela Provincia, matutina y nocturna|[Provincia](https://loteria.gba.gob.ar/resultados)|
|8|Rekino|[CAS](https://cas.gob.ar/juegos/sorteos/resultados?juego=telekino)|
|6 y 7|Quiniela Ciudad, matutina y nocturna|[Ciudad](https://quiniela.loteriadelaciudad.gob.ar/)|

El importador admite JSON normalizado. No interpreta automáticamente HTML, PDF ni XML. Antes de importar, verificar autorización, modalidad, procedencia, cobertura y extracto. Usar `npm run import -- /ruta/archivo.json` desde la raíz. El archivo debe contener una lista de objetos con estos campos.

|Campo|Contenido|
|---|---|
|game, id|ID de modalidad y número de sorteo entero positivo|
|date|Fecha local YYYY-MM-DD|
|numbers|Lista de enteros según lib/data.ts. Para Quiniela, las últimas dos cifras de los 20 premios en orden, con repeticiones permitidas|
|url|URL HTTPS del extracto en el origen configurado para el juego|
|verified|true únicamente después de cotejar el extracto. Es una declaración del importador, no una autenticación independiente|

Se rechazan filas incompletas y conflictos por modalidad con igual fecha o ID. Los duplicados idénticos se omiten. El servidor lee storage/results.json al cargar la página. El archivo está excluido de Git. No ejecutar dos importaciones simultáneas.

Para programar actualizaciones en un servidor con almacenamiento persistente, configurar AUTHORIZED_FEEDS como objeto JSON que asigna cada ID a una URL autorizada del mismo origen con el formato anterior. El comando sin archivo admite tres intentos por fuente. Solo después de verificar permisos y adaptar cada formato, instalar una entrada cron como la siguiente con Node 24 y esa variable disponibles para el proceso.

```cron
15 * * * * cd /ruta/tu-jugada && npm run import >> storage/import.log 2>&1
```

Crear storage antes de habilitar cron. Los errores se registran en stderr y el panel indica el último fallo. La tarea no está activada.

## Estructura y despliegue futuro

- app/page.tsx lee el archivo en el servidor. app/dashboard.tsx contiene el inicio. app/client.tsx y app/model.ts coordinan navegación y estado. app/numbers.tsx, lab.tsx e history.tsx contienen las herramientas.
- lib/data.ts contiene reglas y demostración. lib/engine.ts calcula estadísticas y simulaciones. lib/words.ts contiene el diccionario. lib/sources.ts y scripts/import.mjs definen orígenes e importación.
- tests ejecuta pruebas unitarias con node:test. public incluye icono y manifiesto PWA. Falta el modo sin conexión.
- Para Vercel, importar la rama main de GitHub con el preset Next.js y Node 24. La demo funciona sin variables. Para conservar importaciones en Vercel reemplazar el archivo local por almacenamiento persistente antes de programar tareas.
- supabase/schema.sql es una propuesta sin aplicar para PostgreSQL de Supabase. Incluye lectura pública de resultados y acceso por propietario a cada cuaderno con RLS. Implementar la lectura desde el servidor y la sincronización opcional con consentimiento, autenticación y control de revisión antes de activarla. Mantener las claves administrativas exclusivamente en el servidor. No subir archivos .env ni datos personales.
