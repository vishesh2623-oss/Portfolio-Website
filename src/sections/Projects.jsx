/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import Project from "../components/Project";
import { myProjects } from "../constants";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { gsap, ScrollTrigger, useGSAP } from "../lib/gsap";
import Reveal from "../components/Reveal";
import ProjectDetails from "../components/ProjectDetails";

const categoryFilters = [
  { label: "CAD Design", matches: (categories) => categories.includes("CAD Design") },
  { label: "SolidWorks", matches: (categories) => categories.includes("SolidWorks") },
  { label: "Solid Edge", matches: (categories) => categories.includes("Solid Edge") },
  { label: "Product Design", matches: (categories) => categories.includes("Product Design") },
  { label: "Simulation", matches: (categories) => categories.includes("Simulation") },
];

const modelHeadings = {
  "All Projects": "SolidWorks & engineering models",
  "CAD Design": "CAD engineering models",
  SolidWorks: "SolidWorks engineering models",
  "Solid Edge": "Solid Edge engineering models",
  Simulation: "Simulation & motion analysis",
};

const getProjectCategories = (project) => {
  const tags = project.tags.map((tag) => tag.name.toLowerCase()).join(" ");
  const details = [project.description, ...project.subDescription]
    .join(" ")
    .toLowerCase();
  const categories = [];
  const hasSolidWorks = /\bsolid\s*works\b/.test(tags);
  const hasSolidEdge = /\bsolid\s*edge\b/.test(tags);

  if (hasSolidWorks || hasSolidEdge) categories.push("CAD Design");
  if (hasSolidWorks) categories.push("SolidWorks");
  if (hasSolidEdge) categories.push("Solid Edge");
  if (/\bfilter box\b|\bembedded systems\b|\bedge ai\s*\/\s*iot\b/.test(tags)) {
    categories.push("Product Design");
  }
  if (/\bsimulation\b|\bmotion analysis\b/.test(details)) {
    categories.push("Simulation");
  }

  return categories;
};

const projectsWithCategories = myProjects.map((project) => ({
  project,
  categories: getProjectCategories(project),
}));

const availableFilters = [
  { label: "All Projects", matches: () => true },
  ...categoryFilters.filter(({ matches }) =>
    projectsWithCategories.some(({ categories }) => matches(categories)),
  ),
];

const Projects = ({
  selectedProject,
  onSelectProject,
  onBackToProjects,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const projectsRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState("All Projects");

  const filteredProjects = projectsWithCategories
    .filter(({ categories }) => {
      if (activeFilter === "All Projects") return true;
      return categoryFilters
        .find((filter) => filter.label === activeFilter)
        ?.matches(categories);
    })
    .map(({ project }) => project);
  const featuredProjectIds = new Set(myProjects.slice(0, 3).map(({ id }) => id));
  const featuredProjects = filteredProjects.filter(({ id }) =>
    featuredProjectIds.has(id),
  );
  const modelProjects = filteredProjects.filter(
    ({ id }) => !featuredProjectIds.has(id),
  );
  const modelHeading = modelHeadings[activeFilter];

  useGSAP((_, contextSafe) => {
    if (shouldReduceMotion || selectedProject) return;

    const cards = gsap.utils.toArray(
      ".project-card",
      projectsRef.current
    );

    ScrollTrigger.batch(cards, {
      start: "top 88%",
      once: true,
      onEnter: contextSafe((batch) => {
        gsap.fromTo(
          batch,
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: 0.5,
            stagger: 0.12,
            ease: "power2.out",
            overwrite: true,
          }
        );
      }),
    });
  }, {
    scope: projectsRef,
    dependencies: [selectedProject, shouldReduceMotion],
    revertOnUpdate: true,
  });

  return (
    <section
      ref={projectsRef}
      className="relative c-space section-spacing"
    >
      <Reveal as="div" className="projects-heading">
        <p>SELECTED ENGINEERING WORK</p>
        <h2 className="text-heading">Projects &amp; models</h2>
        <span>
          Mechanical concepts, CAD assemblies, and product ideas explored
          through design.
        </span>
      </Reveal>
      <div className="bg-gradient-to-r from-transparent via-neutral-700 to-transparent mt-12 h-[1px] w-full" />
      {selectedProject ? (
        <ProjectDetails
          key={selectedProject.id}
          project={selectedProject}
          onBack={onBackToProjects}
        />
      ) : (
        <>
          <div className="projects-filter">
            <div
              className="project-filter-list"
              role="group"
              aria-label="Filter projects by category"
            >
              {availableFilters.map((filter) => (
                <button
                  key={filter.label}
                  type="button"
                  className={`project-filter${activeFilter === filter.label ? " is-active" : ""}`}
                  aria-pressed={activeFilter === filter.label}
                  onClick={() => setActiveFilter(filter.label)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <p className="projects-filter__count" aria-live="polite">
              {filteredProjects.length}{" "}
              {filteredProjects.length === 1 ? "project" : "projects"}
            </p>
          </div>
          {featuredProjects.length > 0 && (
            <div className="project-grid">
              <AnimatePresence mode="popLayout">
                {featuredProjects.map((project) => (
                  <Project
                    key={project.id}
                    project={project}
                    onSelect={() => onSelectProject(project)}
                    shouldReduceMotion={shouldReduceMotion}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
          {modelProjects.length > 0 && (
            <>
              <Reveal as="div" className="projects-model-heading">
                <div>
                  <p>CAD ASSEMBLIES</p>
                  <h2 className="text-heading">{modelHeading}</h2>
                </div>
                <span>Open any model to inspect its interactive 3D view.</span>
              </Reveal>
              <div className="bg-gradient-to-r from-transparent via-neutral-700 to-transparent mt-12 h-[1px] w-full" />
              <div className="project-grid project-grid--models">
                <AnimatePresence mode="popLayout">
                  {modelProjects.map((project) => (
                    <Project
                      key={project.id}
                      project={project}
                      onSelect={() => onSelectProject(project)}
                      shouldReduceMotion={shouldReduceMotion}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </>
          )}
          {filteredProjects.length === 0 && (
            <p className="project-filter-empty" role="status">
              No projects match this category yet.
            </p>
          )}
        </>
      )}
    </section>
  );
};

export default Projects;
