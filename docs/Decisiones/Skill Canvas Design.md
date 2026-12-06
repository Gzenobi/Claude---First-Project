---
tags: [decision, herramientas]
fecha: 2026-12-06
estado: vigente
---
# Skill Canvas Design

Se agregó al proyecto la skill oficial **canvas-design** de Anthropic ([anthropics/skills](https://github.com/anthropics/skills/tree/main/skills/canvas-design), licencia Apache 2.0): crea piezas visuales estáticas (pósters, láminas, arte) en `.png`/`.pdf`, partiendo de una "filosofía de diseño" escrita en un `.md`.

- Vive en `.claude/skills/canvas-design/`, igual que [[Skill Ponytail]], para que también la tengan las sesiones en la nube.
- Incluye `SKILL.md`, la licencia y la carpeta `canvas-fonts/` (81 archivos de fuentes con licencia OFL, ~5,6 MB) que la skill usa para la tipografía. No trae scripts ni hooks.
- Se usa a pedido con `/canvas-design` o pidiendo un póster/lámina.

> [!info] Actualizar
> Volver a copiar `skills/canvas-design/` desde el repo oficial, leyendo el `SKILL.md` antes.

Relacionado: [[Flujo de trabajo con la bóveda]]
