---
tags: [decision, herramientas]
fecha: 2026-12-18
estado: vigente
---
# Skill Project Blueprint

Se agregó al proyecto la skill **Project Blueprint** ([ZeeMaicee/project-blueprint](https://github.com/ZeeMaicee/project-blueprint), MIT): hace que el agente diseñe y documente un proyecto antes de escribir código (14 documentos, `AGENTS.md`, pack de 21 docs de agentes, 3 checklists, plan por fases y gates de seguridad).

- Vive en `.claude/skills/project-blueprint/`, igual que [[Skill Hallmark]] y [[Skill Ponytail]]. Se copió solo lo que la skill usa (`SKILL.md`, `references/`, `scripts/`, `LICENSE`); no trae hooks.
- **Solo a pedido** (`/project-blueprint` o nombrándola). Pensada sobre todo para proyectos nuevos: en esta app no correr su scaffold completo sobre `docs/`, porque crearía `docs/00-index.md`, `docs/agents/`, `docs/phases/`, etc. y se mezclaría con esta bóveda.
- Para esta app sí puede servir tomar piezas puntuales: checklist de pre-deploy / backups y el plan de recuperación (DRP) para la base de Supabase.
- Sus scripts (`scaffold.sh`, `validate-docs.sh`, `preflight.sh`) solo usan bash, perl y git, sin salida a internet. Las skills de terceros opcionales (`ui-ux-pro-max`, `security-audit`) solo se instalan con un "sí" explícito en la discovery; para esta app responder **no** a `ui-ux-pro-max` (ya hay identidad "Taller Claro" y es un plugin ya sincronizado, ver [[Skills duplicadas con plugins]]).

> [!info] Actualizar
> Volver a clonar `ZeeMaicee/project-blueprint` y copiar `SKILL.md`, `references/`, `scripts/` y `LICENSE` a `.claude/skills/project-blueprint/`, leyendo el `SKILL.md` antes.

Relacionado: [[Flujo de trabajo con la bóveda]]
