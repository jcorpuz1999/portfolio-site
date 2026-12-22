import NodeNav from '../components/NodeNav';
import Home from '../components/Home';
import About from '../components/About';
import Skills from '../components/Skills';
import Experience from '../components/Experience';
import Certifications from '../components/Certifications';
import Contact from '../components/Contact';

export default function PortfolioPage() {
  return (
    <>
      <NodeNav />
      <main className="pages">
        <Home />
        <About />
        <Skills />
        <Experience />
        <Certifications />
        <Contact />
      </main>
    </>
  );
}
