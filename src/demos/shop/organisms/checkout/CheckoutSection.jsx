import { Check } from 'lucide-react';

/*
 * One step of checkout. Finished steps fold down to a short summary with an
 * Edit link, the current step is open, and later steps wait as a heading.
 */
export default function CheckoutSection({ index, current, title, summary, onEdit, children }) {
  const state = index < current ? 'done' : index === current ? 'current' : 'todo';
  return (
    <section className={`s-cs is-${state}`} aria-labelledby={`cs-${index}-h`}>
      <header className="s-cs__head">
        <span className="s-cs__num" aria-hidden="true">{state === 'done' ? <Check size={16} /> : index + 1}</span>
        <h2 className="s-h3" id={`cs-${index}-h`} tabIndex={-1}>{title}</h2>
        {state === 'done' && <button type="button" className="s-link s-cs__edit" onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`}>Edit</button>}
      </header>
      {state === 'done' && <div className="s-cs__summary">{summary}</div>}
      {state === 'current' && <div className="s-cs__body">{children}</div>}
    </section>
  );
}
