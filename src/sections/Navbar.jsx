/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { navLinks } from "../constants";

function Navigation({ activeSection, onClick, mobile = false }) {
  return (
    <ul className={`site-nav__links${mobile ? " site-nav__links--mobile" : ""}`}>
      {navLinks.map((link) => {
        const active = activeSection === link.href.slice(1);
        return (
          <li key={link.href}>
            <a
              className={`site-nav__link${active ? " is-active" : ""}`}
              href={link.href}
              aria-current={active ? "location" : undefined}
              onClick={onClick}
            >
              {link.name}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });

    const sections = navLinks
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter(Boolean);

    if (!("IntersectionObserver" in window)) {
      return () => window.removeEventListener("scroll", updateScrollState);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0, 0.1, 0.25, 0.5] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      observer.disconnect();
    };
  }, []);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className={`site-nav${isScrolled ? " site-nav--scrolled" : ""}`}>
      <div className="site-nav__inner">
        <a href="#home" className="site-nav__brand" onClick={closeMenu}>
          <span className="site-nav__monogram">V</span>
          <span>Vishesh R S</span>
        </a>
        <nav className="site-nav__desktop" aria-label="Main navigation">
          <Navigation activeSection={activeSection} />
        </nav>
        <button
          type="button"
          className="site-nav__toggle"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          <span />
          <span />
        </button>
      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.nav
            id="mobile-navigation"
            className="site-nav__mobile"
            aria-label="Mobile navigation"
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
          >
            <Navigation
              activeSection={activeSection}
              onClick={closeMenu}
              mobile
            />
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
