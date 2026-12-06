# Cálculo de Costo - Chromascan — decisiones fijas

Estas son decisiones que el usuario (Gabriel) ya tomó. No volver a preguntarlas: aplicarlas directamente.

## Flujo de trabajo

- **URL pública de la app en Render**: https://proyecto-costo-colores.onrender.com — plan gratuito, así que si no tuvo tráfico en ~15 min se "duerme" y el primer acceso tarda unos segundos en cargar (cold start); es esperado, no un bug.
- **Nunca hacer `git push` sin confirmación explícita del usuario.** Cada push dispara un redeploy automático en Render. Trabajar primero en el sandbox; recién pushear cuando el usuario lo pida con algo como "pushealo".
  - **Excepción — cambios solo en `docs/`** (decisión del usuario, 2026-11-30): si los commits a subir tocan **únicamente** archivos dentro de `docs/` (la bóveda de Obsidian), pushear, abrir el PR a `main` y mergearlo sin preguntar, y avisar después. Si un mismo push incluye cualquier archivo fuera de `docs/` (código, `CLAUDE.md`, `.gitignore`, etc.), vuelve a regir la regla general: pedir confirmación.
- Este sandbox **no tiene acceso a `onrender.com`** (bloqueado por política de red). No se puede verificar nada directamente en Render; el usuario manda screenshots y yo doy instrucciones exactas de click a click, o opero la herramienta yo mismo vía Playwright contra el sandbox cuando el usuario lo pide.
- Los servidores de desarrollo del sandbox (Postgres, backend, Vite) se caen seguido (reinicios del contenedor). Reiniciar en este orden: `service postgresql start` → verificar con `psql -d calculadora -c "SELECT 1;"` → `nohup npx tsx src/index.ts &` (desde `server/`) → `nohup npx vite --port 5173 &` (desde `client/`). Si el contenedor es nuevo (otro mes), el rol `calc_app` y la base `calculadora` locales no existen — crearlos (`CREATE ROLE calc_app WITH LOGIN PASSWORD 'devpass';` y `CREATE DATABASE calculadora OWNER calc_app;` como superusuario `postgres`), escribir `server/.env` con `DATABASE_URL="postgresql://calc_app:devpass@localhost:5432/calculadora"` y `PORT=4000`, y correr `npx prisma migrate deploy` + `npm run seed`.
- **Verificar SIEMPRE con `npm run build` (cliente y servidor), nunca con `tsc --noEmit` suelto, antes de pushear.** Incidente real (2026-12-04): `tsc --noEmit` en `client/` no detectó una variable sin usar (`error TS6133`) porque el `tsconfig.json` raíz del cliente es solo un puntero de `references` (`"files": []`) — correrlo así no chequea nada real. El build real usa `tsc -b` (`npm run build` = `"tsc -b && vite build"`), que sí lo detecta. Esa variable sin usar rompió el build de Docker en Render y **bloqueó 3 deploys seguidos durante más de un día** sin que se notara, porque este sandbox no tiene acceso a Render para ver el estado de los deploys — cada commit parecía "verificado" (typecheck y tests en verde) pero nunca llegaba a producción. Señal de alarma a futuro: si el usuario reporta que algo "sigue sin funcionar" pese a confirmaciones repetidas de deploy, pedir el log de build del deploy en Render (pestaña Events → click en la fila del commit) antes de seguir buscando la causa en el código de la app.

## Base de datos de producción: Supabase (no Render)

- La base de Render se usó originalmente, pero **Render borra las bases Postgres gratuitas a los 30 días** (no solo las "duerme" como al Web Service) — eso pasó el 2026-10-29 y se perdió toda la data real cargada hasta ese momento (decisión del usuario: no pagar para recuperarla, se re-importa todo de nuevo).
- Desde esa fecha, la base de producción vive en **Supabase** (proyecto `calculo-costo-chromascan`, org "Gzenobi's Org", región `sa-east-1`), conectada vía la variable `DATABASE_URL` en el Web Service de Render — el Web Service de Render en sí **no** expira ni tiene ese límite de 30 días, solo la base.
- **Importante — conexión IPv4 obligatoria**: la conexión "directa" de Supabase (`db.<ref>.supabase.co:5432`) es IPv6-only y Render no tiene salida IPv6, así que esa URL nunca conecta desde Render (error `P1001: Can't reach database server`). Hay que usar uno de los *poolers* de Supabase (IPv4):
  - **Session pooler** (host `aws-*.pooler.supabase.com`, puerto **5432**, usuario `postgres.<project-ref>`) — es el que funciona para `prisma migrate deploy`. El **Transaction pooler** (mismo host, puerto 6543) se cuelga en el paso de migración porque Prisma necesita un advisory lock que el modo transacción de pgbouncer no soporta — el deploy queda colgado y Render lo cancela por timeout de puerto sin abrir nunca el servidor. Usar siempre **Session pooler**, no Transaction pooler, para la `DATABASE_URL` de este proyecto.
  - La contraseña real de la base está solo en la variable de entorno `DATABASE_URL` de Render (Environment tab del Web Service) — no se guarda en este repo ni en `server/.env` de producción.
