---
tags: [decision, herramientas]
fecha: 2026-12-02
estado: vigente
---
# Skill Ponytail

Se agregó al proyecto la skill **Ponytail** ([DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail), licencia MIT): hace que Claude escriba solo el código que la tarea necesita, "como un senior vago".

- Vive en `.claude/skills/` del repo, así también la tienen las sesiones de Claude en la nube (su contenedor se borra al terminar, una instalación global se perdería).
- Se copiaron las 6 skills: `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `ponytail-gain`, `ponytail-help`.
- **No** se copiaron los hooks del plugin (activación automática en cada sesión, barra de estado). En el proyecto se usa a pedido con `/ponytail`.

> [!info] En la computadora
> Para usarla con hooks incluidos en Claude Code local: `/plugin marketplace add DietrichGebert/ponytail` y después instalar `ponytail` desde `/plugin`.

Relacionado: [[Flujo de trabajo con la bóveda]]
