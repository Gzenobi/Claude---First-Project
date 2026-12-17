# Frontend — decisiones de diseño y movimiento

Movido desde el CLAUDE.md raíz (2026-12-12): se carga solo al trabajar bajo `client/`. Los valores exactos de color/tokens están en `client/src/index.css`; acá va el porqué y las reglas.

## Identidad visual — "Taller Claro" (2026-12-02, vigente)

Reemplazó a Night Shift (2026-12-01, app oscura con ámbar, duró menos de 24hs) tras una auditoría `/unslop`. Paleta clara cálida ("ficha técnica de laboratorio") con **un único acento: el Navy oficial de AkzoNobel (`#005192`)**, pedido explícito del usuario. Esto **no es volver al branding AkzoNobel completo**: sin logos oficiales ni manual de marca, solo el navy y el sky como colores.

- La auditoría `/unslop` sobre Night Shift encontró: fondo con tinte verde demasiado marcado, el acento usado en casi todos lados, grilla de 7 stat-cards idénticas, pesos de encabezado 700/800. No reintroducir ninguno de los cuatro.
- Rampa neutra tibia tipo papel, no gris genérico. `color-scheme: light`.
- Tokens Tailwind conservan los **nombres** viejos con significado nuevo: `navy` = tinta principal, `sky` = Navy AkzoNobel (único acento: botones, links, selección, cifra destacada del hero), `fuchsia` = rojo error/destructivo, `violet` = ocre advertencia, `purple`/`ultramarine` = verdigris éxito (deliberadamente fuera de la paleta de marca: es un color de estado, no de identidad).
- Gráficos categóricos de 3+ series (ej. donut Base/Concentrado/Parte B en `Calculate.tsx`): secuencia oficial **Navy → Sky → Purple** (`#005192` → `#008BC5` → `#542C97`), tomada de `references/colors.md` del skill `akzonobel-brand`, no de los tokens Tailwind.
- Tipografía: Instrument Sans (UI, pesos 400-600 — nada de 700/800) + IBM Plex Mono (códigos, cifras).
- **Sidebar dual-rail** (`components/Sidebar.tsx`): oscuro y navy aunque el resto sea claro. Los tokens `--rail-*`/`--nav-panel-bg` son dedicados a esa superficie oscura — **nunca reutilizar ahí** `--text-primary`/`--bg-surface`/`--border-subtle`. Los chevrons junto a cada ítem son decorativos (ningún grupo tiene sub-ítems); si se agregan subrutas, conectarlos a un expand/collapse real. El colapso del panel no persiste a un refresh (estado local, a propósito).
- `.badge` con `border-radius: 6px`, no pill completa.
- Dashboard: tamaños variados (4 cards compactas + línea de texto secundaria + gráfico a ancho completo), no cards idénticas en fila.
- **Pendiente, no implementado**: muestras de color (chips) junto a producto/color. El modelo `Color` no guarda hex/RGB (solo `code`/`name`/`standard`) — requeriría un campo nuevo en la base y en la importación, no es un cambio de estilo.
- Lo que no cambió desde Hull & Oxide: sin logos de AkzoNobel/International **en la app** (wordmark propio "Chromascan"; única excepción: el Excel exportado de la Lista de Costos), `.panel-head` para sub-encabezados (no `.section-bar`), sin `border-l-4` en cards de alerta, nombres de producto en sentence case.

## Movimiento/interacción — "Vidrio" (2026-11-02)

Elegido entre 5 personalidades de interacción (basadas en `apple-design`, springs en vez de duraciones fijas): superficies translúcidas reales (`backdrop-filter: blur`) **solo** en paneles que de verdad se superponen a otro contenido, no como fondo decorativo.

- `src/lib/spring.ts`: motor de spring (damping ratio + response, estilo Apple). Usarlo para toda interacción arrastrable — no CSS transitions para gestos.
- `.glass-dark` / `.glass-light` / `.glass-pop-in` en `src/index.css`, con fallback sólido bajo `prefers-reduced-transparency` y sin animación bajo `prefers-reduced-motion`.
- Drawer mobile del Sidebar: arrastre 1:1, rubber-band, hereda velocidad y proyecta el destino. Translúcido solo en mobile; en desktop es sólido porque va en flujo normal — ver el `@media (min-width: 768px)` sobre `.sidebar-drawer` (CSS sin capa, necesario para ganarle a las utilidades `md:` de Tailwind, que van en capa).
- Header y barra superior **no** son translúcidos: no se superponen a contenido que scrollea, el efecto no aportaría nada sin un rediseño de layout.
- Paneles flotantes/modales/menús nuevos: `.glass-light` sobre fondo claro o `.glass-dark` sobre oscuro, `.glass-pop-in` para la entrada, `transform-origin` apuntando al disparador, y `spring.ts` si hay arrastre.
