/* eslint-disable react/prop-types */
import { useRef } from "react";
import Project from "../components/Project";
import { myProjects } from "../constants";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { gsap, ScrollTrigger, useGSAP } from "../lib/gsap";
import Reveal from "../components/Reveal";
import ProjectDetails from "../components/ProjectDetails";

const Projects = ({
  selectedProject,
  onSelectProject,
  onBackToProjects,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const projectsRef = useRef(null);
  const featuredProjectIds = new Set(myProjects.slice(0, 3).map(({ id }) => id));
  const featuredProjects = myProjects.filter(({ id }) =>
    featuredProjectIds.has(id),
  );
  const modelProjects = myProjects.filter(
    ({ id }) => !featuredProjectIds.has(id),
  );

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
      className="projects-section relative c-space section-spacing"
    >
      <Reveal as="div" className="projects-heading">
        <h2 className="text-heading">Projects &amp; models</h2>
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
                  <h2 className="text-heading">Engineering models</h2>
                </div>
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
        </>
      )}
    </section>
  );
};

export default Projects;
