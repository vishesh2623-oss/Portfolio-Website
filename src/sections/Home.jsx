import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const EngineeringHeroVisual = lazy(
  () => import("../components/EngineeringHeroVisual"),
);

function VisualPlaceholder() {
  return (
    <div className="engineering-hero-visual engineering-hero-visual--loading">
      <div className="engineering-hero-visual__ring" aria-hidden="true" />
      <div className="engineering-hero-visual__core" aria-hidden="true">
        <span>01</span>
      </div>
      <span className="engineering-hero-visual__loading-label">
        Loading assembly...
      </span>
    </div>
  );
}

const Home = () => {
  const visualRef = useRef(null);
  const [shouldLoadVisual, setShouldLoadVisual] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const element = visualRef.current;
    if (!element) return undefined;

    if (!("IntersectionObserver" in window)) {
      setShouldLoadVisual(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShouldLoadVisual(true);
        observer.disconnect();
      },
      { rootMargin: "160px" },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const enterFrom = shouldReduceMotion
    ? {}
    : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="hero-section">
      <div className="hero-section__glow hero-section__glow--one" aria-hidden="true" />
      <div className="hero-section__glow hero-section__glow--two" aria-hidden="true" />

      <div className="hero-section__content">
        <motion.div
          className="hero-intro"
          {...enterFrom}
          transition={{ duration: shouldReduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero-intro__eyebrow">
            <span className="hero-intro__status" aria-hidden="true" />
            MECHANICAL ENGINEERING · CAD · PRODUCT DESIGN
          </div>
          <p className="hero-intro__greeting">Hello, I&apos;m</p>
          <h1>Vishesh R S</h1>
          <h2>
            Mechanical Engineering Student
            <span>CAD Designer &amp; Product Design Enthusiast</span>
          </h2>
          <p className="hero-intro__description">
            I turn engineering ideas into considered designs through 3D CAD,
            mechanism development, and interactive visualisation.
          </p>

          <div className="hero-intro__actions">
            <a className="hero-button hero-button--primary" href="#projects">
              Explore projects <span aria-hidden="true">↗</span>
            </a>
            <a className="hero-button hero-button--secondary" href="#contact">
              Get in touch
            </a>
            <a
              className="hero-intro__resume"
              href="/assets/projects/final_resume.pdf"
              download="final_resume.pdf"
            >
              Download resume <span aria-hidden="true">↓</span>
            </a>
          </div>

          <div className="hero-intro__interests" aria-label="Engineering interests">
            <span>Mechanical design</span>
            <span>Engineering simulation</span>
            <span>Emerging technology</span>
          </div>
        </motion.div>

        <motion.div
          ref={visualRef}
          className="hero-visual-wrap"
          {...(shouldReduceMotion
            ? {}
            : { initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 } })}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.9,
            delay: shouldReduceMotion ? 0 : 0.12,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {shouldLoadVisual ? (
            <Suspense fallback={<VisualPlaceholder />}>
              <EngineeringHeroVisual />
            </Suspense>
          ) : (
            <VisualPlaceholder />
          )}
          <div className="hero-visual-caption">
            <span className="hero-visual-caption__index">FIG. 01</span>
            <span>Interactive gear train · conceptual study</span>
            <span className="hero-visual-caption__hint">Move to inspect</span>
          </div>
        </motion.div>
      </div>
      <a className="hero-scroll-cue" href="#about">
        <span>Scroll to explore</span>
        <span className="hero-scroll-cue__line" aria-hidden="true" />
      </a>
    </div>
  );
};

export default Home;
