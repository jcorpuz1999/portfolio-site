import { details, education } from '../data/portfolio';
import { Reveal, RevealItem } from './Reveal';
import './About.css';

export default function About() {
  return (
    <section id="about" className="page about">
      <div className="about__grid">
        <Reveal>
          <RevealItem><h2 className="page__title">More about me</h2></RevealItem>
          <RevealItem className="panel about__details">
            <dl>
              {details.map(item => (
                <div key={item.label} className="about__row">
                  <dt>{item.label}</dt>
                  <dd>{item.href ? <a href={item.href}>{item.value}</a> : item.value}</dd>
                </div>
              ))}
            </dl>
          </RevealItem>
        </Reveal>

        <Reveal>
          <RevealItem><h2 className="page__title">Education</h2></RevealItem>
          {education.map(item => (
            <RevealItem key={item.school} className="panel about__school">
              <div className="about__school-top">
                <span>{item.level}</span>
                <span>{item.period}</span>
              </div>
              <h3>{item.school}</h3>
            </RevealItem>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
