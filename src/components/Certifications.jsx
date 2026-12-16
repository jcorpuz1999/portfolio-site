import { certifications } from '../data/portfolio';
import { PAGE_SIZE } from '../lib/stops';
import { Logo } from './Icons';
import { Reveal, RevealItem } from './Reveal';
import './Certifications.css';

function Grid({ items }) {
  return (
    <Reveal className="certs__grid" amount={0.1}>
      {items.map(cert => (
        <RevealItem key={cert.title} className="panel cert">
          <div className="cert__top">
            <span className="cert__logo" title={cert.provider}>
              <Logo name={cert.logo} size={20} />
            </span>
            <span className="cert__provider">{cert.provider}</span>
            <span className="cert__year">{cert.year}</span>
          </div>
          <h3 className="cert__title">{cert.title}</h3>
          <p className="cert__summary">{cert.summary}</p>
          {cert.url ? (
            <a className="btn cert__btn" href={cert.url} target="_blank" rel="noopener noreferrer">
              View certificate
            </a>
          ) : (
            <span className="btn cert__btn btn--disabled" aria-disabled="true">Link coming soon</span>
          )}
        </RevealItem>
      ))}
    </Reveal>
  );
}

export default function Certifications() {
  const first = certifications.slice(0, PAGE_SIZE.certifications);
  const rest = certifications.slice(PAGE_SIZE.certifications);
  return (
    <>
      <section id="certifications" className="page certs">
        <div className="page__inner">
          <h2 className="page__title">Certifications</h2>
          <Grid items={first} />
        </div>
      </section>

      {rest.length > 0 && (
        <section id="certifications-more" className="page certs">
          <div className="page__inner">
            <h2 className="page__title">More certifications</h2>
            <Grid items={rest} />
          </div>
        </section>
      )}
    </>
  );
}
