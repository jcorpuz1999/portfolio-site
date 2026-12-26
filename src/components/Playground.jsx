import { Link } from 'react-router-dom';
import { projects } from '../data/projects';
import { playground } from '../data/portfolio';
import Section from './Section';
import { Reveal, RevealItem } from './Reveal';
import './Work.css';

export default function Playground() {
  const items = playground.order.map(id => projects.find(p => p.id === id)).filter(Boolean);

  return (
    <Section id="playground" title={playground.title} lead={playground.lead} band>
      <Reveal className="demo-grid" amount={0.05}>
        {items.map(project => (
          <RevealItem as="article" key={project.id} className="demo panel lift" aria-labelledby={`demo-${project.id}`}>
            <Link to={project.to} className="demo__media" tabIndex={-1} aria-hidden="true">
              <img src={project.thumb} alt="" loading="lazy" decoding="async" />
              <span className="demo__kind chip">{project.kind}</span>
            </Link>
            <h3 id={`demo-${project.id}`} className="demo__title">{project.title}</h3>
            <p className="demo__pitch">{playground.pitches[project.id]}</p>
            <div className="demo__action">
              <Link className="btn btn--solid" to={project.to}>Open live demo</Link>
            </div>
          </RevealItem>
        ))}
      </Reveal>

      <p className="demos__more">
        <Link className="link" to="/projects">Read more about each project</Link>
      </p>
    </Section>
  );
}
