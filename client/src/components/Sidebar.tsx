import { NavLink } from "react-router-dom";
import clsx from "clsx";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { createSpring, prefersReducedMotion, project, rubberband, type SpringHandle } from "../lib/spring";
import {
  IconDashboard,
  IconCalculate,
  IconList,
  IconProduct,
  IconFormula,
  IconTag,
  IconUploadFile,
  IconUploadSheet,
  IconHistory,
  IconSettings,
  IconClose,
  IconChevronDown,
  IconChevronLeft,
} from "./icons";

const groups = [
  {
    label: "Operación",
    items: [
      { to: "/", label: "Dashboard", icon: IconDashboard },
      { to: "/calcular", label: "Calcular Color", icon: IconCalculate },
      { to: "/lista", label: "Lista de Costos", icon: IconList },
    ],
  },
  {
    label: "Catálogo",
    items: [
      { to: "/productos", label: "Productos", icon: IconProduct },
      { to: "/formulas", label: "Fórmulas de Color", icon: IconFormula },
      { to: "/componentes", label: "Costos de Componentes", icon: IconTag },
    ],
  },
  {
    label: "Datos",
    items: [
      { to: "/importar-formulas", label: "Importar Fórmulas", icon: IconUploadFile },
      { to: "/importar-costos", label: "Importar Costos", icon: IconUploadSheet },
      { to: "/historial", label: "Historial", icon: IconHistory },
    ],
  },
  {
    label: "Sistema",
    items: [{ to: "/configuracion", label: "Configuración", icon: IconSettings }],
  },
];

const flatItems = groups.flatMap((g) => g.items);

const RAIL_WIDTH = 56;
const PANEL_WIDTH = 270;
const DRAWER_WIDTH = RAIL_WIDTH + PANEL_WIDTH; // mobile overlay carries rail + panel together

