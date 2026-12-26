import { motion } from 'framer-motion';
import download from 'react-useanimations/lib/download';
import { availability, hero } from '../data/portfolio';
import AnimLink from './AnimLink';
import { scrollToId } from '../lib/stops';
import NextLine from './NextLine';
import './Home.css';

const ease = [0.22, 1, 0.36, 1];

const rise = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

function Headline() {
  return hero.headline.map((part, i) => (
    typeof part === 'string'
      ? part
      : <span key={i} className="hl">{part.mark}</span>
  ));
}

export default function Home() {
  const go = id => e => { e.preventDefault(); scrollToId(id); };

  return (
    <section id="home" className="section hero" aria-labelledby="home-title">
      <div className="container">
        <motion.div
          className="grid hero__grid"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } }}
        >
          <div className="hero__copy">
            <motion.p className="status" variants={rise}>
              <span className="status__dot" aria-hidden="true" />
              {availability.status}
            </motion.p>

            <motion.h1
              id="home-title"
              className="hero__title"
              tabIndex={-1}
              data-focus-target
              variants={rise}
            >
              <Headline />
            </motion.h1>

            <motion.p className="hero__lead" variants={rise}>{hero.lead}</motion.p>

            <motion.div className="btn-row hero__actions" variants={rise}>
              <a className="btn btn--solid" href={`#${hero.primary.to}`} onClick={go(hero.primary.to)}>
                {hero.primary.label}
              </a>
              <AnimLink className="btn" icon={download} interaction="hover" href={hero.secondary.url} target="_blank" rel="noopener noreferrer">
                {hero.secondary.label}
              </AnimLink>
            </motion.div>
          </div>

          <motion.dl className="ledger" variants={rise}>
            {hero.proof.map(item => (
              <div className="ledger__row" key={item.label}>
                <dt>{item.figure}</dt>
                <dd>{item.label}</dd>
              </div>
            ))}
          </motion.dl>
        </motion.div>

        <NextLine to="work" label="Scroll to my work" />
      </div>
    </section>
  );
}
