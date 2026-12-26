import { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { projects } from '../data/projects';
import { work } from '../data/portfolio';
import Section from './Section';
import Lightbox from './Lightbox';
import { Reveal, RevealItem } from './Reveal';
import './Work.css';

const SHOTS_SHOWN = 4;

function Gets({ items }) {
  return (
    <ul className="case__gets checks">
      {items.map(item => <li key={item}>{item}</li>)}
    </ul>
  );
}

function Stack({ items }) {
  return (
    <ul className="chips case__stack" aria-label="Tools used">
      {items.map(item => <li key={item} className="chip">{item}</li>)}
    </ul>
  );
}

function Featured({ item, onOpen }) {
  const shots = item.images.slice(0, SHOTS_SHOWN);
  return (
    <RevealItem as="article" className="case case--feature panel" aria-labelledby={`case-${item.id}`}>
      <div className="case--feature__copy">
        <p className="case__meta">{item.scale} · {item.period}</p>
        <h3 id={`case-${item.id}`} className="case__name">{item.name}</h3>
        <p className="case__did">{item.did}</p>
        <p className="case__label">What the business got</p>
        <Gets items={item.gets} />
        <Stack items={item.stack} />
      </div>

      <div className="case--feature__shots">
        <ul className="shots">
          {shots.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                className="shot"
                onClick={() => onOpen(item, i)}
                aria-label={`Open ${item.name} screenshot ${i + 1}`}
              >
                <img src={src} alt="" loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn" onClick={() => onOpen(item, 0)}>
          See all {item.images.length} screenshots
        </button>
      </div>
    </RevealItem>
  );
}

function Case({ item }) {
  return (
    <RevealItem as="article" className="case case--grid panel lift" aria-labelledby={`case-${item.id}`}>
      <header className="case__head">
        <p className="case__meta">{item.scale}{item.period && ` · ${item.period}`}</p>
        <h3 id={`case-${item.id}`} className="case__name">{item.name}</h3>
      </header>
      <p className="case__did">{item.did}</p>
      <div className="case__got">
        <p className="case__label">What the business got</p>
        <Gets items={item.gets} />
      </div>
      <Stack items={item.stack} />
    </RevealItem>
  );
}

function Demos() {
  const { demos } = work;
  const order = Object.keys(demos.pitches);
  const items = order.map(id => projects.find(p => p.id === id)).filter(Boolean);

  return (
    <div className="demos">
      <Reveal className="demos__head">
        <RevealItem as="h3" className="demos__title">{demos.title}</RevealItem>
        <RevealItem as="p" className="demos__lead">{demos.lead}</RevealItem>
      </Reveal>

      <Reveal className="demo-grid" amount={0.05}>
        {items.map(project => (
          <RevealItem as="article" key={project.id} className="demo panel lift" aria-labelledby={`demo-${project.id}`}>
            <Link to={project.to} className="demo__media" tabIndex={-1} aria-hidden="true">
              <img src={project.thumb} alt="" loading="lazy" decoding="async" />
              <span className="demo__kind chip">{project.kind}</span>
            </Link>
            <h4 id={`demo-${project.id}`} className="demo__title">{project.title}</h4>
            <p className="demo__pitch">{demos.pitches[project.id]}</p>
            <div className="demo__action">
              <Link className="btn btn--solid" to={project.to}>Open live demo</Link>
            </div>
          </RevealItem>
        ))}
      </Reveal>

      <p className="demos__more">
        <Link className="link" to="/projects">See every template and side project</Link>
      </p>
    </div>
  );
}

export default function Work() {
  const [open, setOpen] = useState(null);
  const onOpen = useCallback((item, index) => setOpen({ item, index }), []);
  const onClose = useCallback(() => setOpen(null), []);
  const onIndex = useCallback(index => setOpen(o => o && { ...o, index }), []);

  const [featured, ...rest] = work.cases;

  return (
    <Section id="work" title={work.title} lead={work.lead}>
      <p className="work__company">
        <strong>{work.company}</strong>
        <span>{work.role}</span>
        <span>{work.duration}</span>
      </p>

      <Reveal className="cases" amount={0.05}>
        <Featured item={featured} onOpen={onOpen} />
        {rest.map(item => <Case key={item.id} item={item} />)}
      </Reveal>

      <Demos />

      {createPortal(
        <AnimatePresence>
          {open && (
            <Lightbox
              title={open.item.name}
              images={open.item.images}
              index={open.index}
              onIndex={onIndex}
              onClose={onClose}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </Section>
  );
}
