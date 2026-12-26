import { certifications, credentials, education } from '../data/portfolio';
import Section from './Section';
import { Reveal, RevealItem } from './Reveal';
import './Credentials.css';

export default function Credentials() {
  return (
    <Section id="credentials" title={credentials.title} lead={credentials.lead}>
      <Reveal className="grid creds" amount={0.1}>
        <RevealItem as="div" className="creds__certs">
          <h3 className="creds__heading">Courses</h3>
          <ul>
            {certifications.map(cert => (
              <li key={cert.title} className="cert">
                <div>
                  <p className="cert__title">{cert.title}</p>
                  <p className="cert__meta">{cert.provider} · {cert.year}</p>
                </div>
                {cert.url && (
                  <a
                    className="link cert__link"
                    href={cert.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View certificate: ${cert.title}`}
                  >
                    View certificate
                  </a>
                )}
              </li>
            ))}
          </ul>
        </RevealItem>

        <RevealItem as="div" className="creds__edu">
          <h3 className="creds__heading">Education</h3>
          <ul>
            {education.map(item => (
              <li key={item.school} className="cert">
                <div>
                  <p className="cert__title">{item.school}</p>
                  <p className="cert__meta">{item.level} · {item.period}</p>
                </div>
              </li>
            ))}
          </ul>
        </RevealItem>
      </Reveal>
    </Section>
  );
}
