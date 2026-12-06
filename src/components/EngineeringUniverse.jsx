import { useEffect, useRef } from "react";
import createGlobe from "cobe";
import { useReducedMotion } from "motion/react";
import "./EngineeringUniverse.css";

const MARKERS = [
  { location: [19.076, 72.8777], size: 0.11 },
  { location: [13.0827, 80.2707], size: 0.075 },
  { location: [28.6139, 77.209], size: 0.075 },
  { location: [40.7128, -74.006], size: 0.055 },
  { location: [51.5072, -0.1276], size: 0.055 },
  { location: [35.6762, 139.6503], size: 0.055 },
  { location: [-23.5505, -46.6333], size: 0.055 },
];

function DottedEarth() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const widthRef = useRef(1);
  const pointerOffsetRef = useRef(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      widthRef.current = Math.max(
        1,
        Math.round(container.getBoundingClientRect().width * pixelRatio),
      );
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    let phi = 0;
    const globe = createGlobe(canvas, {
      width: widthRef.current,
      height: widthRef.current,
      devicePixelRatio: pixelRatio,
      phi,
      theta: 0.32,
      dark: 1,
      diffuse: 0.4,
      mapSamples: 20000,
      mapBrightness: 1.35,
      baseColor: [1, 1, 1],
      markerColor: [1, 1, 1],
      glowColor: [1, 1, 1],
      markers: MARKERS,
      onRender: (state) => {
        if (!reducedMotion) phi += 0.0025;
        state.phi = phi + pointerOffsetRef.current;
        state.width = widthRef.current;
        state.height = widthRef.current;
      },
    });

    canvas.style.opacity = "1";
    return () => {
      observer.disconnect();
      globe.destroy();
    };
  }, [reducedMotion]);

  const handlePointerMove = (event) => {
    if (reducedMotion) {
      pointerOffsetRef.current = 0;
      return;
    }
    if (event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const normalizedX = (event.clientX - bounds.left) / bounds.width - 0.5;
    pointerOffsetRef.current = normalizedX * 0.18;
  };

  const resetPointer = () => {
    pointerOffsetRef.current = 0;
  };

  return (
    <div
      ref={containerRef}
      className="time-zone__globe"
      aria-label="Continuously rotating dotted 3D Earth"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      <canvas ref={canvasRef} className="time-zone__canvas" />
    </div>
  );
}

const EngineeringUniverse = () => (
  <div className="time-zone">
    <div className="time-zone__copy">
      <h2 className="headtext time-zone__heading">Time Zone</h2>
      <p className="subtext time-zone__description">
        I am based in India and I am highly open to remote design work,
        internships, and collaborative engineering projects worldwide.
      </p>
    </div>
    <div className="time-zone__halo" aria-hidden="true" />
    <DottedEarth />
  </div>
);

export default EngineeringUniverse;
