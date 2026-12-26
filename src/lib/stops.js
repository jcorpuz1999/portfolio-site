export const nodes = [
  { id: 'home', label: 'Overview', icon: 'user', sub: null },
  { id: 'value', label: 'How I grow your profit', icon: 'trend', sub: null },
  { id: 'work', label: 'Proof', icon: 'timeline', sub: null },
  { id: 'process', label: 'How we work', icon: 'steps', sub: null },
  { id: 'credentials', label: 'Credentials', icon: 'award', sub: null },
  { id: 'contact', label: 'Contact', icon: 'mail', sub: null },
];

const step = 1 / (nodes.length - 1);

// Every scroll stop in page order, with its position (0 to 1) along the nav line.
export const stops = nodes.flatMap((node, i) => [
  { id: node.id, pos: i * step },
  ...(node.sub ? [{ id: node.sub.id, pos: (i + 0.5) * step }] : []),
]);

/*
 * Scrolls to a section and moves keyboard focus with it, so a keyboard user
 * lands on the section's heading instead of staying behind on the link they used.
 */
export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  const target = el.querySelector('[data-focus-target]');
  if (target) target.focus({ preventScroll: true });
}
