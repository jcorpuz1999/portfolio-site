import { Link } from 'react-router-dom';
import { ArrowLeft, Palette } from 'lucide-react';
import { to } from '../paths';

/* Reminds visitors this is a portfolio demo, and gives a way back. */
export default function DemoBar() {
  return (
    <div className="s-demobar">
      <div className="s-wrap s-demobar__in">
        <Link to="/projects" className="s-demobar__link"><ArrowLeft size={15} aria-hidden="true" /> Back to projects</Link>
        <p>Demo store. Alon Goods is a made-up shop, nothing here is real and no payment is taken.</p>
        <Link to={to('/design')} className="s-demobar__link"><Palette size={15} aria-hidden="true" /> Design notes</Link>
      </div>
    </div>
  );
}
