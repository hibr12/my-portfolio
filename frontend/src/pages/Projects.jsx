import { memo, useMemo } from 'react';
import { useData } from '../context/DataContext.jsx';
import { useInView } from '../hooks/useInView.js';
import { featuredProjects } from '../data/portfolioData.js';
import ProjectCard from '../components/ProjectCard.jsx';
import SectionHeading from '../components/SectionHeading.jsx';

const normalizeRepository = (url = '') => url.replace(/\/?$/, '').replace(/\.git$/i, '').toLowerCase();

function getPortfolioProjects(projects) {
  const featured = featuredProjects.map((entry) => {
    const saved = projects.find((project) => normalizeRepository(project.github) === entry.github);
    return saved ? {
      ...entry,
      ...saved,
      demo: saved.demo || entry.demo,
      image: saved.image || entry.image,
    } : entry;
  });

  const otherProjects = projects.filter((project) => !featuredProjects.some((entry) =>
    normalizeRepository(project.github) === entry.github ||
    (project.title === 'E-learning UI' &&
      project.demo?.replace(/\/$/, '') === entry.demo)
  ));

  return [...featured, ...otherProjects];
}

const Projects = memo(function Projects() {
  const { projects } = useData();
  const portfolioProjects = useMemo(() => getPortfolioProjects(projects), [projects]);
  const [sectionRef, sectionInView] = useInView({ threshold: 0.1 });

  return (
    <section
      ref={sectionRef}
      className={`section section--tinted ${sectionInView ? 'is-visible' : ''}`}
      id="projects"
      aria-labelledby="projects-heading"
    >
      <SectionHeading eyebrow="Projects" title="Selected work">
        A collection of full-stack and frontend projects that show my progress across React,
        backend APIs, databases, and responsive interface design.
      </SectionHeading>

      <div className="projects-grid">
        {portfolioProjects.map((project, index) => (
          <ProjectCard key={project.id || project.github} project={project} index={index} />
        ))}
      </div>
    </section>
  );
});

export default Projects;
