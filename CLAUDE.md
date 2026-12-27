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

## Importación de fórmulas/costos — reglas duras

Historial completo (bugs, causas, verificaciones): skill `historial-importacion` — leerla antes de tocar `ImportService.ts`, `ImportFormulas.tsx` o `ImportCosts.tsx`.

- El lote "preview" se persiste en Postgres (`PendingImportBatch`), **nunca en memoria del proceso**: Render apaga el proceso tras ~15 min sin tráfico.
- El commit toma el lote con un `claim()` atómico (borrado al principio): un doble click o un reintento no puede duplicar la importación.
- Todo lo que escriba o consulte por fila/fórmula va **en bloque** (`createMany`, `createManyAndReturn`, caches por lote). Contra Supabase desde Render cada round-trip cuesta caro: un N+1 invisible en local deja el commit "colgado" en producción.
- `analyze()`/`commit()` del frontend siempre muestran el error (nunca `try/finally` sin `catch`), son resumibles por chunk, y `req()` en `api.ts` reintenta solo errores de red reales.

## Frontend (diseño y movimiento)

Las decisiones de identidad visual ("Taller Claro") y movimiento ("Vidrio") viven en `client/CLAUDE.md`, que se carga al trabajar bajo `client/`. Decisiones nuevas de UI van ahí (y en `docs/Decisiones/`).

## Planilla Excel de la Lista de Costos (2026-12-04)

Pedido explícito del usuario: el Excel de "Lista de Costos" (`GET /api/calculations/export/xlsx`) sale con formato de presentación, armado en `server/src/lib/costListWorkbook.ts` con **ExcelJS** (SheetJS se sigue usando para *leer* archivos de importación: su versión gratuita no soporta estilos ni imágenes).

- El **logo de International** (`server/assets/international-logo.png`) llega al contenedor por una línea `COPY ... ./assets` del `Dockerfile` — si se mueve el logo, actualizar las dos cosas.
- Montos como **números reales** con formato (no texto), para que Excel pueda sumar y ordenar; fecha como fecha.
- El logo en el Excel **no** habilita logos dentro de la app.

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

## Precio de venta ICD — venta intercompany Sea Stores (2026-12-17)

Pedido explícito del usuario: además del precio sugerido por **Contribución** (margen: Precio = Costo / (1 - %), ya existente), agregar un segundo precio de venta para la venta intercompany a **Sea Stores**, llamado **ICD** en toda la UI/export. A diferencia de la Contribución, el ICD es **markup, no margen**: Precio ICD = Costo × (1 + %), default **15%**, editable por cálculo (no hay plan de reemplazar la Contribución, conviven los dos precios en paralelo).

- `server/src/services/PricingService.ts`: `calculateIcdPrice`/`icdPriceFromCost`, deliberadamente separadas de `calculateSellingPrice`/`priceFromCost` (markup vs. margen dan resultados distintos con el mismo %, igual razón por la que el archivo ya evitaba mezclar ambas fórmulas).
- `Setting.defaultIcdPct` (default 0.15) y `Calculation.icdPct`/`icdSellingPricePerLiter`/`icdSellingPricePerSet` — migración `20261217202303_add_icd_pricing` (con backfill de filas previas al 15% default, por si alguna vez corre contra una base con `Calculation` no vacía).
- UI: card dedicada en Calcular Color ("Precio de venta ICD — venta intercompany Sea Stores": % grande, barra Costo/Markup, precio por litro y por conjunto, slider editable) junto a — no en reemplazo de — el panel de Contribución existente. Mismo botón "+ Agregar a Lista" guarda ambos precios en el mismo registro, sin un botón separado.
- Lista de Costos: 3 columnas nuevas (ICD %, Precio ICD/L, Precio ICD/Conjunto) con edición inline igual que Contribución (`PUT /calculations/:id/icd`). Export Excel/CSV también las incluye.
- Configuración: campo "ICD por defecto (%)" al lado de "Contribución por defecto (%)".

## Bóveda de Obsidian en `docs/` (2026-11-30)

- `docs/` es una bóveda de Obsidian versionada en el repo: el usuario la abre en Obsidian en su computadora ("Abrir carpeta como bóveda" → `docs`) y la actualiza con `git pull`.
- Estructura:
  - `Inicio.md` — índice con links y el tablero de pendientes embebido.
  - `Decisiones/` — una nota por decisión (frontmatter: `tags: [decision, <área>]`, `fecha`, `estado: vigente|reemplazada`).
  - `Pendientes/` — una nota por pendiente (frontmatter: `tags: [pendiente]`, `estado`, `prioridad: alta|media|baja`, `creado`). Valores de `estado`, que son las columnas del kanban: `Por decidir`, `Listo para hacer`, `Hecho`.
  - `Pendientes.base` — tablero kanban + vista lista (Obsidian Bases) de todas las notas con tag `pendiente`.
  - `Arquitectura.canvas` — diagrama JSON Canvas de la arquitectura.