- **RLS (Row Level Security) activo en todas las tablas, sin policies** (decisión del usuario, 2026-12-02). Bloquea todo acceso por la API pública de Supabase (roles `anon`/`authenticated`); el backend no se ve afectado porque se conecta como `postgres` (dueño de las tablas, con `BYPASSRLS`). La app nunca usa la API de Supabase ni la anon key. Además el usuario decidió apagar la **Data API** de Supabase (Project Settings → Data API) como segunda capa — si algún día se quiere usar la API o funciones de Supabase, hay que volver a prenderla y escribir policies reales.
  - **Regla: toda migración de Prisma que cree una tabla nueva activa RLS en esa misma migración** (agregar a mano `ALTER TABLE "X" ENABLE ROW LEVEL SECURITY;` al `migration.sql` generado). Motivo: `PendingImportBatch` (2026-12-02) se creó sin RLS y quedó expuesta con permisos de lectura/borrado para `anon` hasta que se detectó el mismo día. La migración `20261202210000_enable_rls_all_tables` lo activa en todas las tablas existentes.
- **El proyecto gratuito de Supabase se pausa solo tras ~1 semana sin actividad** (visto por primera vez el 2026-12-01, después de casi un mes sin tocar la app). Sí se puede reactivar sin perder datos ("Resume project" en el dashboard de Supabase), a diferencia de las bases gratuitas de Render que se borran directamente a los 30 días. Síntoma en Render: la pantalla de cold-start ("Application loading") se queda colgada sin avanzar nunca — el `CMD` del Dockerfile es `npx prisma migrate deploy && node dist/index.js`, y si Supabase está pausado esa migración nunca conecta, entonces el servidor nunca llega a abrir el puerto. Pasos para resolverlo: 1) confirmar en el dashboard de Supabase que el proyecto esté "Paused" y apretar "Resume project"; 2) esperar 2-3 minutos a que quede "Healthy" — inmediatamente después de resumir, el pooler (Supavisor) puede tardar un rato en volver a reconocer el proyecto y tirar `FATAL: tenant/user ... not found` al reintentar el deploy, no es un problema de la `DATABASE_URL`; 3) en Render, "Manual Deploy → Deploy latest commit" para que reintente la migración contra la base ya despierta.

## Importación de fórmulas/costos: lotes "preview" persistidos en base (2026-12-02)

**Bug real resuelto**: confirmar una importación de fórmulas en producción no guardaba nada (0 productos/colores/fórmulas), sin ningún error visible al usuario antes del fix. Causa raíz: el preview/commit es un flujo en dos pasos (`previewFormulaImport`/`previewCostImport` parsean y guardan el lote con un `batchId`; `commitFormulaImport`/`commitCostImport` lo buscan por ese id y recién ahí escriben en la base) y ese lote vivía en un `Map` **en memoria del proceso** de `server/src/services/ImportService.ts`. El Web Service gratuito de Render se apaga tras ~15 min sin tráfico (ver más arriba) — si pasaba ese tiempo entre analizar y confirmar (o el proceso se reiniciaba por cualquier otro motivo), el commit llegaba a un proceso nuevo sin el lote en memoria y tiraba "Lote de importación no encontrado o expirado", **sin que el frontend mostrara nada** (ver bug de abajo).
- **Fix**: el lote "preview" ahora se persiste en Postgres (modelo `PendingImportBatch` en `schema.prisma`, migración `20261202185557_add_pending_import_batch`), no en memoria — sobrevive un reinicio del proceso entre preview y commit. Se borra al confirmar (`commitFormulaImport`/`commitCostImport`) y además cualquier lote de más de 48hs sin confirmar se limpia solo la próxima vez que se crea un preview nuevo (para no acumular para siempre previews abandonados).
- **Bug relacionado, también corregido**: `analyze()`/`commit()` en `ImportFormulas.tsx` e `ImportCosts.tsx` no tenían `catch` (solo `try/finally`), así que cualquier error — incluido el de "lote expirado" de arriba — quedaba en silencio: la pantalla volvía a verse "normal" sin mensaje y sin haber importado nada. Ahora ambos muestran un cartel de error visible.
- Mejoras de performance aplicadas al mismo tiempo en `ImportService.ts` (no relacionadas a este bug puntual, pero relevantes para lotes grandes contra Supabase desde Render, donde la latencia real de red expone problemas invisibles en el Postgres local de desarrollo): la detección de colores duplicados en el preview pasó de una consulta por fórmula a una sola consulta por lote; el registro de advertencias/errores del commit pasó de una escritura por fila a un solo `createMany`; se agregó un caché de componentes (bases/concentrados) por commit para no re-consultar/crear el mismo código repetido entre fórmulas.

