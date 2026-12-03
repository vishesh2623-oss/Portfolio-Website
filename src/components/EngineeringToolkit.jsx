import { useRef, useState } from "react";
import "./EngineeringToolkit.css";

const BADGES = [
  {
    name: "SOLIDWORKS",
    tip: "3D CAD Modelling",
    cat: "CAD & DESIGN",
    icon: "/assets/logos/soildworkslogo.svg",
    desktop: [50, 35, -18, 220],
    tablet: [42, 20, -7, 185],
    mobile: [38, 20, -4, 190],
  },
  {
    name: "SOLID EDGE",
    tip: "Parametric 3D Design",
    cat: "CAD & DESIGN",
    icon: "/assets/logos/soildedge.svg",
    desktop: [52, 86, 13, 190],
    tablet: [58, 29, 5, 165],
    mobile: [63, 29, 5, 170],
  },
  {
    name: "CATIA",
    tip: "Mechanical Design",
    cat: "CAD & DESIGN",
    icon: "/assets/logos/catialogo.svg",
    desktop: [16, 76, -12, 165],
    tablet: [42, 39, -4, 145],
    mobile: [37, 39, -3, 145],
  },
  {
    name: "Fusion 360",
    tip: "Product Design and Modelling",
    cat: "CAD & DESIGN",
    icon: "/assets/logos/fusion.svg",
    desktop: [79, 83, 16, 185],
    tablet: [58, 48, 4, 165],
    mobile: [64, 48, 5, 170],
  },
  {
    name: "ANSYS Fluent",
    tip: "Computational Fluid Dynamics",
    cat: "SIMULATION",
    icon: "/assets/logos/ansys.svg",
    desktop: [88, 52, 78, 205],
    tablet: [42, 57, -6, 180],
    mobile: [38, 57, -4, 185],
  },
  {
    name: "ANSYS Static Structural",
    tip: "Structural Analysis",
    cat: "SIMULATION",
    icon: "/assets/logos/ansys.svg",
    desktop: [23, 33, 11, 238],
    tablet: [51, 66, 3, 220],
    mobile: [53, 66, 3, 235],
  },
  {
    name: "React",
    tip: "Frontend Development",
    cat: "DEVELOPMENT",
    icon: "/assets/logos/react.svg",
    desktop: [35, 68, -14, 145],
    tablet: [58, 75, -10, 130],
    mobile: [64, 75, -7, 135],
  },
  {
    name: "Three.js",
    tip: "Interactive 3D Visualisation",
    cat: "DEVELOPMENT",
    icon: "/assets/logos/threedotjs.svg",
    desktop: [64, 55, 8, 165],
    tablet: [42, 83, 6, 145],
    mobile: [37, 83, 5, 150],
  },
  {
    name: "CFD",
    tip: "Computational Fluid Dynamics",
    cat: "SIMULATION",
    icon: null,
    desktop: [15, 43, 23, 140],
    tablet: [58, 89, 11, 125],
    mobile: [65, 89, 8, 120],
  },
  {
    name: "FEA",
    tip: "Finite Element Analysis",
    cat: "SIMULATION",
    icon: null,
    desktop: [83, 28, -21, 125],
    tablet: [49, 95, -9, 100],
    mobile: [48, 95, -2, 100],
  },
];

const getPositionStyle = (badge) => ({
  "--desktop-left": `${badge.desktop[0]}%`,
  "--desktop-top": `${badge.desktop[1]}%`,
  "--desktop-angle": `${badge.desktop[2]}deg`,
  "--desktop-width": `${badge.desktop[3]}px`,
  "--tablet-left": `${badge.tablet[0]}%`,
  "--tablet-top": `${badge.tablet[1]}%`,
  "--tablet-angle": `${badge.tablet[2]}deg`,
  "--tablet-width": `${badge.tablet[3]}px`,
  "--mobile-left": `${badge.mobile[0]}%`,
  "--mobile-top": `${badge.mobile[1]}%`,
  "--mobile-angle": `${badge.mobile[2]}deg`,
  "--mobile-width": `${badge.mobile[3]}px`,
});

