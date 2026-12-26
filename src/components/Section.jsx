import { Reveal, RevealItem } from './Reveal';

/*
 * Every section on the page starts the same way: one left-aligned heading and one lead,
 * on the same container, with the same spacing. The heading takes focus when a
 * keyboard user jumps here from the navigation.
 */
export default function Section({ id, title, lead, band = false, children }) {
  const titleId = `${id}-title`;
  return (
    <section
      id={id}
      className={`section${band ? ' section--band' : ''}`}
      aria-labelledby={titleId}
    >
      <div className="container">
        <Reveal className="section__head">
          <RevealItem as="h2" id={titleId} className="section__title" tabIndex={-1} data-focus-target>
            {title}
          </RevealItem>
          {lead && <RevealItem as="p" className="section__lead">{lead}</RevealItem>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
