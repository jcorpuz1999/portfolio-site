import { skills, experience, certifications } from '../data/portfolio';

export const PAGE_SIZE = { skills: 6, experience: 3, certifications: 6 };

export const nodes = [
  { id: 'home', label: 'Personal details', icon: 'user',
    sub: { id: 'about', label: 'Education and details' } },
  { id: 'skills', label: 'Skills', icon: 'code',
    sub: skills.length > PAGE_SIZE.skills ? { id: 'skills-more', label: 'More skills' } : null },
  { id: 'experience', label: 'Experience', icon: 'timeline',
    sub: experience.projects.length > PAGE_SIZE.experience ? { id: 'experience-more', label: 'More experience' } : null },
  { id: 'certifications', label: 'Certifications', icon: 'award',
    sub: certifications.length > PAGE_SIZE.certifications ? { id: 'certifications-more', label: 'More certifications' } : null },
  { id: 'contact', label: 'Contact', icon: 'mail', sub: null },
];

const step = 1 / (nodes.length - 1);

// Every scroll stop in page order, with its position (0 to 1) along the nav line.
export const stops = nodes.flatMap((node, i) => [
  { id: node.id, pos: i * step },
  ...(node.sub ? [{ id: node.sub.id, pos: (i + 0.5) * step }] : []),
]);

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}
