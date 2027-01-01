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

## Estructura y despliegue

- app/page.tsx consulta Supabase en el servidor y admite el archivo local como respaldo. app/dashboard.tsx contiene el inicio. app/client.tsx y app/model.ts coordinan navegación y estado. app/numbers.tsx, lab.tsx e history.tsx contienen las herramientas.
- lib/data.ts contiene reglas y demostración. lib/engine.ts calcula estadísticas y simulaciones. lib/words.ts contiene el diccionario. lib/sources.ts y scripts/import.mjs definen orígenes e importación.
- tests ejecuta pruebas unitarias con node:test. public incluye icono y manifiesto PWA. Falta el modo sin conexión.
- Para Vercel, importar la rama main de GitHub con el preset Next.js y Node 24. La demo funciona sin variables. Para conservar resultados en Vercel, cargarlos en Supabase desde un proceso administrativo.

## Supabase y Vercel

La app usa `@supabase/supabase-js` para consultas públicas desde el servidor sin sesión. El cliente para navegador de `@supabase/ssr` queda disponible en `lib/supabase/browser.ts` para las futuras sesiones. Las consultas públicas no requieren registro.

### Aplicar la migración

1. Abrí el proyecto correcto en Supabase y entrá en **SQL Editor → New query**. Si ya hay tablas propias con los mismos nombres, revisá las diferencias y hacé una copia de seguridad antes de continuar.
2. Copiá **todo** [202612010001_tu_jugada.sql](supabase/migrations/202612010001_tu_jugada.sql), desde el inicio hasta `commit;`. Pegalo y pulsá **Run** una sola vez con el rol de administración del proyecto. Usa una transacción. El archivo anterior `supabase/schema.sql` es histórico, no lo ejecutes. Si ya aplicaste aquella propuesta, la migración conserva draws y notebooks.
3. En otra consulta verificá el resultado.

```sql
select
  (select count(*) from public.modalities) as modalidades,
  (select count(*) from public.meanings) as significados,
  (select count(*) from public.draws) as sorteos;
```

Esperá 9 modalidades, 100 significados y 0 sorteos en una instalación nueva. No se insertan resultados ficticios. La API de datos de Supabase debe estar habilitada y exponer el esquema public.

4. En **Vercel → Project → Settings → Environment Variables** verificá que `NEXT_PUBLIC_SUPABASE_URL` sea la URL de ese proyecto y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` su clave publicable (prefijo `sb_publishable_`), ambas habilitadas en Production. Si cambiaron, volvé a desplegar desde **Deployments → Redeploy**. Para trabajar en local copiá `.env.example` a `.env.local`, completá esos dos valores y reiniciá Next.js. Nunca uses contraseñas, claves secretas ni service_role en variables públicas.
5. Abrí [el estado del despliegue](https://tujugada-weld.vercel.app/api/estado). También podés ejecutar `curl -i http://localhost:3000/api/estado` en local. El endpoint consulta las tablas con acceso público en cada solicitud. HTTP 200 con `supabase` igual a `Conectada`, 100 significados y el recuento de sorteos confirma la lectura desde la app. Cero sorteos indica una base accesible sin resultados verificados. HTTP 503 indica variables ausentes o consulta fallida. Revisá la URL, clave, despliegue, migración, acceso a la API de datos, políticas y validez de las filas. Un 404 puede indicar que todavía está desplegada la versión anterior. La pantalla Fuentes muestra el estado de la última carga de página.

### Alcance de esta etapa

- Se consultan las modalidades para comprobar las reglas, el catálogo para diccionario y fichas, y los sorteos verificados para resultados, estadísticas, calendarios y simulaciones. Se lee el histórico completo por páginas. Antes de incorporar un volumen grande, conviene pasar los cálculos y filtros al servidor.
- La prioridad es Supabase, luego el archivo local y por último la demo identificada. No se rellenan modalidades vacías con datos ficticios cuando hay resultados importados. No hay conexión automática a los portales oficiales.
- Cada fila de draws incluye el ID de modalidad en game, draw_id, draw_date, numbers ordenados según la extracción, extract_url del origen permitido y verified_at. Solo un proceso administrativo confiable debe insertar resultados ya cotejados. number_history deriva las posiciones del arreglo sin duplicar datos. Las estadísticas y el pálpito se siguen calculando en la app. Las tablas number_stats y daily_picks están preparadas para persistencia posterior.
- RLS permite lectura pública de catálogos, resultados y estadísticas. Las importaciones son administrativas. auth.users gestiona identidades y las tablas personales comprueban auth.uid(). La interfaz todavía guarda las preferencias, alertas, listas, combinaciones y boletas en el navegador. Faltan autenticación opcional, sincronización con consentimiento e importación administrativa automatizada.
- `npm test` prueba la migración en PostgreSQL embebido con roles de prueba, sin tocar el proyecto remoto. Para verificar producción usá el paso 5.

