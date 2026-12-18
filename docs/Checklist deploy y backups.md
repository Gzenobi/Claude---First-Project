---
tags: [checklist, operacion]
creado: 2026-12-18
fuente: skill Project Blueprint (Gate 2 y 3, DRP) adaptada a Render + Supabase
---
# Checklist de deploy y backups

Armada con la skill [[Skill Project Blueprint]], **solo** con sus piezas de deploy (Gate 2 / Gate 3) y recuperación (DRP), adaptadas a esta app: Render (Web Service gratuito) + Supabase (base gratuita). No se corrió el scaffold completo.

Leyenda: ✅ cumple · ⚠️ cumple a medias / riesgo conocido · ❌ no cumple · ❓ falta decidir · N/A no aplica (con motivo).

---

## 1. Antes de cada push a `main` (= antes de cada deploy)

Cada push a `main` redeploya en Render. Ver [[Verificar con build antes de pushear]].

- [ ] `npm run build` en `client/` **y** en `server/` sin errores (nunca `tsc --noEmit` suelto).
- [ ] `npm test` en `server/` en verde.
- [ ] Si hay migración nueva de Prisma que crea una tabla: tiene `ALTER TABLE "X" ENABLE ROW LEVEL SECURITY;` en el mismo `migration.sql` ([[RLS en Supabase]]).
- [ ] La migración es **aditiva** o tiene backfill (no borra columnas con datos sin un respaldo previo — ver §3).
- [ ] Si la migración toca datos existentes: **hacer un respaldo manual antes** (§3.3).
- [ ] Ningún secreto en el commit: `server/.env` sigue ignorado por git y la `DATABASE_URL` real vive solo en Render.
- [ ] El usuario confirmó el push (salvo cambios solo en `docs/`).

## 2. Después de cada deploy

- [ ] Render → **Events**: la fila del commit termina en **Live** (no "Build failed" ni "Cancelled"). Si falla, abrir la fila y leer el log de build.
- [ ] Abrir https://proyecto-costo-colores.onrender.com (el primer acceso puede tardar por cold start).
- [ ] Prueba rápida: Calcular Color con un producto + color conocido → da costo; Lista de Costos carga; Exportar Excel descarga.
- [ ] Probar puntualmente lo que cambió en ese deploy.
- [ ] Si la pantalla "Application loading" no avanza nunca → probable Supabase pausado (§4, escenario A).

---

## 3. Backups de la base (Supabase)

> [!warning] Conflicto a resolver
> El `README.md` (§8) registra "Sin backups automáticos de la base de datos — decisión explícita del negocio". Esa decisión es **anterior** a la pérdida total de datos del 2026-10-29 (base gratuita de Render borrada a los 30 días). La skill exige backups 3-2-1-1-0. No se asume nada: queda como pendiente [[Definir backups de la base]].

### 3.1 Estado actual contra la regla 3-2-1-1-0

| Regla | Qué pide | Hoy | Estado |
|---|---|---|---|
| **3** copias | Producción + 2 respaldos | Solo la base de Supabase | ❌ |
| **2** medios | Dos tipos de almacenamiento distintos | — | ❌ |
| **1** fuera del sitio | Otra región / proveedor / lugar | — | ❌ |
| **1** inmutable u offline | Copia que no se pueda borrar desde producción | — | ❌ |
| **0** errores al restaurar | Prueba de restauración registrada sin errores | Nunca se probó | ❌ |

> [!info] Qué se puede reconstruir y qué no
> Gran parte de la base sale de **re-importar** los Excel de costos y los archivos de fórmula (así se recuperó después del 2026-10-29). Lo que **no** se reconstruye solo:
> - la **Lista de Costos** (cálculos guardados, con Contribución e ICD editados a mano),
> - la **Configuración** (contribución e ICD por defecto, etc.),
> - las **fusiones manuales de productos** ([[Reglas de fusión de productos]]).
>
> Eso es lo que un backup tiene que cubrir sí o sí.

### 3.2 Objetivos (a definir por el usuario)

- **RPO** (cuántos datos se pueden perder como máximo): ❓ — ej. "lo cargado en la última semana".
- **RTO** (cuánto puede estar caída la app): ❓ — ej. "un día hábil".

### 3.3 Respaldo manual (se puede hacer hoy, sin cambiar código)

Mínimo recomendado mientras se decide algo mejor:

- [ ] **Lista de Costos → Exportar Excel** después de cada sesión de trabajo con cambios, y guardar el archivo en una carpeta fuera de la PC (Google Drive / OneDrive). Cubre la parte más valiosa y no reconstruible.
- [ ] Guardar en esa misma carpeta los **Excel de costos y archivos de fórmula** originales que se importaron (son la fuente para re-importar).
- [ ] Anotar en esa carpeta los valores de **Configuración** (contribución e ICD por defecto) cuando cambien.
- [ ] Opcional, más completo: un `pg_dump` de la base usando la conexión **Session pooler** (puerto 5432) — requiere tener `pg_dump` instalado y la contraseña, así que conviene que lo haga el usuario o que se automatice (ver pendiente).

