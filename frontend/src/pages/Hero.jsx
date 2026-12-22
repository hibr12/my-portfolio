import { useState } from 'react';
import { useData } from '../context/DataContext.jsx';
import { featuredProjects } from '../data/portfolioData.js';

export default function Hero() {
  const { settings, skillGroups } = useData();
  const { hero, social } = settings;
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [command, setCommand] = useState('whoami');
  const commands = {
    help: 'Available commands: whoami, projects, stack, help, clear.',
    whoami: hero.title,
    projects: featuredProjects.map(({ title }) => title).join(' · '),
    stack: [...new Set(skillGroups.flatMap(({ skills }) => skills))].join(' · '),
  };

  function runCommand(value) {
    const name = value.trim().toLowerCase();
    if (!name) return;

    setInput('');
    setCommand(name);
    if (name === 'clear') {
      setResult(null);
      return;
    }

    const result = Object.hasOwn(commands, name) ? commands[name] : 'Unknown command. Type help to see available commands.';
    setResult({ name, result });
  }

  const latest = result ?? (command === 'clear' ? null : { name: 'whoami', result: commands.whoami });

  return (
    <section className="section portfolio-hero" id="home" aria-label="Introduction">
      <div className="portfolio-hero__intro">
        <p className="eyebrow">Developer portfolio</p>
        <h1>{hero.name}</h1>
        <p className="portfolio-hero__role">{hero.title}</p>
        <p className="portfolio-hero__bio">{hero.bio}</p>
        <a className="portfolio-hero__proof" href="#certificates">Second place · OpenAI DevDay Community Hackathon ↗</a>
        <div className="hero__actions">
          <a className="button button--primary" href="#projects">Explore projects</a>
          <a className="button button--secondary" href="#contact">Get in touch</a>
        </div>
      </div>

      <img
        className="portfolio-hero__portrait"
        src={hero.avatar === '/assets/image/hib2.jpg' ? hero.avatar + '?v=20261222' : hero.avatar}
        alt={`Photo of ${hero.name}`}
        width="960"
        height="1280"
        fetchPriority="high"
      />

      <div className="portfolio-console" id="developer-console">
        <div className="portfolio-console__header">
          <h2>Developer console</h2>
          <span aria-hidden="true">&gt;_</span>
        </div>
        <div className="portfolio-console__profile">
          <strong>{hero.name}</strong>
          {social.github && <a href={social.github} target="_blank" rel="noreferrer">GitHub</a>}
        </div>
        <div className="portfolio-console__commands" role="group" aria-label="Developer commands">
          {Object.keys(commands).map((name) => (
            <button key={name} type="button" aria-pressed={command === name} onClick={() => runCommand(name)}>
              {name}
            </button>
          ))}
        </div>
        <div className="portfolio-console__output" aria-live="polite" aria-atomic="true">
          {latest && (
            <>
              <strong><span aria-hidden="true">$ </span>{latest.name}</strong>
              <p>{latest.result}</p>
            </>
          )}
        </div>
        <form className="portfolio-console__prompt" onSubmit={(event) => {
          event.preventDefault();
          runCommand(input);
        }}>
          <span aria-hidden="true">$</span>
          <input
            aria-label="Developer command"
            autoComplete="off"
            spellCheck={false}
            placeholder="Type help"
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <button type="submit">Run</button>
        </form>
      </div>
    </section>
  );
}
