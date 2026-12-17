---
tags: [decision, infraestructura]
fecha: 2026-10-29
estado: vigente
---
# Base de datos en Supabase

Render borró la base Postgres gratuita a los 30 días (2026-10-29) y se perdió la data. Desde entonces la base vive en **Supabase** (`sa-east-1`).

> [!danger] Usar Session pooler (puerto 5432)
> La conexión directa es solo IPv6 y Render no la alcanza. El Transaction pooler (6543) cuelga `prisma migrate deploy`.

## Supabase se pausa sola

El proyecto gratuito se **pausa tras ~1 semana sin uso** (visto el 2026-12-01). No se pierden datos.

> [!tip] Síntoma y arreglo
> La app en Render queda colgada en "Application loading".
> 1. En Supabase: "Resume project".
> 2. Esperar 2-3 minutos a que quede "Healthy" (antes puede tirar `tenant/user ... not found`).
> 3. En Render: Manual Deploy → "Deploy latest commit".

Relacionado: [[Arquitectura.canvas]] · [[RLS en Supabase]]