## Importación: revisión completa tras "presenta muchas fallas" (2026-12-03)

Después del fix de persistencia de `PendingImportBatch` (arriba), el usuario pidió una revisión completa del pipeline de importación con `/code-review` (nivel alto, 8 ángulos + verificación). Confirmó 10 bugs reales, todos corregidos en el mismo commit:

- **Clasificación "OK" con 0 filas y error real**: un archivo con formato reconocido pero que no produjo ninguna fórmula/fila junto con un error real (ej. falta una etiqueta/columna requerida) mostraba badge verde "Listo" sin haber importado nada. Ahora se clasifica `FAILED` (`previewFormulaImport`/`previewCostImport` en `ImportService.ts`).
- **Archivo no reconocido no bloqueaba el commit**: pasó de severidad WARNING a ERROR, y el frontend (`ImportFormulas.tsx`/`ImportCosts.tsx`) ahora deshabilita "Confirmar importación" si **algún** archivo no está `OK` (antes solo miraba el total de fórmulas/filas del lote completo).
- **Commit sin lock**: doble click o un reintento mientras el primer commit seguía corriendo podían duplicar todo el lote. `pendingBatches` pasó de `get()`+`delete()` al final a un `claim()` atómico (`prisma.pendingImportBatch.delete` al principio) — verificado disparando dos commits concurrentes al mismo batch: uno importa, el otro recibe "no encontrado" en vez de reimportar.
- **`ensureComponent`**: ya no reusa silenciosamente un componente existente de otro `type` (BASE/CONCENTRATE/PART_B) — tira error claro. El `findUnique`+`create` (no atómico) ahora recupera de la carrera de unique-constraint en vez de fallar la fórmula.
- **Commit de fórmulas resumible**: si falla a mitad de un lote con varios *chunks* (>20 archivos), antes el reintento volvía a pegarle a los chunks ya confirmados (y ya borrados) y se trababa. Ahora `ImportFormulas.tsx` sigue solo con los chunks pendientes.
- **`commitCostImport` sin catch por fila**: una fila mala abortaba todo el commit sin transacción, y un reintento duplicaba los `ComponentCost` ya escritos. Ahora cada fila tiene su propio try/catch, igual que `commitFormulaImport`.
- **Import de costos nunca recibió el fix de N+1** que sí se aplicó a fórmulas: `previewCostImport` hacía un `findUnique` por fila, `commitCostImport` resolvía vínculos Parte B uno por uno. Ahora todo se batchea (una sola consulta para el lote).
- **`genericFormulaParser`** (formato no-Chromascan, mapeado a mano): el volumen comercial inferido excluía silenciosamente concentrados en otra unidad que la base (ej. base en L, tint en ML) en vez de convertir, y nunca avisaba que el volumen era una suposición — violaba la regla de "nunca inventar datos" sin dar aviso. Ahora convierte con `lib/units.ts` y agrega warning.
- **`multer` en memoria**: hasta 500 archivos × 15MB = ~7.5GB posibles en RAM de un request, vs. los ~512MB del free tier de Render. Pasó a `diskStorage` (los archivos se escriben a disco durante la subida, se leen de a uno en el handler y se borran después).

Los 10 quedaron verificados con `tsc`, la suite de tests, build de producción, y pruebas reales contra el sandbox (incluyendo forzar la carrera de doble commit y confirmar que no duplica).

## Importación: lotes grandes (miles de archivos) — reintento automático + análisis resumible (2026-12-03)

Con un lote real de ~2800 archivos en producción, "Analizar archivos" venía fallando con "Failed to fetch" a mitad de camino, repetidamente, perdiendo todo el progreso cada vez (confirmado en Supabase: 512 `PendingImportBatch` de tipo FORMULAS acumulados de intentos fallidos a lo largo de varias horas, en tandas de ~2-3s entre sí que cortaban siempre a los pocos minutos — consistente con el cliente mandando los ~20 archivos por chunk uno atrás del otro y algún chunk fallando en el medio).

