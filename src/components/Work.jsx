import { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence } from 'framer-motion';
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
        <p className="case__label">Highlights</p>
        <Gets items={item.highlights} />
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
        <p className="case__label">Highlights</p>
        <Gets items={item.highlights} />
      </div>
      <Stack items={item.stack} />
    </RevealItem>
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
