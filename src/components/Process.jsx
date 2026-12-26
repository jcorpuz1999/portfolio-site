import { process as plan } from '../data/portfolio';
import Section from './Section';
import { Reveal, RevealItem } from './Reveal';
import './Process.css';

export default function Process() {
  const { toolkit } = plan;

  return (
    <Section id="process" title={plan.title} lead={plan.lead} band>
      {/* A real sequence, so these are numbered. */}
      <Reveal as="ol" className="steps" amount={0.1}>
        {plan.steps.map((step, i) => (
          <RevealItem as="li" key={step.title} className="step">
            <span className="step__n" aria-hidden="true">{i + 1}</span>
            <h3 className="step__title">{step.title}</h3>
            <p className="step__text">{step.text}</p>
          </RevealItem>
        ))}
      </Reveal>

      <Reveal className="aside" amount={0.1}>
        <RevealItem as="div" className="panel aside__card">
          <h3 className="aside__title">What I need from you</h3>
          <ul className="checks">
            {plan.needs.map(need => <li key={need}>{need}</li>)}
          </ul>
        </RevealItem>
        <RevealItem as="div" className="panel aside__card">
          <h3 className="aside__title">When I work</h3>
          <p>{plan.hours}</p>
        </RevealItem>
      </Reveal>

      <div className="toolkit">
        <Reveal className="toolkit__head">
          <RevealItem as="h3" className="toolkit__title">{toolkit.title}</RevealItem>
        </Reveal>
        <Reveal className="toolkit__groups" amount={0.05}>
          {toolkit.groups.map(group => (
            <RevealItem as="div" key={group.name} className="toolkit__group">
              <h4 className="toolkit__name">{group.name}</h4>
              <ul className="chips">
                {group.items.map(([name]) => <li key={name} className="chip">{name}</li>)}
              </ul>
            </RevealItem>
          ))}
        </Reveal>
      </div>
    </Section>
  );
}