export function Sidebar({
  open,
  onClose,
  closeButtonRef,
}: {
  open: boolean;
  onClose: () => void;
  closeButtonRef: RefObject<HTMLButtonElement | null>;
}) {
  const asideRef = useRef<HTMLElement>(null);
  const springRef = useRef<SpringHandle | null>(null);
  const drag = useRef({ dragging: false, startX: 0, startPos: 0, moved: 0, hist: [] as { t: number; x: number }[] });
  const [panelOpen, setPanelOpen] = useState(true); // desktop-only: collapses the grouped panel down to the icon rail

  useEffect(() => {
    const el = asideRef.current;
    if (!el) return;
    const spring = createSpring((x) => {
      el.style.transform = `translateX(${x}px)`;
      el.style.visibility = x <= -DRAWER_WIDTH + 1 ? "hidden" : "visible";
    });
    springRef.current = spring;
    spring.jumpTo(-DRAWER_WIDTH);
    return () => spring.stop();
  }, []);

  useEffect(() => {
    const spring = springRef.current;
    if (!spring) return;
    const target = open ? 0 : -DRAWER_WIDTH;
    if (prefersReducedMotion()) {
      spring.jumpTo(target);
    } else {
      spring.goTo(target, { damping: 0.85, response: 0.34 });
    }
  }, [open]);

  function isDraggable() {
    return typeof window !== "undefined" && window.innerWidth < 768; // below md: drawer overlay, not the static desktop rail
  }

  function onPointerDown(e: ReactPointerEvent<HTMLElement>) {
    const spring = springRef.current;
    if (!spring || !isDraggable()) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    spring.stop();
    drag.current = { dragging: true, startX: e.clientX, startPos: spring.getPosition(), moved: 0, hist: [{ t: performance.now(), x: spring.getPosition() }] };
  }

  function onPointerMove(e: ReactPointerEvent<HTMLElement>) {
    const d = drag.current;
    const spring = springRef.current;
    const el = asideRef.current;
    if (!d.dragging || !spring || !el) return;
    const dx = e.clientX - d.startX;
    d.moved = Math.max(d.moved, Math.abs(dx));
    let x = d.startPos + dx;
    if (x > 0) x = rubberband(x, 120);
    else if (x < -DRAWER_WIDTH) x = -DRAWER_WIDTH - rubberband(-DRAWER_WIDTH - x, 120);
    spring.setPosition(x);
    el.style.transform = `translateX(${x}px)`;
    el.style.visibility = "visible";
    d.hist.push({ t: performance.now(), x });
    if (d.hist.length > 6) d.hist.shift();
  }

  function onPointerUp() {
    const d = drag.current;
    const spring = springRef.current;
    if (!d.dragging || !spring) return;
    d.dragging = false;
    if (d.moved < 6) return; // a tap, not a drag — let the click/nav handlers behave normally

    let v = 0;
    if (d.hist.length >= 2) {
      const a = d.hist[0];
      const b = d.hist[d.hist.length - 1];
      const dt = (b.t - a.t) / 1000;
      if (dt > 0) v = (b.x - a.x) / dt;
    }
    const pos = spring.getPosition();
    const projected = pos + project(v);
    const target = Math.abs(projected - 0) < Math.abs(projected - -DRAWER_WIDTH) ? 0 : -DRAWER_WIDTH;
    if (target === -DRAWER_WIDTH) onClose();
    if (prefersReducedMotion()) {
      spring.jumpTo(target);
    } else {
      spring.goTo(target, { damping: 0.85, response: 0.34, velocity: v });
    }
  }

  return (
    <>
      <div
        className={clsx("fixed inset-0 bg-black/40 z-30 md:hidden transition-opacity duration-200 pointer-events-none", open && "opacity-100 pointer-events-auto", !open && "opacity-0")}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={asideRef}
        className={clsx(
          "sidebar-drawer glass-dark text-white flex h-full fixed inset-y-0 left-0 z-40 shrink-0 md:relative w-[326px]",
          panelOpen ? "md:w-[326px]" : "md:w-14"
        )}
        style={{ transform: `translateX(-${DRAWER_WIDTH}px)`, visibility: "hidden", touchAction: "pan-y" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {/* narrow icon rail — always visible, quick nav even when the panel is collapsed */}
        <nav className="rail-icons w-14 shrink-0 flex flex-col items-center py-4 gap-1.5 overflow-y-auto">
          <div className="rail-brand-dot w-[30px] h-[30px] rounded-md flex items-center justify-center mb-2" aria-hidden="true">
            <span className="text-sm font-semibold">C</span>
          </div>
          {flatItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={onClose}
              title={item.label}
              aria-label={item.label}
              className={({ isActive }) => clsx("rail-icon-btn w-[38px] h-[38px] rounded-lg flex items-center justify-center active:scale-90 transition-transform", isActive && "active")}
            >
              <item.icon className="w-[18px] h-[18px]" />
            </NavLink>
          ))}
        </nav>

        {/* grouped panel — collapsible on desktop, always shown inside the mobile overlay */}
        <div className={clsx("nav-panel flex-1 min-w-0 flex flex-col overflow-y-auto", !panelOpen && "md:hidden")}>
          <div className="px-4 pt-5 pb-4 flex items-start justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="inline-block w-[9px] h-[9px] rounded-[1px] bg-sky -translate-y-px" aria-hidden="true" />
                <span className="text-lg font-semibold tracking-tight">Chromascan</span>
              </div>
              <div className="text-xs rail-subtext mt-1.5 leading-snug">Costeo y precios de color · formulación industrial</div>
            </div>
            <button
              type="button"
              className="hidden md:flex rail-collapse-btn w-[26px] h-[26px] rounded-md items-center justify-center shrink-0 active:scale-90 transition-transform"
              onClick={() => setPanelOpen(false)}
              aria-label="Contraer menú"
            >
              <IconChevronLeft className="w-4 h-4" />
            </button>
            <button
              ref={closeButtonRef}
              className="md:hidden text-white/70 hover:text-white shrink-0 active:scale-90 transition-transform"
              onClick={onClose}
              aria-label="Cerrar menú"
            >
              <IconClose className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 px-3 pb-3">
            {groups.map((group) => (
              <div key={group.label} className="mb-4">
                <div className="nav-group-label text-xs font-semibold px-2 mb-1.5">{group.label}</div>
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={onClose}
                    className={({ isActive }) =>
                      clsx("nav-panel-item flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-semibold mb-0.5 active:scale-[0.98] transition-transform", isActive && "active")
                    }
                  >
                    <item.icon className="w-4 h-4 shrink-0 nav-panel-icon" />
                    <span className="truncate">{item.label}</span>
                    <IconChevronDown className="chev w-3.5 h-3.5 shrink-0 ml-auto" />
                  </NavLink>
                ))}
              </div>
            ))}
          </div>

          <div className="px-4 py-3 text-[11px] rail-subtext border-t rail-border">v0.1 — Datos de demostración incluidos</div>
        </div>

        {/* collapsed state (desktop only): a small button to bring the panel back */}
        {!panelOpen && (
          <button
            type="button"
            onClick={() => setPanelOpen(true)}
            className="hidden md:flex rail-expand-btn absolute bottom-4 left-1/2 -translate-x-1/2 w-[30px] h-[30px] rounded-md items-center justify-center active:scale-90 transition-transform"
            aria-label="Expandir menú"
          >
            <IconChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        )}
      </aside>
    </>
  );
}
