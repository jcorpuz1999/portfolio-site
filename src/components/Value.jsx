import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { value } from '../data/portfolio';
import Section from './Section';
import Expand from './Expand';
import { Reveal, RevealItem } from './Reveal';
import ProfitCalculator from './ProfitCalculator';
import './Value.css';

function Lever({ lever, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  const { stat } = lever;

  return (
    <RevealItem as="article" className="lever panel" aria-labelledby={`lever-${lever.id}`}>
      <div className="lever__top">
        <header className="lever__intro">
          <p className="lever__gain">{lever.gain}</p>
          <h3 id={`lever-${lever.id}`} className="lever__title">{lever.title}</h3>
        </header>

        <div className="lever__stat">
          <p className="lever__fig">{stat.figure}</p>
          <div>
            <p className="lever__text">{stat.text}</p>
            <p className="lever__src">
              Source:{' '}
              {stat.url
                ? <a className="link" href={stat.url} target="_blank" rel="noopener noreferrer">{stat.source}</a>
                : stat.source}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn lever__toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(o => !o)}
        >
          {open ? 'Hide the details' : 'See how I do it'}
          <ChevronDown className="lever__chevron" size={18} aria-hidden="true" />
        </button>
      </div>

      <Expand id={panelId} open={open}>
        <div className="lever__more">
          <div>
            <h4 className="lever__label">What I do</h4>
            <ul className="checks">
              {lever.actions.map(action => <li key={action}>{action}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="lever__label">Where I did it</h4>
            <p>{lever.proof}</p>
          </div>
          <div>
            <h4 className="lever__label">How we track it</h4>
            <p>{lever.measure}</p>
          </div>
        </div>
      </Expand>
    </RevealItem>
  );
}

export default function Value() {
  return (
    <Section id="value" title={value.title} lead={value.lead} band>
      <Reveal className="levers" amount={0.05}>
        {value.levers.map((lever, i) => <Lever key={lever.id} lever={lever} defaultOpen={i === 0} />)}
      </Reveal>
      <ProfitCalculator />
    </Section>
  );
}
