import NodeNav from '../components/NodeNav';
import Home from '../components/Home';
import Value from '../components/Value';
import Work from '../components/Work';
import Process from '../components/Process';
import Credentials from '../components/Credentials';
import Contact from '../components/Contact';
import { usePageTitle } from '../lib/usePageTitle';

export default function PortfolioPage() {
  usePageTitle('Jeremiah Corpuz | Frontend engineer who grows your store\'s profit');
  return (
    <>
      <NodeNav />
      <main id="main" className="pages" tabIndex={-1}>
        <Home />
        <Value />
        <Work />
        <Process />
        <Credentials />
        <Contact />
      </main>
    </>
  );
}
