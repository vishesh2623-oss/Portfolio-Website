/* eslint-disable react/prop-types */
import { motion } from "motion/react";
import { CubeIcon } from "./model-viewer/icons";

const Project = ({ project, onSelect, onViewModel, shouldReduceMotion }) => {
  const {
    title,
    description,
    image,
    tags = [],
    projectHref,
    href,
    modelUrl,
    modelUnavailable,
  } = project;
  const trimmedTitle = title.trim();
  const canViewModel = Boolean(modelUrl || modelUnavailable);
  const liveProjectHref =
    projectHref ||
    (!href?.includes("sketchfab.com") ? href : null);

  return (
    <motion.article
      className="project-card"
      layout={!shouldReduceMotion}
      initial={false}
      exit={shouldReduceMotion ? undefined : { scale: 0.97, y: 6 }}
      whileHover={shouldReduceMotion ? undefined : { y: -5 }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.22,
        ease: "easeOut",
        layout: {
          duration: shouldReduceMotion ? 0 : 0.28,
          ease: "easeOut",
        },
      }}
    >
      <button
        type="button"
        className="project-card__preview"
        onClick={(event) => onSelect(event.currentTarget)}
        aria-label={`View project details for ${trimmedTitle}`}
      >
        <img
          src={image}
          alt={`${trimmedTitle} engineering project`}
          loading="lazy"
          decoding="async"
        />
        <span className="project-card__preview-label">
          Explore project <span aria-hidden="true">↗</span>
        </span>
      </button>
      <div className="project-card__body">
        <div className="project-card__categories">
          {tags.map((tag) => (
            <span key={tag.id}>{tag.name}</span>
          ))}
        </div>
        <h3>{trimmedTitle}</h3>
        <p>{description}</p>
        {canViewModel && (
          <button
            type="button"
            className="project-card__model-button"
            onClick={() => onViewModel?.(project)}
            aria-label={
              modelUnavailable
                ? `Open 3D viewer for ${trimmedTitle} (model currently unavailable)`
                : `Open interactive 3D model for ${trimmedTitle}`
            }
          >
            <CubeIcon />
            <span>View 3D Model</span>
            {modelUnavailable && (
              <span className="project-card__model-tag" aria-hidden="true">
                Soon
              </span>
            )}
          </button>
        )}
        <div className="project-card__actions">
          <button
            type="button"
            className="project-card__link"
            onClick={(event) => onSelect(event.currentTarget)}
          >
            View project details <span aria-hidden="true">↗</span>
          </button>
          {liveProjectHref && (
            <a
              className="project-card__view-project"
              href={liveProjectHref}
              target="_blank"
              rel="noreferrer"
            >
              View Project <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export default Project;