- **No se pudo reproducir una fuga de memoria en el sandbox**: se probó con hasta 1400 copias de un archivo real, en chunks de 20 (70 requests), con el heap de Node limitado a ~460MB (similar al límite de Render) — la memoria se estabiliza en ~157MB y no crece sin límite, ni se cayó el proceso. El causante real es más probablemente de la red/infra específica de producción (Render ↔ Supabase vía el Session pooler) que no se puede reproducir desde el sandbox (sin salida a `onrender.com`).
- **Fix aplicado, independiente de la causa exacta**: `client/src/api.ts`'s `req()` ahora reintenta automáticamente (hasta 2 veces, con backoff de 1s/2s) solo errores de **red reales** (`TypeError` — "Failed to fetch"/"NetworkError"/"Load failed", el fetch nunca llegó a tener respuesta), nunca errores de aplicación (4xx/5xx ya respondidos). Es seguro incluso para el commit (que escribe en la base) porque el `claim()` atómico del lote (ver más arriba) hace que un reintento sobre un commit que en realidad ya se había procesado reciba "lote no encontrado" en vez de reimportar.
- **`analyze()` en `ImportFormulas.tsx` ahora es resumible**, igual que ya lo era `commit()`: si se agotan los reintentos automáticos y un chunk falla igual, el preview ya analizado no se pierde — el botón pasa a decir "Continuar análisis (retomar donde quedó)" y el próximo click retoma solo los archivos pendientes, nunca vuelve a mandar los chunks ya confirmados. Verificado con Playwright forzando que un chunk agote los 3 intentos (1 inicial + 2 reintentos) y confirmando que el reintento manual solo reprocesa los chunks que faltaban.
- Se limpiaron a mano los 512 `PendingImportBatch` huérfanos en producción (se habrían purgado solos a las 48hs, pero no había motivo para esperar).
- **Si el problema persiste** incluso con reintento + resumibilidad (o sea, sigue fallando repetidamente y el usuario tiene que clickear "Continuar" muchas veces), el próximo paso sería investigar el pooler de Supabase bajo carga sostenida de requests secuenciales rápidos (cada chunk hace varias queries) — no se pudo descartar ni confirmar desde este sandbox.

### Confirmado y resuelto: el commit se quedaba "colgado" por N+1 queries, no por el pooler (2026-12-05)

El problema de arriba sí persistió: el usuario reportó un lote real de 574 archivos donde el preview ("Analizando...") funcionaba, pero el commit se quedaba trabado en "Importando... (0/29)" sin avanzar, y al final solo aparecían ~120 fórmulas en vez de las ~1100 esperadas. Se confirmó la causa raíz **consultando directo la base de Supabase de producción** (no se pudo reproducir localmente porque la latencia a Postgres local es casi nula): 909 filas `PendingImportBatch` de tipo FORMULAS huérfanas (lotes analizados pero nunca confirmados, acumuladas desde el 2026-12-03), y de las fórmulas realmente guardadas, exactamente 3 ráfagas de 40 fórmulas cada una (= 1 lote de ~20 archivos) a lo largo de varios intentos — nunca más de un lote por sesión.

- **Causa real, no el pooler de Supabase**: `commitFormulaImport`/`importOneFormula` hacían ~10-15 queries secuenciales (await uno por uno) **por cada fórmula** — `product.upsert`, `color.upsert`, `ensureComponent` de la base, `formula.create`, y un `formulaComponent.create` por cada concentrado — sin ningún batching real. Localmente eso son ~400-600 round-trips de <1ms cada uno (imperceptible). Contra Supabase desde Render, cada round-trip cuesta mucho más — un solo lote de 20 archivos (~40 fórmulas) podía tardar varios minutos en una única request HTTP, lo cual Render corta o simplemente se siente "colgado" sin ningún error visible (la barra de progreso solo avanza entre lotes, no dentro de uno).
- **Fix**: `commitFormulaImport` ahora resuelve las dependencias (producto/color/componentes) de cada fórmula en una primera fase — igual que antes, pero ya no crea la fórmula ni sus líneas todavía — y recién al final hace **2 escrituras en bloque para todo el lote**: `prisma.formula.createManyAndReturn(...)` (confirmado empíricamente que genera bien los `id` de tipo `cuid()` y respeta el orden del array de entrada) seguido de un solo `prisma.formulaComponent.createMany(...)` con las líneas de todas las fórmulas. Esto colapsa cientos de round-trips a 2 por lote. Además se agregaron `productCache`/`colorCache` (mismo patrón que el `componentCache` ya existente): con solo 3 productos y ~39 colores reales en este caso, la mayoría de los `upsert` de producto/color eran 100% redundantes dentro de un mismo lote.
- Verificado: build limpio (`npm run build` cliente y servidor), suite de tests existente en verde, importación real end-to-end contra el sandbox (archivos reales de `source-data/formulas`), y un test dedicado que fuerza un conflicto de tipo de componente a mitad de lote — confirma que una fórmula rechazada no afecta a las demás del mismo lote y que el cache de componentes no duplica códigos repetidos.
- La pantalla en blanco al navegar y volver, reportada antes en la misma conversación, **no se pudo reproducir** en varios intentos (lote chico, lote grande, ida y vuelta rápida, con latencia de red simulada para garantizar superposición real con el loop de fondo) — probablemente era esto mismo (el commit "colgado") percibido como pantalla en blanco, no un bug de React aparte.

