import { motion } from 'framer-motion';
import { skills, toolkit } from '../data/portfolio';
import { PAGE_SIZE } from '../lib/stops';
import { Logo } from './Icons';
import { Reveal, RevealItem } from './Reveal';
import './Skills.css';

const STAR = 'M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z';

function Stars({ value }) {
  return (
    <motion.span
      className="stars"
      role="img"
      aria-label={`${value} out of 5 stars`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      variants={{ hidden: {}, show: { transition: { delayChildren: 0.55, staggerChildren: 0.1 } } }}
    >
      {[1, 2, 3, 4, 5].map(n => (
        <svg key={n} viewBox="0 0 24 24" aria-hidden="true">
          <path d={STAR} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          {n <= value && (
            <motion.path
              d={STAR}
              fill="currentColor"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
              style={{ originX: 0.5, originY: 0.5 }}
              variants={{
                hidden: { opacity: 0, scale: 0.2 },
                show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 380, damping: 17 } },
              }}
            />
          )}
        </svg>
      ))}
    </motion.span>
  );
}

function Grid({ items }) {
  return (
    <Reveal className="skills__grid" amount={0.1}>
      {items.map(skill => (
        <RevealItem key={skill.name} className="panel skill">
          <span className="skill__logo"><Logo name={skill.logo} size={28} /></span>
          <h3 className="skill__name">{skill.name}</h3>
          <p className="skill__summary">{skill.summary}</p>
          <div className="skill__foot">
            <Stars value={skill.stars} />
            <span className="skill__score" aria-hidden="true">{skill.stars}/5</span>
          </div>
        </RevealItem>
      ))}
    </Reveal>
  );
}

export default function Skills() {
  const first = skills.slice(0, PAGE_SIZE.skills);
  const rest = skills.slice(PAGE_SIZE.skills);
  return (
    <>
      <section id="skills" className="page skills">
        <div className="page__inner">
          <h2 className="page__title">Skills</h2>
          <Grid items={first} />
        </div>
      </section>

      {rest.length > 0 && (
        <section id="skills-more" className="page skills">
          <div className="page__inner">
            <h2 className="page__title">More skills</h2>
            <Grid items={rest} />
            {toolkit.length > 0 && (
              <Reveal className="toolkit">
                <RevealItem>
                  <h3 className="toolkit__title">Also in my toolkit</h3>
                  <ul>
                    {toolkit.map(item => <li key={item}>{item}</li>)}
                  </ul>
                </RevealItem>
              </Reveal>
            )}
          </div>
        </section>
      )}
    </>
  );
}
