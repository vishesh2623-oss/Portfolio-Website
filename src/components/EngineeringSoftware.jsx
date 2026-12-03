import "./EngineeringSoftware.css";

const CATALOG = [
  {
    name: "SOLIDWORKS",
    category: "CAD & DESIGN",
    tip: "3D CAD Modelling",
    icon: "soildworkslogo.svg",
  },
  {
    name: "CATIA",
    category: "CAD & DESIGN",
    tip: "Mechanical Design",
    icon: "catialogo.svg",
  },
  {
    name: "Solid Edge",
    category: "CAD & DESIGN",
    tip: "Parametric 3D Design",
    icon: "soildedge.svg",
  },
  {
    name: "Fusion 360",
    category: "CAD & DESIGN",
    tip: "Product Design and Modelling",
    icon: "fusion.svg",
  },
  {
    name: "Siemens NX",
    category: "CAD & DESIGN",
    tip: "Integrated CAD/CAM/CAE",
    icon: "Siemens-NX.svg",
  },
  {
    name: "AutoCAD",
    category: "CAD & DESIGN",
    tip: "2D Drafting & 3D Design",
    icon: "autocad.svg",
  },
  {
    name: "Creo",
    category: "CAD & DESIGN",
    tip: "Parametric Modelling",
    icon: "creo.svg",
  },
  {
    name: "FreeCAD",
    category: "CAD & DESIGN",
    tip: "Open-source Parametric CAD",
    icon: "FreeCAD.svg",
  },
  {
    name: "Onshape",
    category: "CAD & DESIGN",
    tip: "Cloud-native 3D CAD",
    icon: "onshape.svg",
  },
  {
    name: "ANSYS Fluent",
    category: "SIMULATION & ANALYSIS",
    tip: "Computational Fluid Dynamics",
    icon: "ansys.svg",
  },
  {
    name: "ANSYS Static Structural",
    category: "SIMULATION & ANALYSIS",
    tip: "Structural Analysis",
    icon: "ansys.svg",
  },
  {
    name: "MATLAB",
    category: "SIMULATION & ANALYSIS",
    tip: "Numerical Computing",
    icon: "Matlab.svg",
  },
  {
    name: "Python",
    category: "DEVELOPMENT & TECHNOLOGY",
    tip: "Programming & Automation",
    icon: "Python-logo.svg",
  },
  {
    name: "React",
    category: "DEVELOPMENT & TECHNOLOGY",
    tip: "Frontend Development",
    icon: "react.svg",
  },
  {
    name: "Three.js",
    category: "DEVELOPMENT & TECHNOLOGY",
    tip: "Interactive 3D Visualisation",
    icon: "threedotjs.svg",
  },
];

const ORBITS = [
  {
    id: "inset",
    centerX: 18,
    centerY: 49,
    radiusX: 10,
    radiusY: 46,
    duration: 44,
    direction: "normal",
  },
  {
    id: "middle",
    centerX: 50,
    centerY: 51,
    radiusX: 10,
    radiusY: 45,
    duration: 57,
    direction: "reverse",
  },
  {
    id: "outer",
    centerX: 82,
    centerY: 50,
    radiusX: 10,
    radiusY: 46,
    duration: 69,
    direction: "normal",
  },
];

function OrbitStage() {
  return (
    <div className="engineering-software__orbit-stage" aria-label="Software logos orbiting on three elliptical paths">
      <svg
        className="engineering-software__paths"
        viewBox="0 0 1000 500"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {ORBITS.map((orbit) => (
          <ellipse
            key={orbit.id}
            cx={`${orbit.centerX}%`}
            cy={`${orbit.centerY}%`}
            rx={`${orbit.radiusX}%`}
            ry={`${orbit.radiusY}%`}
          />
        ))}
      </svg>

      {ORBITS.map((orbit, orbitIndex) => {
        const items = CATALOG.filter((_, index) => index % ORBITS.length === orbitIndex);

        return items.map((item, index) => {
          const phase = index / items.length;
          const duration = orbit.duration * (0.998 + index * 0.001);
          const delay = -(duration * phase);
          const path = `ellipse(${orbit.radiusX}% ${orbit.radiusY}% at ${orbit.centerX}% ${orbit.centerY}%)`;

          return (
            <span
              key={item.name}
              className="engineering-software__traveler"
              role="img"
              style={{
                offsetPath: path,
                offsetDistance: `${phase * 100}%`,
                offsetRotate: "0deg",
                animationDuration: `${duration}s`,
                animationDelay: `${delay}s`,
                animationDirection: orbit.direction,
              }}
              aria-label={`${item.name} — ${item.tip} (${item.category})`}
              title={`${item.name} — ${item.tip}`}
            >
              <span className="engineering-software__logo">
                <img
                  src={`/assets/logos/${item.icon}`}
                  alt=""
                  loading="lazy"
                />
              </span>
            </span>
          );
        });
      })}
    </div>
  );
}

const EngineeringSoftware = () => (
  <div className="engineering-software">
    <div className="engineering-software__copy">
      <h3 className="engineering-software__heading">
        Engineering Software &amp; Tools
      </h3>
      <p className="subtext engineering-software__description">
        I specialize in 3D CAD modeling and physical simulations using
        SolidWorks, Fusion 360, Solid Edge, and ANSYS Fluent—validating stress,
        dynamics, and fluid flow before production.
      </p>
    </div>
    <OrbitStage />
  </div>
);

export default EngineeringSoftware;
