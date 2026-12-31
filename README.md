# Tu Jugada 0.1

Prototipo de consulta de loterías argentinas en Next.js, TypeScript y Tailwind CSS. Incluye 30 sorteos ficticios por juego. Las fechas, modalidades, identificadores y números son ilustrativos. Las frecuencias no predicen resultados. No hay apuestas ni pagos.

## Desarrollo

Con Node.js 24 y npm, ejecutá desde la raíz del proyecto

```sh
npm ci
npm run dev
```

Abrí http://localhost:3000. No se necesitan credenciales. En Configuración (engranaje) podés cambiar el tema y la escala de texto. Las preferencias y combinaciones se guardan en localStorage en este navegador.

## Verificación y producción

```sh
npm test
npm run build
npm start
```

Las pruebas cubren la generación de historiales, las reglas de las combinaciones y el cálculo de frecuencias. Para verificar la interfaz, cambiá de juego y fecha, seleccioná una barra en Estadísticas y guardá una combinación. Recargá y comprobá Mis números.

## Estructura e integración

- `app/page.tsx` contiene las seis vistas, navegación y estado local.
- `app/layout.tsx`, `app/globals.css` y `app/art.tsx` definen metadatos, estilos e ilustración.
- `lib/data.ts` define juegos, contrato ResultsSource, proveedor demo y funciones estadísticas.
- `tests/` contiene pruebas con node:test.
- `public/` incluye icono y manifiesto web. Queda pendiente el soporte sin conexión.

Para integrar Supabase, consultar desde el servidor las filas verificadas por juego y modalidad, ordenadas por fecha descendente. Registrar fuente oficial, identificador y fecha de verificación. Entregar los datos normalizados a la interfaz en lugar de demo.history, adaptando los selectores a las fechas disponibles. Mantener las claves privadas en el servidor y diferenciar siempre los datos simulados.

Para desplegar, subir el proyecto con su package-lock.json a GitHub e importar el repositorio en Vercel usando el preset Next.js y Node.js 24.