- Usar las skills del plugin `obsidian` (`obsidian:obsidian-markdown`, `obsidian:obsidian-bases`, `obsidian:json-canvas`) para editar la bóveda: wikilinks `[[...]]` entre notas, callouts, frontmatter válido.
- **Toda decisión nueva del usuario se registra en los dos lugares**: en este `CLAUDE.md` — o en `client/CLAUDE.md` si es de UI, o en la skill `historial-importacion` si es historial de importación — (reglas que Claude tiene que aplicar) y como nota en `docs/Decisiones/` (historial legible para el usuario, con fecha y motivo). Si una decisión reemplaza a otra, marcar la nota vieja `estado: reemplazada` y enlazar la nueva.
- Pendientes que surjan en la conversación (preguntas sin responder, tareas a futuro) → nota en `docs/Pendientes/`. Cuando se resuelven, pasar a `estado: Hecho` en vez de borrar la nota.
- Los archivos locales de Obsidian (`docs/.obsidian/workspace*.json`, caché, `.trash/`) están en `.gitignore`.

## Skills copiadas de terceros (desde 2026-12-02)

Copiadas en `.claude/skills/` **sin sus hooks** (no se activan solas). Para actualizar cualquiera: volver a copiar desde el repo oficial, leyendo el `SKILL.md` antes.

- **Ponytail** (`DietrichGebert/ponytail`): a pedido con `/ponytail`, `/ponytail-review`, `/ponytail-audit`, etc.
- **Canvas Design** (`anthropics/skills`): a pedido con `/canvas-design`.
- **Hallmark** (`nutlope/hallmark`; actualizar con `npx skills add nutlope/hallmark -g --agent claude-code` y copiar `~/.claude/skills/hallmark/`): solo para diseños nuevos o cuando el usuario la nombra — **no** aplicarla por iniciativa propia sobre la UI existente (Taller Claro).
- **Emil Kowalski** (`emilkowalski/skills`, 21 skills, `ask-emil` como router): asesoran, pero no reemplazan decisiones tomadas — "Vidrio" + `client/src/lib/spring.ts` siguen siendo la base de las interacciones.
- **Project Blueprint** (`ZeeMaicee/project-blueprint`, 2026-12-18): solo a pedido. Para proyectos nuevos; en esta app **no** correr su scaffold completo sobre `docs/` (choca con la bóveda) — usar solo piezas puntuales (checklist de deploy/backups, DRP). En su discovery, responder no a instalar `ui-ux-pro-max`.
- **Superpowers** (`obra/superpowers` v7.1.0, 14 skills, 2026-12-21): **solo a pedido** (`/brainstorming`, `/writing-plans`, `/systematic-debugging`, `/test-driven-development`, etc., o si el usuario nombra Superpowers), aunque sus descripciones digan "MUST use". No se copió `using-superpowers` (obliga a usarlas en toda conversación). Las referencias `superpowers:<nombre>` apuntan a la skill local `<nombre>`. Las reglas de este archivo mandan: nada de push/PR/merge sin confirmación, y specs y planes van a `.superpowers/` (ignorada por git), **no** a `docs/superpowers/` (es la bóveda).
- **EGM — Elephant-Goldfish Model** (`google/elephant-goldfish-model`, 2026-12-27): es un **plugin** declarado en `.claude/settings.json` (`egm@egm`), no una skill copiada. Solo a pedido (`/egm:egm`, `/egm:egm-lite`, `/egm:egm-review`, etc.). **No** correr `egm-bootstrap` sobre `docs/` (crea un `README.md` por carpeta y es la bóveda).
- **No copiar al repo skills que ya provee un plugin sincronizado de la cuenta** (2026-12-12): se borraron 30 duplicadas (paquete de video `hyperframes*`, `figma`, `frontend-design`, `find-skills`, `ui-ux-pro-max`) porque aparecían dos veces y truncaban el listado de skills.

EGM artifact directory: .egm

## Pendiente sin resolver

- La pregunta sobre "los que tienen guion, deberían ir sin guion" quedó sin responder (el usuario descartó la pregunta de aclaración). No asumir ninguna interpretación hasta que el usuario la retome.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
