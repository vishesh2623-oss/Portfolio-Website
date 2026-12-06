/* eslint-disable react/prop-types */
import { motion, useReducedMotion } from "motion/react";

const Project = ({ project, onSelect }) => {
  const { title, description, image, tags = [] } = project;
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      className="project-card"
      whileHover={shouldReduceMotion ? undefined : { y: -5 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      <button
        type="button"
        className="project-card__preview"
        onClick={onSelect}
        aria-label={`View project details for ${title.trim()}`}
      >
        <img
          src={image}
          alt={`${title.trim()} engineering project`}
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
        <h3>{title.trim()}</h3>
        <p>{description}</p>
        <button type="button" className="project-card__link" onClick={onSelect}>
          View project details <span aria-hidden="true">↗</span>
        </button>
      </div>
    </motion.article>
  );
};

export default Project;
