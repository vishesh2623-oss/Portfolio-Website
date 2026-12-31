import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import { acquireScrollLock } from "../lib/scrollLock";
import { CubeIcon } from "./model-viewer/icons";

const isExternalModelUrl = (value) => {
  if (!value) return false;

  try {
    const hostname = new URL(value).hostname.toLowerCase();
    return hostname === "sketchfab.com" || hostname.endsWith(".sketchfab.com");
  } catch {
    return false;
  }
};

const ProjectDetailsModal = ({ project, onClose, onViewModel }) => {
  const shouldReduceMotion = useReducedMotion();
  const lenis = useLenis();
  const closeButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const closeStartedRef = useRef(false);
  onCloseRef.current = onClose;
  const requestClose = useCallback(() => {
    if (closeStartedRef.current) return;
    closeStartedRef.current = true;
    onCloseRef.current();
  }, []);
  const {
    title,
    description,
    subDescription = [],
    image,
    tags = [],
    logo,
    projectHref,
    href,
    modelUrl,
    modelUnavailable,
  } = project;
  const technologies = tags.filter(
    (tag, index) =>
      (tag.name || tag.path) &&
      tags.findIndex(
        (candidate) =>
          candidate.name === tag.name && candidate.path === tag.path,
      ) === index,
  );
  const logoTags = technologies.filter((tag) => tag.path);
  const fallbackLogo = logo && logoTags.length === 0;
  const canViewModel = Boolean(modelUrl || modelUnavailable);
  const actions = [
    projectHref && {
      href: projectHref,
      label: "View Project",
    },
    href && !isExternalModelUrl(href) && !projectHref && {
      href,
      label: "View Project",
    },
  ].filter(Boolean);

  useEffect(() => {
    const releaseScrollLock = acquireScrollLock(lenis);
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        requestClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusableElements = dialogRef.current.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        firstElement.focus();
      } else if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      releaseScrollLock();
    };
  }, [lenis, requestClose]);

  return createPortal(
    <motion.div
      className="project-modal__backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) requestClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        className="project-modal"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-labelledby={`project-modal-title-${project.id}`}
        aria-describedby={`project-modal-description-${project.id}`}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.24, ease: "easeOut" }}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="project-modal__image-area">
          {image ? (
            <img className="project-modal__image" src={image} alt={`${title.trim()} project`} />
          ) : (
            <div className="project-modal__image-placeholder" aria-hidden="true" />
          )}
          <button
            ref={closeButtonRef}
            type="button"
            className="project-modal__close"
            onClick={requestClose}
            aria-label="Close project details"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="project-modal__content">
          <p className="project-modal__eyebrow">Project overview</p>
          <h2 id={`project-modal-title-${project.id}`}>{title.trim()}</h2>
          <p
            id={`project-modal-description-${project.id}`}
            className="project-modal__description"
          >
            {description}
          </p>

          {subDescription.length > 0 && (
            <section className="project-modal__highlights" aria-label="Technical details">
              <h3>Technical details</h3>
              <ul>
                {subDescription.map((detail, index) => (
                  <li key={`${project.id}-${index}`}>{detail}</li>
                ))}
              </ul>
            </section>
          )}

          <div className="project-modal__footer">
            {(logoTags.length > 0 || fallbackLogo || technologies.some((tag) => tag.name)) && (
              <div className="project-modal__technologies" aria-label="Technologies and tools">
                {logoTags.map((tag) => (
                  <span className="project-modal__technology" key={`${tag.name}-${tag.path}`}>
                    <img src={tag.path} alt="" loading="lazy" />
                    <span>{tag.name}</span>
                  </span>
                ))}
                {fallbackLogo && (
                  <span className="project-modal__technology">
                    <img src={logo} alt="" loading="lazy" />
                    <span>{technologies.map((tag) => tag.name).filter(Boolean).join(", ")}</span>
                  </span>
                )}
                {logoTags.length === 0 &&
                  !fallbackLogo &&
                  technologies.map((tag) => (
                    <span className="project-modal__technology-name" key={tag.name}>
                      {tag.name}
                    </span>
                  ))}
              </div>
            )}

            {(actions.length > 0 || canViewModel) && (
              <div className="project-modal__actions">
                {actions.map((action) => (
                  <a
                    className="project-modal__action"
                    href={action.href}
                    key={`${action.label}-${action.href}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {action.label}
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M5 3h8v8M13 3 6 10M11 9v4H3V5h4" />
                    </svg>
                  </a>
                ))}
                {canViewModel && (
                  <button
                    type="button"
                    className="project-modal__action project-modal__action--model"
                    onClick={() => onViewModel?.(project)}
                  >
                    <CubeIcon />
                    View 3D Model
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
};

export default ProjectDetailsModal;
