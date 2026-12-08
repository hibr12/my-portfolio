import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { featuredProjects } from '../data/portfolioData.js';

export default function Hero() {
  const { settings, skillGroups } = useData();
  const { hero, social } = settings;
  const [command, setCommand] = useState('whoami');
  const commands = {
    whoami: hero.title,
    projects: featuredProjects.map(({ title }) => title).join(' · '),
    stack: [...new Set(skillGroups.flatMap(({ skills }) => skills))].join(' · '),
  };

  return (
    <section className="section portfolio-hero" id="home" aria-label="Introduction">
      <div className="portfolio-hero__intro">
        <p className="eyebrow">Developer portfolio</p>
        <h1>{hero.name}</h1>
        <p className="portfolio-hero__role">{hero.title}</p>
        <p className="portfolio-hero__bio">{hero.bio}</p>
        <div className="hero__actions">
          <a className="button button--primary" href="#projects">Explore projects</a>
          <a className="button button--secondary" href="#contact">Get in touch</a>
        </div>
      </div>

      <div className="portfolio-console" id="developer-console">
        <div className="portfolio-console__header">
          <h2>Developer console</h2>
          <span aria-hidden="true">&gt;_</span>
        </div>
        <div className="portfolio-console__profile">
          <img src={hero.avatar} alt={`Photo of ${hero.name}`} width="72" height="72" />
          <div>
            <strong>{hero.name}</strong>
            {social.github && <a href={social.github} target="_blank" rel="noreferrer">GitHub</a>}
          </div>
        </div>
        <div className="portfolio-console__commands" role="group" aria-label="Developer commands">
          {Object.keys(commands).map((name) => (
            <button key={name} type="button" aria-pressed={command === name} onClick={() => setCommand(name)}>
              {name}
            </button>
          ))}
        </div>
        <div className="portfolio-console__output" aria-live="polite">
          <strong><span aria-hidden="true">$ </span>{command}</strong>
          <p>{commands[command]}</p>
        </div>
      </div>
    </section>
  );
}
