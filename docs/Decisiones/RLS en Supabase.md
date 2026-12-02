---
tags: [decision, infraestructura, seguridad]
fecha: 2026-12-02
estado: vigente
---
# RLS en Supabase

**Decisión**: Row Level Security queda **activo en todas las tablas**, sin policies, y la **Data API** de Supabase se apaga.

## Por qué

- La app nunca usa la API de Supabase ni la anon key: el backend Express se conecta directo por `DATABASE_URL` con el rol `postgres`, que saltea RLS. Activarlo no cambia nada para la app.
- Sin RLS, cualquiera que consiguiera la anon key podía leer y borrar datos de costos por la API pública. Riesgo chico, pero cerrarlo no cuesta nada.
- Al revisar (2026-12-02) se encontró que 15 tablas ya tenían RLS activo, pero `PendingImportBatch`, creada ese mismo día, había quedado **expuesta**. Por eso la regla de abajo.

## Qué se hizo

- RLS activado a mano en producción en `PendingImportBatch` (2026-12-02).
- Migración `20261202210000_enable_rls_all_tables` que lo activa en todas las tablas (también en el Postgres local).
- Apagar la Data API: Supabase → Project Settings → Data API. Es una segunda capa; RLS sigue como respaldo.

> [!important] Regla para tablas nuevas
> Toda migración que cree una tabla nueva activa RLS en esa misma migración (`ALTER TABLE "X" ENABLE ROW LEVEL SECURITY;`).

Resuelve [[Habilitar RLS en Supabase]] · Relacionado: [[Base de datos en Supabase]]
