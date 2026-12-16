import { useState } from 'react';
import { contacts, github, profile } from '../data/portfolio';
import { Logo } from './Icons';
import { Reveal, RevealItem } from './Reveal';
import NextLine from './NextLine';
import './Contact.css';

function Row({ contact }) {
  const [copied, setCopied] = useState(false);
  const external = contact.url.startsWith('http');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.details);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the text is still selectable */
    }
  };

  return (
    <RevealItem from="left" className="contact__row">
      <div className="contact__head">
        <h3><Logo name={contact.logo} size={22} />{contact.site}</h3>
        {contact.url ? (
          <a
            className="btn"
            href={contact.url}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
          >
            {contact.action}
          </a>
        ) : (
          <span className="btn btn--disabled" aria-disabled="true">Link coming soon</span>
        )}
      </div>
      <div className="panel contact__details">
        <span>{contact.details}</span>
        {contact.url && (
          <button type="button" onClick={copy} aria-live="polite">
            {copied ? 'Copied' : 'Copy URL'}
          </button>
        )}
      </div>
    </RevealItem>
  );
}

export default function Contact() {
  return (
    <section id="contact" className="page contact">
      <div className="page__inner contact__inner">
        <h2 className="page__title">Contact me</h2>
        <Reveal className="contact__rows">
          {contacts.map(contact => <Row key={contact.site} contact={contact} />)}
        </Reveal>
      </div>

      <NextLine to="home" label="Back to top" up />

      <footer className="contact__footer">
        <span>© {new Date().getFullYear()} {profile.firstName} {profile.lastName}</span>
        <a href={github} target="_blank" rel="noopener noreferrer">GitHub</a>
      </footer>
    </section>
  );
}
