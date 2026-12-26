import { motion } from 'framer-motion';

const ease = [0.22, 1, 0.36, 1];

/* Only opacity and transform move, so every reveal runs on the GPU. */
const TAGS = {
  div: motion.div,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
  li: motion.li,
  article: motion.article,
  section: motion.section,
  dl: motion.dl,
};

const GROUPS = { div: motion.div, ul: motion.ul, ol: motion.ol };

/* Staggers its <RevealItem> children in when the group scrolls into view. */
export function Reveal({ as = 'div', children, className, amount = 0.15, stagger = 0.08 }) {
  const Group = GROUPS[as];
  return (
    <Group
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
    >
      {children}
    </Group>
  );
}

/* `as` lets the animated element be the grid item itself (an article, a list item). */
export function RevealItem({ as = 'div', children, ...rest }) {
  const Tag = TAGS[as];
  return (
    <Tag
      {...rest}
      variants={{
        hidden: { opacity: 0, y: 24 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
      }}
    >
      {children}
    </Tag>
  );
}
