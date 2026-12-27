/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { gsap, ScrollTrigger, useGSAP } from "../lib/gsap";
import Reveal from "../components/Reveal";
import StatsStrip from "../components/StatsStrip";

const certificateFolders = [
  {
    title: "Google AI Specialization",
    issuer: "Google",
    description: "",
    specialization: "/assets/projects/google ai.jpg",
    logo: "/assets/logos/google.svg",
    certificates: [
      { title: "AI Responsibly", image: "/assets/projects/ai responsibly.jpg" },
      { title: "Art of Prompt", image: "/assets/projects/art of prompt.jpg" },
      { title: "Google AI Intro", image: "/assets/projects/google ai intro.jpg" },
      { title: "AI Curve", image: "/assets/projects/ai curve.jpg" },
      { title: "Max Productivity", image: "/assets/projects/max productivity.jpg" },
    ],
  },
  {
    title: "SOLIDWORKS 3D CAD",
    issuer: "Dassault Systèmes",
    description: "",
    specialization: "/assets/projects/so1.jpg",
    logo: "/assets/logos/soildworkslogo.svg",
    certificates: [
      { title: "Sketching", image: "/assets/projects/sketching.jpg" },
      { title: "SO2", image: "/assets/projects/so2.jpg" },
      { title: "SO3", image: "/assets/projects/so3.jpg" },
      { title: "SO4", image: "/assets/projects/so4.jpg" },
      { title: "SO5", image: "/assets/projects/so5.jpg" },
    ],
  },
  {
    title: "CATIA Specialization",
    issuer: "Dassault Systèmes",
    description: "",
    specialization: "/assets/projects/catia4.jpg",
    logo: "/assets/logos/catialogo.svg",
    certificates: [
      { title: "CATIA 2", image: "/assets/projects/catia2.jpg" },
      { title: "CATIA 3", image: "/assets/projects/catia3.jpg" },
      { title: "CATIA 1", image: "/assets/projects/catia1.jpg" },
      { title: "CATIA 5", image: "/assets/projects/catia5.jpg" },
      { title: "CATIA 6", image: "/assets/projects/catia6.jpg" },
      { title: "CATIA 7", image: "/assets/projects/catia7.jpg" },
      { title: "CATIA 8", image: "/assets/projects/catia8.jpg" },
    ],
  },
];

const otherCertificates = [
  "/assets/projects/xdesign.jpg",
  "/assets/projects/additive.jpg",
  "/assets/projects/xshape.jpg",
  "/assets/projects/ai everyone.jpg",
  "/assets/projects/ai data analysis.jpg",
  "/assets/projects/intro to python.jpg",
  "/assets/projects/microsoft azure.jpg",
  "/assets/projects/basics python.jpg",
  "/assets/projects/ibm.jpg",
  "/assets/projects/nptel.jpg",
  "/assets/projects/claude.jpg",
  "/assets/projects/drug-pledge.jpg",
  "/assets/projects/auton.jpg",
  "/assets/projects/tobaccocert.jpg",
];

const achievements = ["/assets/projects/psg.jpg", "/assets/projects/ideafest.png", "/assets/projects/janatics.jpg"];
const internships = ["/assets/projects/intern.jpg"];

const solidworksBadges = [
  {
    title: "SOLIDWORKS xDesign",
    image: "/assets/projects/Soliworks xdesign.png",
  },
  {
    title: "SOLIDWORKS Additive",
    image: "/assets/projects/Solidworks Additive.png",
  },
  {
    title: "SOLIDWORKS xShape",
    image: "/assets/projects/Solidworks xshape.png",
  },
];

const headingClasses =
  "text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-green-400 via-emerald-300 to-teal-200 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]";

