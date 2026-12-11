import { memo } from 'react';

const screenshotVersions = new Map([
  ['/assets/image/memorygame.png', 'c237f59'],
  ['/assets/image/onlinelibrary.png', '15cc16a'],
]);

const ProjectCard = memo(function ProjectCard({ project }) {
  const version = screenshotVersions.get(project.image);
  const image = version ? `${project.image}?v=${version}` : project.image;

  return (
    <article className="card project-card">
      {image && (
        <div className="project-card__image">
          <img src={image} alt={`${project.title} screenshot`} loading="lazy" decoding="async" />
        </div>
      )}
      <div className="project-card__content">
        <div className="project-card__summary">
          <h3>{project.title}</h3>
          <p>{project.description}</p>
        </div>
        <div className="tag-list" aria-label={`${project.title} technologies`}>
          {project.technologies.map((technology) => <span key={technology}>{technology}</span>)}
        </div>
        <div className="card__actions project-card__actions">
          {project.github && (
            <a className="project-card__link" href={project.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          )}
          {project.demo && (
            <a className="project-card__link project-card__link--demo" href={project.demo} target="_blank" rel="noreferrer">
              Live demo
            </a>
          )}
        </div>
      </div>
    </article>
  );
});

export default ProjectCard;
