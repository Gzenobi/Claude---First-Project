---
tags: [decision, infraestructura]
fecha: 2026-10-29
estado: vigente
---
# Base de datos en Supabase

Render borró la base Postgres gratuita a los 30 días (2026-10-29) y se perdió la data. Desde entonces la base vive en **Supabase** (`sa-east-1`).

> [!danger] Usar Session pooler (puerto 5432)
> La conexión directa es solo IPv6 y Render no la alcanza. El Transaction pooler (6543) cuelga `prisma migrate deploy`.

Relacionado: [[Arquitectura.canvas]] · [[Habilitar RLS en Supabase]]
