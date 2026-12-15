# /estudio/ oculta (2026-12-15)

Álvaro quitó de toda la web lo de «somos Álvaro y Yanin» mientras Undertactics sea un
solo titular (empresario individual). La carpeta empieza por `_`, así que Next no la
convierte en ruta: `/estudio/` no existe en el build.

Para volver: renombrar `_estudio` a `estudio`, devolver las fotos de
`_ocultos/estudio-fotos/` a `public/estudio/`, descomentar `QuienEstudio` en
`src/app/page.tsx` y el enlace del pie, y revisar `scripts/comprobar.mjs` (ahora usa
`/herramientas/` como interior de pruebas).
