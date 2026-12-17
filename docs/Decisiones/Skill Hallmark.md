---
tags: [decision, herramientas]
fecha: 2026-12-06
estado: vigente
---
# Skill Hallmark

Se agregó al proyecto la skill **Hallmark** ([nutlope/hallmark](https://github.com/nutlope/hallmark)): guía de diseño para páginas web nuevas que "parezcan diseñadas, no generadas" (tokens obligatorios, foco visible, sin métricas inventadas, etc.).

- Vive en `.claude/skills/hallmark/`, igual que [[Skill Canvas Design]] y [[Skill Ponytail]], para que también la tengan las sesiones en la nube.
- **No se aplica sola sobre la app existente**: la propia skill indica usarla solo en diseños nuevos, o cuando se la nombra (`/hallmark audit <ruta>`, `/hallmark redesign <ruta>`). La identidad vigente sigue siendo "Taller Claro" (ver `CLAUDE.md`).
- Trae scripts locales (linter `sloplint`, capturas con Puppeteer). El único que sale a internet es la generación de imágenes con Together AI, y solo si existe `TOGETHER_API_KEY` y se pide. Su hook de lint **no** se instaló.

> [!info] Actualizar
> `npx skills add nutlope/hallmark -g --agent claude-code` y volver a copiar `~/.claude/skills/hallmark/` al repo, revisándola antes.

Relacionado: [[Flujo de trabajo con la bóveda]]