## Identidad visual — "Taller Claro" (2026-12-02, reemplaza Night Shift)

**DECISIÓN ACTUALIZADA**: Night Shift (2026-12-01) duró menos de 24hs — el usuario pidió volver a un **estilo claro**, con una auditoría tipo `/unslop` de por medio. Resultado: paleta clara cálida ("ficha técnica de laboratorio") con un único acento, y ese acento es el **Navy oficial de AkzoNobel (`#005192`)** — pedido explícito del usuario, que marca un cambio de rumbo respecto a la decisión de octubre de "salgamos del branding de AKZO" (ver Hull & Oxide abajo). Esto **no es volver al branding AkzoNobel completo**: siguen sin reintroducirse los logos oficiales ni el manual de marca entero, solo el navy y el sky como colores.

- **Auditoría `/unslop` sobre Night Shift** encontró: fondo con tinte verde demasiado marcado, el acento ámbar usado en casi todos lados (etiquetas, íconos, botones, links, gráfico, badges — no "unos pocos por ciento de la pantalla"), grilla de 7 stat-cards idénticas en el Dashboard (lee como plantilla), pesos de encabezado en 700/800. Las correcciones de esos 4 puntos están aplicadas (ver abajo); lo que ya estaba bien (sin emojis, copy sin hype, motion sin bounce/glow) se mantuvo igual.
- Rampa neutra tibia tipo papel/ficha técnica, no gris genérico: `--bg-app #f7f4ee`, `--bg-surface #fdfbf7`, `--bg-raised #efe9df`, texto `#1f1b16`/`#5e554a`. `color-scheme: light` en `:root` de `client/src/index.css`.
- Paleta (mismos **nombres** de token Tailwind — `navy`, `sky`, `fuchsia`, `violet`, `purple`):
  - `navy` → tinta principal, oscura de nuevo `#1f1b16` (la app volvió a ser clara).
  - `sky` → **Navy oficial AkzoNobel `#005192`**, único acento: botones, links, selección, cifra destacada del hero.
  - `fuchsia` → rojo `#b91c1c` (error/destructivo).
  - `violet` → ocre `#92400e` (advertencia).
  - `purple`/`ultramarine` → verdigris `#2f6b5e` (positivo/éxito) — deliberadamente fuera de la paleta de marca, porque es un color de estado funcional, no de identidad.
  - Para gráficos categóricos de 3+ series (ej. donut Base/Concentrado/Parte B en `Calculate.tsx`) se usa la secuencia oficial completa de la marca **Navy → Sky → Purple** (`#005192` → `#008BC5` → `#542C97`), tomada literal de `references/colors.md` del skill `akzonobel-brand`, no de los tokens Tailwind de arriba.
