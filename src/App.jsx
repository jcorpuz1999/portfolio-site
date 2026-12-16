import { MotionConfig } from 'framer-motion';
import './index.css';
import Background from './components/Background';
import ThemeToggle from './components/ThemeToggle';
import NodeNav from './components/NodeNav';
import Home from './components/Home';
import About from './components/About';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Certifications from './components/Certifications';
import Contact from './components/Contact';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Background />
      <ThemeToggle />
      <NodeNav />
      <main className="pages">
        <Home />
        <About />
        <Skills />
        <Experience />
        <Certifications />
        <Contact />
      </main>
    </MotionConfig>
  );
}
