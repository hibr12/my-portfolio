import { memo, useMemo, useState } from 'react';
import SectionHeading from '../components/SectionHeading.jsx';
import { skillDescriptions } from '../data/skillDescriptions.js';
import { useData } from '../context/DataContext.jsx';
import { useInView } from '../hooks/useInView.js';

const SKILL_ENTRANCE_DIRECTIONS = [
  'reveal-slide-left',
  'reveal-slide-right',
  'reveal-slide-up',
  'reveal-scale',
  'reveal-flip-y',
];

function getSkillDirection(index) {
  return SKILL_ENTRANCE_DIRECTIONS[index % SKILL_ENTRANCE_DIRECTIONS.length];
}

const SkillCard = memo(function SkillCard({ group, index }) {
  const [ref, isInView] = useInView();
  const directionClass = useMemo(() => getSkillDirection(index), [index]);

  return (
    <article
      ref={ref}
      className={`card skill-card skill-card-3d ${directionClass} reveal-delay-${index + 1} ${isInView ? 'is-visible' : ''}`}
      key={group.id || group.title}
    >
      <h3>{group.title}</h3>
      <div className="tag-list">
        {group.skills.map((skill) => (
          <span key={skill}>{skill}</span>
        ))}
      </div>
    </article>
  );
});

const Skills = memo(function Skills() {
  const { skillGroups } = useData();
  const [paused, setPaused] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const skills = [...new Set(['Next.js', 'PostgreSQL', ...skillGroups.flatMap((group) => group.skills)])];
  const activeSkill = skills.includes(selectedSkill) ? selectedSkill : skills[0];
  const details = Object.hasOwn(skillDescriptions, activeSkill) ? skillDescriptions[activeSkill] : null;
  const [sectionRef, sectionInView] = useInView({ threshold: 0.1 });

  return (
    <section ref={sectionRef} className={`section ${sectionInView ? 'is-visible' : ''}`} id="skills" aria-labelledby="skills-heading">
      <SectionHeading eyebrow="Skills" title="Tools I use to build">
        Hover over, focus, or tap a skill on the orbit to see what it does and where it fits in my projects.
      </SectionHeading>

      <div className="portfolio-skills">
        {skills.length > 0 && (
          <div className="skill-orbit">
            <div className="skill-orbit__diagram">
              <div className="skill-orbit__center"><strong>{skills.length}</strong><span>tools &amp; technologies</span></div>
              <div className="skill-orbit__track" data-paused={paused} role="group" aria-label="Skills orbit">
                {skills.map((skill, index) => {
                  const angle = 2 * Math.PI * index / skills.length;
                  return (
                    <span key={skill} style={{
                      left: `${50 + 50 * Math.cos(angle)}%`,
                      top: `${50 + 50 * Math.sin(angle)}%`,
                    }}>
                      <button
                        type="button"
                        aria-pressed={activeSkill === skill}
                        aria-controls="skill-description"
                        onPointerEnter={(event) => {
                          if (event.pointerType === 'mouse') setSelectedSkill(skill);
                        }}
                        onFocus={() => setSelectedSkill(skill)}
                        onClick={() => setSelectedSkill(skill)}
                      >
                        {skill}
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
            <div className="skill-orbit__description" id="skill-description" aria-live="polite" aria-atomic="true">
              <h3>{activeSkill}</h3>
              {details ? (
                <>
                  <p>{details[0]}</p>
                  <p><strong>In my projects</strong> {details[1]}</p>
                </>
              ) : <p>Project notes for this skill are coming soon.</p>}
            </div>
            <button className="skill-orbit__toggle" type="button" onClick={() => setPaused((value) => !value)}>
              {paused ? 'Resume orbit' : 'Pause orbit'}
            </button>
          </div>
        )}
        <div className="skills-grid perspective-container">
          {skillGroups.map((group, index) => (
            <SkillCard group={group} index={index} key={group.id || group.title} />
          ))}
        </div>
      </div>
    </section>
  );
});

export default Skills;
