---
tags: [decision, herramientas]
fecha: 2026-12-06
estado: vigente
---
# Skills de Emil Kowalski

Se agregaron al proyecto las 21 skills de **Emil Kowalski** ([emilkowalski/skills](https://github.com/emilkowalski/skills), licencia MIT): diseño de interfaces y animación (cuándo animar, springs, gestos, revisión de animaciones, saltos de layout, UI con datos extremos, etc.).

- Viven en `.claude/skills/`, igual que [[Skill Canvas Design]], [[Skill Hallmark]] y [[Skill Ponytail]], para que también las tengan las sesiones en la nube.
- Skills: `animate`, `animate-expo`, `animation-performance`, `animation-vocabulary`, `apple-design`, `ask-emil` (router: "¿cuál uso?"), `ask-sonner`, `break-ui`, `choreograph`, `emil-design-eng`, `find-animation-opportunities`, `fix-layout-shift`, `gestures`, `improve-animations`, `learn-taste`, `mobile-native`, `pick-ui-library`, `prototype`, `remove-animations`, `review-animations`, `write-swift`.
- Solo instrucciones y un script local (`fix-layout-shift/scripts/shifts.cjs`, mide saltos de layout con Playwright). Sin hooks.
- Las decisiones de movimiento ya tomadas ("Vidrio", motor `spring.ts`) siguen vigentes: estas skills asesoran, no las reemplazan.

> [!info] Actualizar
> Volver a copiar `skills/*/` desde el repo oficial, leyéndolas antes.

Relacionado: [[Flujo de trabajo con la bóveda]]
