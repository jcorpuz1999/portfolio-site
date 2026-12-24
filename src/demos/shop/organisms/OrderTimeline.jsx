import { Check } from 'lucide-react';

/* Where an order is, as a list of steps with times. `steps` are {label, detail, state: done|current|todo}. */
export default function OrderTimeline({ steps }) {
  return (
    <ol className="s-timeline">
      {steps.map(s => (
        <li key={s.label} className={`is-${s.state}`} aria-current={s.state === 'current' ? 'step' : undefined}>
          <span className="s-timeline__dot">{s.state === 'done' && <Check size={14} aria-hidden="true" />}</span>
          <span className="s-timeline__text"><strong>{s.label}</strong><span className="s-small s-muted">{s.detail}</span></span>
        </li>
      ))}
    </ol>
  );
}