### 3.4 Prueba de restauración

- [ ] ❓ Frecuencia: la skill pide al menos **mensual**. Registrar fecha y resultado acá:

| Fecha | Qué se restauró | Dónde | Errores | Quién |
|---|---|---|---|---|
| — | — | — | — | — |

Forma simple de probar: levantar la base local del sandbox, restaurar el último respaldo (dump o re-importación + Lista exportada) y comparar cantidad de productos, colores y cálculos contra producción.

---

## 4. Plan de recuperación (escenarios)

| # | Escenario | Síntoma | Qué hacer |
|---|---|---|---|
| A | **Supabase pausado** (~1 semana sin uso) | "Application loading" no avanza nunca | Supabase → **Resume project** → esperar 2-3 min a "Healthy" → Render → **Manual Deploy → Deploy latest commit**. Ver [[Base de datos en Supabase]]. |
| B | **Deploy roto** (build falla) | Cambios que "no llegan" a producción | Render → Events → abrir la fila → leer log. Arreglar y volver a pushear, o **Rollback** al deploy anterior desde Render. |
| C | **Migración rompió datos** | Errores o datos raros tras un deploy | Rollback del código en Render **no** deshace la migración. Restaurar desde el respaldo previo (§3.3) — por eso el respaldo antes de migraciones que tocan datos. |
| D | **Proyecto de Supabase borrado / perdido** | No conecta nunca, el proyecto no aparece | Crear proyecto nuevo (región `sa-east-1`) → poner la nueva `DATABASE_URL` (**Session pooler**) en Render → deploy (las migraciones crean las tablas) → restaurar dump, o re-importar costos + fórmulas, volver a cargar Lista de Costos y Configuración desde el último respaldo. |
| E | **Contraseña de la base filtrada** | — | Supabase → cambiar contraseña de la base → actualizar `DATABASE_URL` en Render → redeploy. |
| F | **Render caído / cuenta perdida** | La URL no responde | El código está en GitHub y el `Dockerfile` corre en cualquier host con Docker; crear un nuevo Web Service apuntando al repo con la misma `DATABASE_URL`. |

---

## 5. Accesos y seguridad (Gate 2 adaptado)

| ID | Control | Estado | Nota |
|---|---|---|---|
| HA-01 | **MFA** en GitHub, Render, Supabase y el mail que los recupera | ❓ | Verificarlo cuenta por cuenta; es lo más barato y lo que más protege. |
| HA-04 | Credenciales de backup separadas de producción | ❌ | No hay backups todavía (§3). Si el respaldo va a Drive, que no dependa de la `DATABASE_URL`. |
| HA-05 | Secretos fuera de git | ✅ | `server/.env` ignorado; `DATABASE_URL` real solo en Render. Falta un `.env.example` (menor). |
| — | Supabase: RLS en todas las tablas + Data API apagada | ✅ | [[RLS en Supabase]]. |
| — | La app **no tiene login**: cualquiera con la URL ve y edita todo | ⚠️ | Decisión explícita registrada en el `README.md` §8. Riesgo aceptado; es otro motivo para tener backups (alguien podría borrar datos). |
| AS-03 | Dependencias sin vulnerabilidades críticas/altas | ❌ | `npm audit` (2026-12-18): server 1 crítica + 5 altas; client 2 altas. Ver [[Actualizar dependencias vulnerables]]. |
| AS-06 | Rate limiting / WAF | N/A | App interna de pocos usuarios en plan gratuito; se revisa si se abre a más gente. |
| AS-04 | Headers de seguridad (HSTS, CSP…) | ⚠️ | No configurados en Express; Render ya sirve por HTTPS. Bajo impacto para una app interna. |
| VR-03 | Monitoreo / alertas | ⚠️ | Solo los mails de Render cuando falla un deploy — confirmar que estén activados (Render → Account → Notifications). |
| WR-01 | Checklist de lanzamiento web (SEO, analytics…) | N/A | App interna, no es un sitio público. |

---

## 6. Rutina periódica

- [ ] **Semanal** (si no hubo uso): entrar a la app una vez para que Supabase no se pause.
- [ ] **Después de cada sesión con cambios**: exportar Lista de Costos (§3.3).
- [ ] **Mensual**: prueba de restauración (§3.4) y revisar que los mails de Render lleguen.
- [ ] **Trimestral**: `npm audit` y actualizar dependencias; revisar quién tiene acceso a GitHub, Render y Supabase.

Relacionado: [[Base de datos en Supabase]] · [[Verificar con build antes de pushear]] · [[Definir backups de la base]]
