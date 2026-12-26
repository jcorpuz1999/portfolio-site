import { about, certifications, education, work } from '../data/portfolio';
import Section from './Section';
import { Reveal, RevealItem } from './Reveal';
import './About.css';

function Rows({ heading, className, items }) {
  return (
    <RevealItem as="div" className={className}>
      <h3 className="creds__heading">{heading}</h3>
      <ul>
        {items.map(item => (
          <li key={item.title} className="cert">
            <div>
              <p className="cert__title">{item.title}</p>
              <p className="cert__meta">{item.meta}</p>
            </div>
            {item.url && (
              <a className="link cert__link" href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`View certificate: ${item.title}`}>
                View certificate
              </a>
            )}
          </li>
        ))}
      </ul>
    </RevealItem>
  );
}

export default function About() {
  const { toolkit } = about;
  const courses = certifications.map(c => ({ title: c.title, meta: `${c.provider} · ${c.year}`, url: c.url }));
  const schools = education.map(e => ({ title: e.school, meta: `${e.level} · ${e.period}` }));
  const jobs = [{ title: work.role, meta: `${work.company} · ${work.duration}` }];

  return (
    <Section id="about" title={about.title} lead={about.lead}>
      <Reveal className="toolkit__groups" amount={0.05}>
        {toolkit.groups.map(group => (
          <RevealItem as="div" key={group.name}>
            <h3 className="toolkit__name">{group.name}</h3>
            <ul className="chips">
              {group.items.map(name => <li key={name} className="chip">{name}</li>)}
            </ul>
          </RevealItem>
        ))}
      </Reveal>

      <Reveal className="grid creds" amount={0.1}>
        <Rows heading="Courses" className="creds__certs" items={courses} />
        <div className="creds__side">
          <Rows heading="Experience" items={jobs} />
          <Rows heading="Education" items={schools} />
        </div>
      </Reveal>
    </Section>
  );
}
