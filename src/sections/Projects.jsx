/* eslint-disable react/prop-types */
import { lazy, Suspense, useCallback, useRef, useState } from "react";
import Project from "../components/Project";
import { myProjects } from "../constants";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { gsap, ScrollTrigger, useGSAP } from "../lib/gsap";
import Reveal from "../components/Reveal";
import ProjectDetailsModal from "../components/ProjectDetailsModal";
import "../components/model-viewer/model-viewer.css";

// Three.js and the viewer UI stay out of the initial bundle until a model opens.
const ModelViewerModal = lazy(
  () => import("../components/model-viewer/ModelViewerModal"),
);

const Projects = ({
  selectedProject,
  onSelectProject,
  onBackToProjects,
  onProjectModalExit,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const projectsRef = useRef(null);
  const pendingViewerRef = useRef(null);
  const [viewerState, setViewerState] = useState({ project: null, session: 0 });
  const { project: viewerProject, session: viewerSession } = viewerState;
  const featuredProjectIds = new Set(myProjects.slice(0, 3).map(({ id }) => id));
  const featuredProjects = myProjects.filter(({ id }) =>
    featuredProjectIds.has(id),
  );
  const modelProjects = myProjects.filter(
    ({ id }) => !featuredProjectIds.has(id),
  );

  // A session token remounts/re-arms the viewer if another project is opened
  // mid-exit, including reopening the same model during its close animation.
  const openViewer = useCallback((project) => {
    pendingViewerRef.current = null;
    setViewerState((previous) => ({
      project,
      session: previous.session + 1,
    }));
  }, []);

  const closeViewer = useCallback(() => {
    setViewerState((previous) => ({ ...previous, project: null }));
  }, []);

  const openViewerFromDetails = useCallback(
    (project) => {
      pendingViewerRef.current = project;
      onBackToProjects();
    },
    [onBackToProjects],
  );

  const handleProjectModalExit = useCallback(() => {
    onProjectModalExit();
    const pendingProject = pendingViewerRef.current;
    pendingViewerRef.current = null;
    if (pendingProject) {
      setViewerState((previous) => ({
        project: pendingProject,
        session: previous.session + 1,
      }));
    }
  }, [onProjectModalExit]);

  useGSAP((_, contextSafe) => {
    if (shouldReduceMotion) return;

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
    dependencies: [shouldReduceMotion],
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
      {featuredProjects.length > 0 && (
        <div className="project-grid">
          <AnimatePresence mode="popLayout">
            {featuredProjects.map((project) => (
              <Project
                key={project.id}
                project={project}
                onSelect={(trigger) => onSelectProject(project, trigger)}
                onViewModel={openViewer}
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
                  onSelect={(trigger) => onSelectProject(project, trigger)}
                  onViewModel={openViewer}
                  shouldReduceMotion={shouldReduceMotion}
                />
              ))}
            </AnimatePresence>
          </div>
        </>
      )}
      <AnimatePresence onExitComplete={handleProjectModalExit}>
        {selectedProject && (
          <ProjectDetailsModal
            key={selectedProject.id}
            project={selectedProject}
            onClose={onBackToProjects}
            onViewModel={openViewerFromDetails}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {viewerProject && (
          <Suspense key={viewerProject.id} fallback={null}>
            <ModelViewerModal
              key={viewerSession}
              project={viewerProject}
              onClose={closeViewer}
            />
          </Suspense>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Projects;