- Tipografía: **Instrument Sans** (UI, pesos 400-600 — nada de 700/800) + **IBM Plex Mono** (códigos, cifras) vía Google Fonts en `client/index.html`.
- **Sidebar dual-rail**: la estructura (carril de íconos + panel agrupado colapsable, ver debajo en la entrada de Night Shift que sigue describiendo correctamente la estructura) no cambió, solo el retinte — ahora es **oscuro y navy** (`--rail-bg #003a5e`, `--nav-panel-bg #005192` el navy oficial, texto celeste claro) en vez del casi-negro verdoso, manteniendo su propia jerarquía de color aunque el resto de la app sea clara. Los tokens `--rail-*`/`--nav-panel-bg` son dedicados a la superficie oscura del sidebar — **nunca reutilizar ahí** `--text-primary`/`--bg-surface`/`--border-subtle`, que son para la superficie clara del contenido.
- `.badge` pasó de pill completa (`border-radius: 999px`) a `border-radius: 6px` — no todo tiene que ser una pastilla.
- Dashboard: la grilla de 7 stat-cards iguales se reemplazo por 4 compactas (Productos/Colores/Fórmulas/Última actualización) + una línea de texto chico con los 3 datos secundarios (2K/Bases/Concentrados) + el gráfico de crecimiento a ancho completo — variar los tamaños en vez de cards idénticas en fila.
- **Pendiente, no implementado**: la idea de mostrar muestras de color reales (chips) junto a cada producto/color se descartó para esta vuelta porque el modelo `Color` en `schema.prisma` no guarda ningún valor hex/RGB, solo `code`/`name`/`standard` (ej. "RAL 5015") — implementarlo de verdad requeriría agregar un campo de color a la base y al flujo de importación, no es un cambio de estilo. Si se quiere en el futuro, hay que arrancar por ahí.
- Lo que **no cambió** desde Hull & Oxide: sin logos de AkzoNobel/International **en la app** (wordmark propio "Chromascan") — única excepción: la planilla Excel exportada de la Lista de Costos (ver sección siguiente), `.panel-head` para sub-encabezados (no `.section-bar`), sin `border-l-4` en cards de alerta, nombres de producto en sentence case.

## Planilla Excel de la Lista de Costos (2026-12-04)

Pedido explícito del usuario: el Excel que exporta "Lista de Costos" (`GET /api/calculations/export/xlsx`) sale con formato de presentación, armado en `server/src/lib/costListWorkbook.ts` con **ExcelJS** (SheetJS, que se sigue usando para *leer* archivos de importación, no soporta estilos ni imágenes en su versión gratuita).

- Sin líneas de cuadrícula; **logo de International** arriba a la izquierda (`server/assets/international-logo.png`, copiado al contenedor por una línea `COPY ... ./assets` en el `Dockerfile` — si se mueve el logo, actualizar las dos cosas); 3 filas libres entre el logo y la tabla; columna A angosta y vacía como margen izquierdo.
- Encabezados en negrita con fondo gris claro (`#E7E6E6`) y línea inferior gris; filas de datos de 22pt (encabezado 30pt); anchos de columna calculados según el texto más largo.
- Montos guardados como **números reales** con formato (`0.00`, `0.0000`, `0.00%`), no como texto, para que Excel pueda sumar y ordenar; la fecha como fecha (`dd/mm/yyyy hh:mm`).
- Impresión: horizontal y ajustada al ancho de una hoja.
- El logo en el Excel **no** habilita logos dentro de la app: esa regla de Hull & Oxide/Taller Claro sigue vigente.

## Identidad visual — "Night Shift" (2026-12-01, vigente menos de 24hs, reemplazada por Taller Claro)

Entrada histórica — **ya no vigente**, reemplazada arriba. Se deja solo porque la sección de sidebar dual-rail que sigue describiendo la estructura (no el color) sigue siendo exacta.

- A diferencia de Hull & Oxide (app clara con sidebar oscuro), Night Shift fue una app oscura de punta a punta — consola de operador, casi negro, ámbar fósforo. Duró un día: el usuario la encontró demasiado parecida a sí misma en todos lados (ver auditoría unslop arriba) y pidió volver a claro.
- **Sidebar dual-rail** (`client/src/components/Sidebar.tsx`, estructura que sigue vigente): carril angosto de íconos siempre visible (56px, navegación rápida, también funciona con el panel colapsado) + panel ancho (270px) con los 10 ítems reales agrupados en 4 secciones (`Operación`: Dashboard/Calcular Color/Lista de Costos · `Catálogo`: Productos/Fórmulas de Color/Costos de Componentes · `Datos`: Importar Fórmulas/Importar Costos/Historial · `Sistema`: Configuración). El panel se puede colapsar en desktop (botón `‹`/`›`, estado local sin persistir — no sobrevive a un refresh). Los chevrons junto a cada ítem son decorativos (ningún grupo tiene sub-ítems reales todavía); si en el futuro se agregan subrutas, ahí sí conectarlos a un expand/collapse real. El drawer mobile (con arrastre "Vidrio", ver abajo) carga el carril + panel juntos como una sola superposición de 326px.

## Movimiento/interacción — "Vidrio" (2026-11-02)

