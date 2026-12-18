---
tags: [pendiente]
estado: Listo para hacer
prioridad: media
creado: 2026-12-18
---
# Actualizar dependencias vulnerables

`npm audit --omit=dev` del 2026-12-18:

- **server**: 1 crítica (`proxy-addr`), 5 altas (`body-parser`, `exceljs`, `unzipper`, `zod`, `xlsx`), 7 moderadas.
- **client**: 2 altas (`react-router`, `xlsx`), 1 moderada.

Casi todas tienen arreglo con `npm audit fix`. `xlsx` (SheetJS) **no** tiene arreglo en npm: la versión gratuita actualizada se distribuye desde el CDN de SheetJS — evaluarlo aparte, porque es la librería que lee los archivos de importación.

Es un cambio de código: probar con `npm run build` + `npm test` y confirmar antes del push. Ver [[Checklist deploy y backups]] §5.
