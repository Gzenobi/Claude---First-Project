---
tags: [decision, flujo-de-trabajo]
fecha: 2026-11-30
estado: vigente
---
# Flujo de trabajo con la bóveda

Decisiones sobre cómo trabaja Claude con esta bóveda:

- **Push libre para `docs/`**: si un cambio toca solo archivos de `docs/`, Claude lo pushea, abre el PR y lo mergea a `main` sin preguntar, y avisa después. Si toca cualquier otra cosa (código, `CLAUDE.md`, etc.), sigue pidiendo confirmación.
- **Decisiones en dos lugares**: cada decisión nueva queda en el `CLAUDE.md` (reglas para Claude) y como nota en `Decisiones/` (historial con fecha y motivo).
- **Pendientes como notas**: lo que queda abierto en una conversación se anota en `Pendientes/`; al resolverse pasa a `Hecho`, no se borra.

> [!info] Motivo
> Los cambios en `docs/` no afectan la app (el redeploy de Render queda igual), así que pedir confirmación en cada uno solo agregaba fricción.

Relacionado: [[Inicio]] · [[Base de datos en Supabase]]