**DECISIÓN TOMADA**: entre 5 personalidades de interacción propuestas (basadas en el skill `anthropic-skills:apple-design` — springs en vez de animaciones de duración fija), el usuario eligió **Vidrio**: superficies de material translúcido real (`backdrop-filter: blur`) en los paneles que de verdad se superponen a otro contenido, no como fondo decorativo en superficies que no tapan nada detrás.

- Implementado sobre la paleta Hull & Oxide (no se cambió color, solo movimiento/materialidad).
- `client/src/lib/spring.ts`: motor de spring reutilizable (`createSpring`, `rubberband`, `project`, `prefersReducedMotion`) parametrizado como Apple (damping ratio + response, no stiffness/damping crudos). Usar este motor para cualquier nueva interacción arrastrable — no CSS transitions para gestos.
- `.glass-dark` / `.glass-light` / `.glass-pop-in` en `client/src/index.css`: utilidades de vidrio, con fallback a superficie sólida bajo `prefers-reduced-transparency: reduce` y sin animación bajo `prefers-reduced-motion: reduce`.
- **Drawer mobile del Sidebar**: ya no es una transición CSS de ancho fijo — se arrastra 1:1 con el dedo/puntero, tiene rubber-band en los bordes, hereda la velocidad del gesto al soltar y proyecta el destino (como scroll con inercia). Translúcido+blur solo en mobile (overlay real sobre el contenido); en desktop vuelve a ser sólido porque ahí va en flujo normal, no superpuesto — ver el `@media (min-width: 768px)` sobre `.sidebar-drawer` en `index.css` (necesario para ganarle a las utilidades `md:` de Tailwind, que son CSS en capa y pierden contra CSS sin capa por diseño del navegador).
- Dropdown de búsqueda del Header y el modal `MappingWizard`/`CostMappingWizard` (Import Fórmulas/Costos) usan `.glass-light` + `.glass-pop-in`, anclados a su disparador (`transform-origin`).
- Header y barra superior **no** se hicieron translúcidos: en el layout actual no se superponen a contenido que scrollea debajo (están en su propia fila del flex, no flotando), así que el efecto vidrio no aportaría nada ahí sin un rediseño de layout mayor — no se hizo esa reestructuración.
- Si se agregan nuevos paneles flotantes/modales/menús, seguir el mismo patrón: `.glass-light` sobre fondo claro o `.glass-dark` sobre fondo oscuro, `.glass-pop-in` para la entrada, `transform-origin` apuntando al disparador, y el motor de `spring.ts` si hay arrastre de por medio.

## Consolidación de productos (fusión por marca)

Regla general: **nunca fusionar automáticamente por similitud de nombre** — solo fusión manual confirmada por el usuario, porque variantes de nombre a veces son productos realmente distintos.

Reglas ya confirmadas, válidas para toda fusión futura de variantes equivalentes:

- **Interthane 3230**: DECISIÓN ACTUALIZADA (2026-09-20) — por ahora, **todas** las versiones (plano, HG, SG, y cualquier variante de escritura/color de esas) se consolidan en **un solo producto** `Interthane 3230`. La separación HG (brillante) vs SG (semimate) en dos productos distintos queda pendiente para más adelante — no volver a fusionar HG y SG entre sí sin que el usuario primero re-separe este producto único.
- **Interthane 990 HS** (High Solids) es un producto distinto de **Interthane 990** liso — **nunca fusionar entre sí**. Las variantes de escritura de HS entre sí sí se fusionan (`Interthane 990HS` + `Interthane 990 HS` → un solo `Interthane 990 HS`).
- **Interthane 990 Orange** y **Interthane 990 Yellow** son variantes de nombre del mismo producto, no productos distintos → fusionan directo dentro de **Interthane 990**.
- Typos de escritura simples (ej. "Inetrthane 990", "Integard 740", "Interfuf 262", "Interseal 670 HS" vs "670HS") siempre fusionan a la grafía correcta.
- Patrón general: cuando la única diferencia es ortografía/espaciado/mayúsculas, es el mismo producto. Cuando la diferencia nombra una propiedad técnica real del producto (HS = high solids, HG/SG = brillo/acabado), son productos distintos — salvo que el usuario decida agruparlos temporalmente, como en el caso 3230 de arriba.

## Búsqueda: siempre por MARCA de producto + COLOR

- El flujo de cálculo busca por **Producto (marca)** y **Color**, nunca por base. La base a usar surge de la fórmula (Base→Parte B vía el maestro de costos), no se elige a mano.
- Por diseño, `Product.name`/`Product.code` se crean siempre desde el campo de marca del archivo de fórmula (`Linhas:`), nunca desde el código de una base — verificado en `server/src/services/ImportService.ts` (`importOneFormula`). La lista de Productos nunca debería mostrar una base como si fuera una marca; si eso aparece, es un dato de origen mal cargado a corregir puntualmente, no un problema de arquitectura.

