/* eslint-disable react/prop-types */
import { useRef } from "react";
import Project from "../components/Project";
import { myProjects } from "../constants";
import { useReducedMotion } from "motion/react";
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
          <div className="project-grid">
            {myProjects.slice(0, 3).map((project) => (
              <Project
                key={project.id}
                project={project}
                onSelect={() => onSelectProject(project)}
              />
            ))}
          </div>
          <Reveal as="div" className="projects-model-heading">
            <div>
              <p>CAD ASSEMBLIES</p>
              <h2 className="text-heading">SolidWorks &amp; engineering models</h2>
            </div>
            <span>Open any model to inspect its interactive 3D view.</span>
          </Reveal>
          <div className="bg-gradient-to-r from-transparent via-neutral-700 to-transparent mt-12 h-[1px] w-full" />
          <div className="project-grid project-grid--models">
            {myProjects.slice(3).map((project) => (
              <Project
                key={project.id}
                project={project}
                onSelect={() => onSelectProject(project)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default Projects;
