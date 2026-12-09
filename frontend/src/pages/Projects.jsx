import { memo, useMemo } from 'react';
import { useData } from '../context/DataContext.jsx';
import { useInView } from '../hooks/useInView.js';
import { featuredProjects } from '../data/portfolioData.js';
import ProjectCard from '../components/ProjectCard.jsx';
import SectionHeading from '../components/SectionHeading.jsx';

const projectMonth = new Intl.DateTimeFormat('en', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const normalizeRepository = (url) => (url ?? '').replace(/\/$/, '').replace(/\.git$/i, '').toLowerCase();

function getPortfolioProjects(projects) {
  const enriched = projects.map((project) => {
    const metadata = featuredProjects.find((entry) => normalizeRepository(project.github) === entry.github);
    return { ...metadata, ...project, repositoryCreated: metadata?.repositoryCreated || project.createdAt?.slice(0, 10) };
  });
  const featured = enriched.filter((project) => project.featured);
  const otherProjects = enriched.filter((project) => !project.featured);
  featured.sort((first, second) => (second.repositoryCreated || '').localeCompare(first.repositoryCreated || ''));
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
      <SectionHeading eyebrow="Projects" title="Project timeline">
        Selected projects from my work in web and application development.
      </SectionHeading>

      <ol className="project-timeline">
        {featured.map((project) => (
          <li key={project.id || project.github}>
            {project.repositoryCreated && <time dateTime={project.repositoryCreated}>
              {projectMonth.format(new Date(project.repositoryCreated))}
            </time>}
            <ProjectCard project={project} />
          </li>
        ))}
      </ol>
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
