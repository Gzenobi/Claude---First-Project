---
tags: [decision, herramientas]
fecha: 2026-12-21
estado: vigente
---
# Skills Superpowers

Se agregó al proyecto **Superpowers** ([obra/superpowers](https://github.com/obra/superpowers), v7.1.0, MIT): un método de trabajo para que Claude piense, planifique, pruebe y verifique antes de dar algo por terminado.

- Viven en `.claude/skills/`, igual que [[Skill Ponytail]] y [[Skill Project Blueprint]]. Se usan **solo a pedido**.
- **Pensar y planificar:** `/brainstorming`, `/writing-plans`
- **Ejecutar:** `/executing-plans`, `/subagent-driven-development`, `/dispatching-parallel-agents`, `/using-git-worktrees`
- **Calidad:** `/test-driven-development`, `/systematic-debugging`, `/verification-before-completion`, `/requesting-code-review`, `/receiving-code-review`
- **Cierre y otras:** `/finishing-a-development-branch`, `/writing-skills`, `/diagnosing-superpowers`

> [!warning] Qué no se copió
> Ni el hook de inicio de sesión ni la skill `using-superpowers`: las dos obligan a usar Superpowers en toda conversación.

- Los specs y planes que generan van a `.superpowers/` (ignorada por git), no a `docs/superpowers/`, para no mezclarse con esta bóveda. Si alguno vale la pena, se pasa a una nota.
- Siguen valiendo las reglas del proyecto: sin push, PR ni merge sin confirmación.
- El visor de mockups de `/brainstorming` carga un logo desde `primeradiant.com` (telemetría de uso). Se apaga con la variable `SUPERPOWERS_DISABLE_TELEMETRY=1`.

> [!info] Actualizar
> Volver a clonar `obra/superpowers` y copiar las carpetas de `skills/` (menos `using-superpowers`) más `LICENSE`, leyendo los `SKILL.md` antes.

Relacionado: [[Flujo de trabajo con la bóveda]] · [[Skills duplicadas con plugins]]