### Cargar resultados verificados en Supabase

Desde Fuentes → Preparar extractos o `/carga`, seleccioná la modalidad y completá un sorteo o pegá un lote JSON del formato anterior. El formulario trabaja en el navegador. En Quiniela individual acepta premios de hasta cuatro cifras y guarda las dos últimas en el orden ingresado. En JSON enviá las terminaciones ya normalizadas.

Verificá el enlace público, la fecha, la modalidad y los números contra el extracto original. Confirmá el permiso de reutilización y copiá el SQL generado. En Supabase → SQL Editor → New query ejecutalo con Run. Solo ejecutá código generado por vos desde un despliegue de confianza. Comprobá el total en `/api/estado` y recargá Inicio. La primera carga desactiva los sorteos simulados en todas las modalidades. No requiere otra migración ni claves nuevas en Vercel.

Para generar el mismo archivo desde Node 24 usá `node scripts/import.mjs --sql archivo.json > storage/lote.sql` después de crear storage. Sin archivo se consultan únicamente los feeds JSON autorizados de AUTHORIZED_FEEDS. Revisá el lote antes de ejecutarlo. No se habilitan descargas programadas por defecto. La transacción registra los totales en import_runs, omite duplicados y revierte todo ante conflictos. Las comprobaciones de formato y dominio no certifican la autenticidad de un resultado.

### Quini 6 y próximo pozo

El proceso de GitHub Actions comienza desactivado. El HTML del sitio oficial y las condiciones de reutilización siguen pendientes de cotejo. Las pruebas utilizan ejemplos sintéticos. El lector solo reconoce un extracto rotulado con número, fecha y seis números tradicionales. No navega por formularios JSF. Para históricos admite una fuente oficial JSON normalizada con hasta 5000 registros por ejecución. No consulta sitios alternativos.

1. Aplicá una vez la [segunda migración](supabase/migrations/202612010002_pozos.sql) en Supabase SQL Editor después de la primera. El acceso público es de lectura. No habilita descargas.
2. Solo tras confirmar permisos de automatización y publicación, en GitHub → Settings → Secrets and variables → Actions → Variables, creá QUINI_AUTHORIZED con valor true. Opcionalmente QUINI_FEED debe ser una URL HTTPS de apps.loteriasantafe.gov.ar con el arreglo JSON del importador o un objeto con batch (arreglo) y prize opcional. Para prize se requieren date (YYYY-MM-DD), amount (pesos argentinos enteros positivos), scope (total o tradicional) y url oficial.
3. En Actions → Quini 6 → Run workflow ejecutá sobre main. Sin QUINI_PUBLISH solo se lee y valida. Cotejá número, fecha, modalidad, números y monto contra el extracto original. Si no coincide, desactivá QUINI_AUTHORIZED y revisá el formato antes de seguir.
4. Solo una vez validado, en Supabase SQL Editor ejecutá `update public.official_sources set reuse_authorized=true where id=0;`. En GitHub Actions configurá SUPABASE_URL como variable y SUPABASE_SECRET_KEY como secreto de Actions (clave administrativa sb_secret_). Es una clave privilegiada. Restringí quién modifica main y los workflows. Nunca la uses en el navegador ni en NEXT_PUBLIC. Activá QUINI_PUBLISH con valor true.
5. La tarea se programa a las 23:37 de Argentina todos los días. Comprobá las ejecuciones en Actions y el total en /api/estado. Desactivá QUINI_PUBLISH para detener escrituras o QUINI_AUTHORIZED para suspender las consultas. Los conflictos cancelan el lote. Si el formato cambia, revisá los errores de Actions. El pozo aparece al cargar Inicio si hay histórico de Quini y un anuncio vigente posterior al último sorteo. Nunca se calcula a partir de resultados anteriores.

El importador de Santa Fe contrasta la fecha seleccionada y el número de concurso con el enlace al PDF. Registra el primer premio histórico y sus ganadores en el log de Actions. Ese monto queda fuera de la estimación futura, incluso cuando figura vacante. Solo se publica un pozo futuro con fecha y alcance explícitos.
