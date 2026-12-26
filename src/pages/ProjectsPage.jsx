import { Link } from 'react-router-dom';
import { Reveal, RevealItem } from '../components/Reveal';
import SubHeader from '../components/SubHeader';
import { projects } from '../data/projects';
import { usePageTitle } from '../lib/usePageTitle';
import '../components/SubHeader.css';
import './ProjectsPage.css';

export default function ProjectsPage() {
  usePageTitle('Templates and side projects | Jeremiah Corpuz');
  return (
    <main className="sub">
      <SubHeader backTo="/" backLabel="Portfolio" title="Templates & side projects">
        Things I built on my own time, outside the jobs listed in my experience.
        Each one has a live demo you can click through.
      </SubHeader>

      <Reveal className="projects" amount={0.1}>
        {projects.map(project => (
          <RevealItem key={project.id} className="project-wrap">
            <span className="project__node" aria-hidden="true" />
            <article className="project panel">
              <Link
                to={project.to}
                className="project__shot"
                tabIndex={-1}
                aria-hidden="true"
              >
                <img src={project.thumb} alt="" loading="lazy" />
              </Link>
              <div className="project__body">
                <p className="project__kind">{project.kind}</p>
                <h2 className="project__title">{project.title}</h2>
                <p className="project__summary">{project.summary}</p>
                <ul className="project__tags">
                  {project.tags.map(tag => <li key={tag}>{tag}</li>)}
                </ul>
                <div className="project__actions">
                  <Link className="btn btn--solid" to={project.to}>Live demo</Link>
                </div>
              </div>
            </article>
          </RevealItem>
        ))}
      </Reveal>
    </main>
  );
}
