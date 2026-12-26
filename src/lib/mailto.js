import { profile } from '../data/portfolio';

/* Builds a mailto: link with the subject and body already filled in. */
export function mailtoHref({ subject, body }) {
  const params = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${profile.email}${params.length ? `?${params.join('&')}` : ''}`;
}
