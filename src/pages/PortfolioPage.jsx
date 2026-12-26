import NodeNav from '../components/NodeNav';
import Home from '../components/Home';
import Work from '../components/Work';
import Playground from '../components/Playground';
import About from '../components/About';
import Contact from '../components/Contact';
import { usePageTitle } from '../lib/usePageTitle';

export default function PortfolioPage() {
  usePageTitle('Jeremiah Corpuz | Frontend Developer');
  return (
    <>
      <NodeNav />
      <main id="main" className="pages" tabIndex={-1}>
        <Home />
        <Work />
        <Playground />
        <About />
        <Contact />
      </main>
    </>
  );
}
