import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { profile } from '../data/portfolio';
import { scrollToId } from '../lib/stops';
import NextLine from './NextLine';
import './Home.css';

const ease = [0.22, 1, 0.36, 1];

const line = {
  hidden: { y: '110%' },
  show: { y: 0, transition: { duration: 0.95, ease } },
};

const fade = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

export default function Home() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const opacity = useTransform(scrollYProgress, [0.2, 0.75], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -110]);

  const go = id => e => { e.preventDefault(); scrollToId(id); };

  return (
    <section id="home" ref={ref} className="page home">
      <motion.div className="home__scroll" style={{ opacity, y }}>
        <motion.div
          className="home__inner"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.13, delayChildren: 0.1 } } }}
        >
          <motion.p className="home__status" variants={fade}>
            <span className="home__status-dot" aria-hidden="true" />
            {profile.status}
          </motion.p>

          <h1 className="home__name">
            <span className="home__mask"><motion.span variants={line}>{profile.firstName}</motion.span></span>{' '}
            <span className="home__mask"><motion.span variants={line}>{profile.lastName}</motion.span></span>
          </h1>

          <motion.p className="home__role" variants={fade}>
            {profile.role} {profile.company && ` at ${profile.company}` }
          </motion.p>

          <motion.div className="home__summary panel" variants={fade}>
            {profile.summary.map(text => <p key={text}>{text}</p>)}
            <div className="home__actions">
              <a className="btn btn--solid" href="#contact" onClick={go('contact')}>Get in touch</a>
              <a className="btn" href="#experience" onClick={go('experience')}>See my work</a>
              <Link className="btn" to="/projects">Templates &amp; side projects</Link>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      <div className="home__next">
        <NextLine to="about" label="Scroll to education and details" />
      </div>
    </section>
  );
}
