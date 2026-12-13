import { motion, useReducedMotion } from "motion/react";

const Home = () => {
  const shouldReduceMotion = useReducedMotion();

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
          </div>
        </motion.div>

        <motion.div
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
          <div className="engineering-hero-visual">
            <img
              src="/assets/projects/imgascii.png"
              alt="ASCII art illustration"
            />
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