const EngineeringToolkit = () => {
  const [active, setActive] = useState(null);
  const compositionRef = useRef(null);
  const dragRef = useRef(null);
  const wasDraggedRef = useRef(false);
  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (drag && drag.pointerId === event.pointerId) {
      const bounds = compositionRef.current.getBoundingClientRect();
      const deltaX = event.clientX - drag.startX;
      const deltaY = event.clientY - drag.startY;
      const centerX = Math.max(
        bounds.left + drag.width / 2,
        Math.min(bounds.right - drag.width / 2, drag.centerX + deltaX),
      );
      const centerY = Math.max(
        bounds.top + drag.height / 2,
        Math.min(bounds.bottom - drag.height / 2, drag.centerY + deltaY),
      );

      if (Math.abs(deltaX) + Math.abs(deltaY) > 4) {
        wasDraggedRef.current = true;
      }

      drag.element.style.setProperty(
        "--drag-x",
        `${drag.offsetX + centerX - drag.centerX}px`,
      );
      drag.element.style.setProperty(
        "--drag-y",
        `${drag.offsetY + centerY - drag.centerY}px`,
      );
      return;
    }

    if (reducedMotion || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointerX = (event.clientX - bounds.left) / bounds.width - 0.5;
    const pointerY = (event.clientY - bounds.top) / bounds.height - 0.5;

    compositionRef.current?.querySelectorAll("[data-depth]").forEach((pill) => {
      const depth = Number(pill.dataset.depth);
      pill.style.setProperty("--parallax-x", `${-pointerX * depth * 10}px`);
      pill.style.setProperty("--parallax-y", `${-pointerY * depth * 10}px`);
    });
  };

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const element = event.currentTarget;
    const bounds = element.getBoundingClientRect();

    dragRef.current = {
      element,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      centerX: bounds.left + bounds.width / 2,
      centerY: bounds.top + bounds.height / 2,
      width: bounds.width,
      height: bounds.height,
      offsetX: Number.parseFloat(element.style.getPropertyValue("--drag-x")) || 0,
      offsetY: Number.parseFloat(element.style.getPropertyValue("--drag-y")) || 0,
    };
    wasDraggedRef.current = false;
    element.dataset.dragging = "true";
    element.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    dragRef.current = null;
    if (drag.element.hasPointerCapture(event.pointerId)) {
      drag.element.releasePointerCapture(event.pointerId);
    }
    delete drag.element.dataset.dragging;
    drag.element.style.setProperty("--drag-x", "0px");
    drag.element.style.setProperty("--drag-y", "0px");
  };

  const clearParallax = () => {
    compositionRef.current?.querySelectorAll("[data-depth]").forEach((pill) => {
      pill.style.setProperty("--parallax-x", "0px");
      pill.style.setProperty("--parallax-y", "0px");
    });
  };

  return (
    <div className="engineering-toolkit">
      <div className="engineering-toolkit__heading">
        <p className="font-bold text-neutral-100 text-[clamp(0.92rem,2.9vw,1.4rem)] tracking-[0.14em] [text-shadow:0_0_18px_rgba(56,189,248,0.35)]">
          MY ENGINEERING TOOLKIT
        </p>
        <p className="mt-1 text-[10px] md:text-xs text-neutral-300 text-pretty px-2">
          Tools I use to transform engineering ideas into functional designs.
        </p>
      </div>

      <div
        ref={compositionRef}
        className="engineering-toolkit__field"
        onPointerMove={handlePointerMove}
        onPointerLeave={clearParallax}
      >
        {BADGES.map((badge, index) => {
          const shown = active === index;

          return (
            <div
              key={badge.name}
              className="engineering-toolkit__pill"
              data-depth={((index % 4) + 1) / 4}
              style={getPositionStyle(badge)}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <button
                type="button"
                aria-label={`${badge.name} — ${badge.cat}: ${badge.tip}`}
                aria-expanded={shown}
                onClick={() => {
                  if (wasDraggedRef.current) {
                    wasDraggedRef.current = false;
                    return;
                  }
                  setActive(shown ? null : index);
                }}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                className={`engineering-toolkit__button${shown ? " is-active" : ""}`}
              >
                {badge.icon && (
                  <span className="engineering-toolkit__logo">
                    <img src={badge.icon} alt="" loading="lazy" />
                  </span>
                )}
                <span className="engineering-toolkit__name">{badge.name}</span>
                <span
                  role="tooltip"
                  className={`engineering-toolkit__tooltip${shown ? " is-visible" : ""}`}
                >
                  {badge.cat} · {badge.tip}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EngineeringToolkit;