## Bóveda de Obsidian en `docs/` (2026-11-30)

- `docs/` es una bóveda de Obsidian versionada en el repo: el usuario la abre en Obsidian en su computadora ("Abrir carpeta como bóveda" → `docs`) y la actualiza con `git pull`.
- Estructura:
  - `Inicio.md` — índice con links y el tablero de pendientes embebido.
  - `Decisiones/` — una nota por decisión (frontmatter: `tags: [decision, <área>]`, `fecha`, `estado: vigente|reemplazada`).
  - `Pendientes/` — una nota por pendiente (frontmatter: `tags: [pendiente]`, `estado`, `prioridad: alta|media|baja`, `creado`). Valores de `estado`, que son las columnas del kanban: `Por decidir`, `Listo para hacer`, `Hecho`.
  - `Pendientes.base` — tablero kanban + vista lista (Obsidian Bases) de todas las notas con tag `pendiente`.
  - `Arquitectura.canvas` — diagrama JSON Canvas de la arquitectura.
- Usar las skills del plugin `obsidian` (`obsidian:obsidian-markdown`, `obsidian:obsidian-bases`, `obsidian:json-canvas`) para editar la bóveda: wikilinks `[[...]]` entre notas, callouts, frontmatter válido.
- **Toda decisión nueva del usuario se registra en los dos lugares**: en este `CLAUDE.md` (reglas que Claude tiene que aplicar) y como nota en `docs/Decisiones/` (historial legible para el usuario, con fecha y motivo). Si una decisión reemplaza a otra, marcar la nota vieja `estado: reemplazada` y enlazar la nueva.
- Pendientes que surjan en la conversación (preguntas sin responder, tareas a futuro) → nota en `docs/Pendientes/`. Cuando se resuelven, pasar a `estado: Hecho` en vez de borrar la nota.
- Los archivos locales de Obsidian (`docs/.obsidian/workspace*.json`, caché, `.trash/`) están en `.gitignore`.

## Skill Ponytail (2026-12-02)

- Las 6 skills de Ponytail (`DietrichGebert/ponytail`, MIT) están copiadas en `.claude/skills/ponytail*`. Solo los `SKILL.md`, **sin los hooks** del plugin: no se activa sola, se usa a pedido con `/ponytail` (y `/ponytail-review`, `/ponytail-audit`, etc.).
- Para actualizarla: volver a copiar `skills/*/SKILL.md` desde el repo oficial, leyéndolos antes.

## Skill Canvas Design (2026-12-06)

- Skill oficial `canvas-design` de Anthropic (`anthropics/skills`, Apache 2.0) copiada completa en `.claude/skills/canvas-design/` (`SKILL.md` + `LICENSE.txt` + `canvas-fonts/`, sin scripts). Se usa a pedido con `/canvas-design`.
- Para actualizarla: volver a copiar `skills/canvas-design/` desde el repo oficial, leyendo el `SKILL.md` antes.

## Skill Hallmark (2026-12-06)

- Skill `hallmark` (`nutlope/hallmark`) copiada en `.claude/skills/hallmark/`, sin su hook de lint. Solo para diseños nuevos o cuando el usuario la nombra (`/hallmark ...`): **no** aplicarla por iniciativa propia sobre la UI existente, cuya identidad vigente es Taller Claro.
- Para actualizarla: `npx skills add nutlope/hallmark -g --agent claude-code` y volver a copiar `~/.claude/skills/hallmark/`, revisándola antes.

## Skills de Emil Kowalski (2026-12-06)

- Las 21 skills de `emilkowalski/skills` (MIT) están copiadas en `.claude/skills/` (`animate`, `review-animations`, `gestures`, `break-ui`, `fix-layout-shift`, `ask-emil` como router, etc.). Sin hooks.
- Asesoran sobre diseño y movimiento, pero no reemplazan decisiones ya tomadas: "Vidrio" + `client/src/lib/spring.ts` siguen siendo la base de las interacciones.
- Para actualizarlas: volver a copiar `skills/*/` desde el repo oficial, leyéndolas antes.

## Pendiente sin resolver

- La pregunta sobre "los que tienen guion, deberían ir sin guion" quedó sin responder (el usuario descartó la pregunta de aclaración). No asumir ninguna interpretación hasta que el usuario la retome.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
