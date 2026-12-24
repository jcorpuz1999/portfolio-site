import { Check } from 'lucide-react';

/* Where the shopper is in checkout. Finished steps can be reopened. */
export default function Stepper({ steps, current, onGo }) {
  return (
    <ol className="s-stepper" aria-label="Checkout progress">
      {steps.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo';
        return (
          <li key={s} className={`s-stepper__item is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            {state === 'done'
              ? <button type="button" onClick={() => onGo(i)} aria-label={`Go back to ${s}`}><span className="s-stepper__dot"><Check size={14} aria-hidden="true" /></span>{s}</button>
              : <span><span className="s-stepper__dot">{i + 1}</span>{s}</span>}
          </li>
        );
      })}
    </ol>
  );
}