const CertificateGrid = ({
  title,
  images,
  stat,
  gsapReveal = false,
  statisticsStrip = false,
}) => {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useGSAP((_, contextSafe) => {
    if (!gsapReveal || shouldReduceMotion) return;

    const entries = gsap.utils.toArray(
      "[data-internship-entry]",
      containerRef.current
    );

    if (!entries.length) return;

    ScrollTrigger.batch(entries, {
      start: "top 88%",
      once: true,
      onEnter: contextSafe((batch) => {
        gsap.fromTo(
          batch,
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.12,
            ease: "power2.out",
            overwrite: true,
          }
        );
      }),
    });
  }, {
    scope: containerRef,
    dependencies: [gsapReveal, shouldReduceMotion],
    revertOnUpdate: true,
  });

  return (
    <div ref={containerRef} className="mb-20">
      {stat ? (
        gsapReveal ? (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 mb-10">
            <h2 className={`${headingClasses} min-w-0`}>{title}</h2>
            <span className={`${headingClasses} whitespace-nowrap`}>{stat}</span>
          </div>
        ) : (
          <Reveal
            as="div"
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 mb-10"
          >
            <h2 className={`${headingClasses} min-w-0`}>{title}</h2>
            <span className={`${headingClasses} whitespace-nowrap`}>{stat}</span>
          </Reveal>
        )
      ) : (
        <Reveal
          as="h2"
          className={`${headingClasses} text-center mb-10`}
        >
          {title}
        </Reveal>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
        {images.map((src, index) => {
          const CertificateCard = gsapReveal ? "div" : Reveal;

          return (
            <CertificateCard
              key={`${title}-${index}`}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-neutral-950/80 shadow-[0_0_20px_rgba(0,0,0,0.6)] hover:border-green-500/30 transition-all duration-300"
              delay={gsapReveal ? undefined : Math.min(index * 0.05, 0.3)}
              data-internship-entry={gsapReveal ? "" : undefined}
            >
              <img
                src={src}
                alt={`${title} document ${index + 1}`}
                className="w-full h-auto object-cover transform transition-transform duration-500 ease-in-out group-hover:scale-105"
              />
            </CertificateCard>
          );
        })}
      </div>
      {statisticsStrip && <StatsStrip />}
    </div>
  );
};

const CertificateFolder = ({ folder, onOpen, index, gsapReveal = false }) => {
  const FolderContainer = gsapReveal ? "div" : Reveal;

  return (
    <FolderContainer
      data-professional-certificate={gsapReveal ? "" : undefined}
      delay={gsapReveal ? undefined : index * 0.08}
    >
      <button
        type="button"
        onClick={(event) => onOpen(folder, event.currentTarget)}
        className="credential-card group"
        aria-haspopup="dialog"
      >
        <div className="credential-card__top">
          <span className="credential-card__count">
            {folder.certificates.length + 1} credentials
          </span>
        </div>
        <div className="credential-card__identity">
          <img
            src={folder.logo}
            alt={`${folder.issuer} logo`}
            className="credential-card__logo"
            loading="lazy"
          />
          <div className="credential-card__copy">
            <p>{folder.issuer}</p>
            <h3>{folder.title}</h3>
          </div>
        </div>
      </button>
    </FolderContainer>
  );
};

const CertificateModal = ({ folder, onClose, shouldReduceMotion }) => {
  const certificates = [
    {
      title: `${folder.title} — Specialization Certificate`,
      image: folder.specialization,
    },
    ...folder.certificates,
  ];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isFullViewOpen, setIsFullViewOpen] = useState(false);
  const closeButtonRef = useRef(null);
  const fullCloseButtonRef = useRef(null);
  const modalRef = useRef(null);
  const thumbnailListRef = useRef(null);
  const selectedCertificate = certificates[selectedIndex];

  useEffect(() => {
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (isFullViewOpen) {
          setIsFullViewOpen(false);
          return;
        }
        onClose();
        return;
      }

      if (event.key === "ArrowLeft" && certificates.length > 1 && !isFullViewOpen) {
        event.preventDefault();
        setSelectedIndex((current) => Math.max(0, current - 1));
      } else if (
        event.key === "ArrowRight" &&
        certificates.length > 1 &&
        !isFullViewOpen
      ) {
        event.preventDefault();
        setSelectedIndex((current) => Math.min(certificates.length - 1, current + 1));
      }

      if (event.key !== "Tab" || !modalRef.current) return;
      if (isFullViewOpen) {
        event.preventDefault();
        fullCloseButtonRef.current?.focus();
        return;
      }
      const focusableElements = modalRef.current.querySelectorAll(
        'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      );
      if (!focusableElements.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [certificates.length, isFullViewOpen, onClose]);

  useEffect(() => {
    const selectedThumbnail = thumbnailListRef.current?.querySelector(
      `[data-certificate-index="${selectedIndex}"]`
    );
    selectedThumbnail?.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [selectedIndex, shouldReduceMotion]);

  useEffect(() => {
    if (isFullViewOpen) {
      fullCloseButtonRef.current?.focus();
    }
  }, [isFullViewOpen]);

  const selectCertificate = (index) => {
    setSelectedIndex(index);
  };

  const goToPrevious = () => {
    setSelectedIndex((current) => Math.max(0, current - 1));
  };

  const goToNext = () => {
    setSelectedIndex((current) => Math.min(certificates.length - 1, current + 1));
  };

  const downloadName = selectedCertificate.image.split("/").pop();

  return createPortal(
    <motion.div
      className="certificate-viewer-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="certificate-folder-title"
        className="certificate-viewer"
        initial={shouldReduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={shouldReduceMotion ? undefined : { opacity: 0, y: 10, scale: 0.99 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.28 }}
      >
        <header className="certificate-viewer__header">
          <div>
            <p className="certificate-viewer__eyebrow">Digital credential</p>
            <h3 id="certificate-folder-title">{folder.title}</h3>
            <p className="certificate-viewer__issuer">
              {folder.issuer} · {certificates.length} certificates
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${folder.title}`}
            className="certificate-viewer__close"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div data-lenis-prevent className="certificate-viewer__body">
          <div className="certificate-viewer__stage">
            {certificates.length > 1 && (
              <button
                type="button"
                className="certificate-viewer__nav certificate-viewer__nav--previous"
                onClick={goToPrevious}
                disabled={selectedIndex === 0}
                aria-label="Previous certificate"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="m10 3-5 5 5 5" />
                </svg>
              </button>
            )}

            <div className="certificate-viewer__image-shell">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={selectedCertificate.image}
                  src={selectedCertificate.image}
                  alt={`${selectedCertificate.title} certificate`}
                  className="certificate-viewer__image"
                  loading="eager"
                  initial={shouldReduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={shouldReduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                />
              </AnimatePresence>
            </div>

            {certificates.length > 1 && (
              <button
                type="button"
                className="certificate-viewer__nav certificate-viewer__nav--next"
                onClick={goToNext}
                disabled={selectedIndex === certificates.length - 1}
                aria-label="Next certificate"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="m6 3 5 5-5 5" />
                </svg>
              </button>
            )}
          </div>

          <div className="certificate-viewer__details">
            <div>
              <p className="certificate-viewer__detail-label">Selected certificate</p>
              <h4>{selectedCertificate.title}</h4>
              <p>{folder.issuer}</p>
            </div>
            <div className="certificate-viewer__actions">
              <button
                type="button"
                className="certificate-viewer__full-button"
                onClick={() => setIsFullViewOpen(true)}
              >
                View Full Certificate
              </button>
              <a
                className="certificate-viewer__download"
                href={selectedCertificate.image}
                download={downloadName}
                aria-label={`Download ${selectedCertificate.title}`}
              >
                Download
              </a>
            </div>
          </div>

          <div
            ref={thumbnailListRef}
            className="certificate-viewer__filmstrip"
            role="tablist"
            aria-label="Certificates"
          >
            {certificates.map((certificate, index) => (
              <button
                key={certificate.image}
                type="button"
                role="tab"
                aria-selected={selectedIndex === index}
                data-certificate-index={index}
                className={`certificate-viewer__thumbnail ${
                  selectedIndex === index ? "is-selected" : ""
                }`}
                onClick={() => selectCertificate(index)}
              >
                <span className="certificate-viewer__thumbnail-image">
                  <img
                    src={certificate.image}
                    alt=""
                    loading={index < 4 ? "eager" : "lazy"}
                  />
                </span>
                <span className="certificate-viewer__thumbnail-title">
                  {certificate.title}
                </span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {isFullViewOpen && (
            <motion.div
              className="certificate-fullview"
              role="dialog"
              aria-modal="true"
              aria-label="Full certificate view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0 : 0.16 }}
            >
              <button
                ref={fullCloseButtonRef}
                type="button"
                className="certificate-fullview__close"
                onClick={() => setIsFullViewOpen(false)}
                aria-label="Close full certificate view"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
              <img
                src={selectedCertificate.image}
                alt={`${selectedCertificate.title} full certificate`}
                className="certificate-fullview__image"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>,
    document.body
  );
};

const Credentials = () => {
  const [openFolder, setOpenFolder] = useState(null);
  const triggerRef = useRef(null);
  const certificateSectionRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useGSAP((_, contextSafe) => {
    if (shouldReduceMotion) return;

    const cards = gsap.utils.toArray(
      "[data-professional-certificate]",
      certificateSectionRef.current
    );

    ScrollTrigger.batch(cards, {
      start: "top 88%",
      once: true,
      onEnter: contextSafe((batch) => {
        gsap.fromTo(
          batch,
          { autoAlpha: 0, y: 16 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.12,
            ease: "power2.out",
            overwrite: true,
          }
        );
      }),
    });
  }, {
    scope: certificateSectionRef,
    dependencies: [shouldReduceMotion],
    revertOnUpdate: true,
  });

  useEffect(() => {
    if (!openFolder) return undefined;

    const previousOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [openFolder]);

  const openCertificateFolder = (folder, trigger) => {
    triggerRef.current = trigger;
    setOpenFolder(folder);
  };

  const closeCertificateFolder = () => {
    setOpenFolder(null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  return (
    <section ref={certificateSectionRef} className="max-w-7xl mx-auto py-20">
      <div className="mb-20">
        <Reveal
          as="h2"
          className="text-3xl md:text-4xl font-extrabold tracking-tight text-center mb-10 bg-gradient-to-r from-green-400 via-emerald-300 to-teal-200 bg-clip-text text-transparent drop-shadow-[0_0_15px_rgba(74,222,128,0.3)]"
        >
          Professional Certificates
        </Reveal>
        <div className="grid grid-cols-1 gap-5 px-4 md:grid-cols-2 lg:grid-cols-3">
          {certificateFolders.map((folder, index) => (
            <CertificateFolder
              key={folder.title}
              folder={folder}
              index={index}
              onOpen={openCertificateFolder}
              gsapReveal
            />
          ))}
        </div>
      </div>

      <div className="mb-20">
        <Reveal
          as="h2"
          className={`${headingClasses} text-center mb-10`}
        >
          SOLIDWORKS BADGES
        </Reveal>
        <div className="grid grid-cols-3 gap-2 px-1 sm:gap-5 sm:px-4">
          {solidworksBadges.map((badge, index) => (
            <Reveal
              key={badge.title}
              delay={index * 0.08}
              className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral-950/80 shadow-[0_0_20px_rgba(0,0,0,0.6)] transition-colors duration-300 hover:border-green-500/30"
            >
              <div className="flex flex-1 items-center justify-center p-2 sm:p-4 md:p-5">
                <img
                  src={badge.image}
                  alt={`${badge.title} badge`}
                  className="aspect-square w-full max-w-56 object-contain"
                />
              </div>
              <h3 className="break-words border-t border-white/10 px-1 py-3 text-center text-[10px] font-semibold leading-tight text-neutral-100 min-[360px]:text-xs min-[400px]:text-sm sm:px-4 sm:text-lg">
                {badge.title}
              </h3>
            </Reveal>
          ))}
        </div>
      </div>

      <CertificateGrid title="Other Certificates" images={otherCertificates} />
      <CertificateGrid title="Achievements & Hackathons" images={achievements} />
      <CertificateGrid
        title="Internship Experience"
        images={internships}
        stat="TOTAL = 29 DAYS"
        gsapReveal
        statisticsStrip
      />

      <AnimatePresence>
        {openFolder && (
          <CertificateModal
            key={openFolder.title}
            folder={openFolder}
            onClose={closeCertificateFolder}
            shouldReduceMotion={shouldReduceMotion}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default Credentials;
