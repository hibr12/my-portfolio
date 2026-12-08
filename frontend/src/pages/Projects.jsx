import { memo, useMemo } from 'react';
import { useData } from '../context/DataContext.jsx';
import { useInView } from '../hooks/useInView.js';
import { featuredProjects } from '../data/portfolioData.js';
import ProjectCard from '../components/ProjectCard.jsx';
import SectionHeading from '../components/SectionHeading.jsx';

const normalizeRepository = (url) => (url ?? '').replace(/\/$/, '').replace(/\.git$/i, '').toLowerCase();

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

  return { featured, otherProjects };
}

const Projects = memo(function Projects() {
  const { projects } = useData();
  const { featured, otherProjects } = useMemo(() => getPortfolioProjects(projects), [projects]);
  const [sectionRef, sectionInView] = useInView({ threshold: 0.1 });

  return (
    <section
      ref={sectionRef}
      className={`section portfolio-projects ${sectionInView ? 'is-visible' : ''}`}
      id="projects"
      aria-labelledby="projects-heading"
    >
      <SectionHeading eyebrow="Projects" title="Selected work">
        Four projects spanning online learning, internships, physics, and car rentals.
      </SectionHeading>

      <div className="projects-grid">
        {featured.map((project) => <ProjectCard key={project.id || project.github} project={project} />)}
      </div>
      {otherProjects.length > 0 && (
        <details className="portfolio-archive">
          <summary>More projects</summary>
          <div className="projects-grid">
            {otherProjects.map((project) => (
              <ProjectCard key={project.id || project.github || project.title} project={project} />
            ))}
          </div>
        </details>
      )}
    </section>
  );
});

export default Projects;
