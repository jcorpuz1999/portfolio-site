import { useState } from 'react';
import { Link } from 'react-router-dom';
import { availability, contact, contacts, github, hero, profile } from '../data/portfolio';
import { mailtoHref } from '../lib/mailto';
import { scrollToId } from '../lib/stops';
import { Logo } from './Icons';
import SuccessIcon from './SuccessIcon';
import Section from './Section';
import { Reveal, RevealItem } from './Reveal';
import './Contact.css';

function Channel({ item }) {
  const [copied, setCopied] = useState(false);
  const external = item.url.startsWith('http');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.details);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the text is still selectable */
    }
  };

  return (
    <RevealItem as="li" className="channel panel">
      <h3 className="channel__name"><Logo name={item.logo} size={22} />{item.site}</h3>
      <p className="channel__details">{item.details}</p>
      <div className="btn-row channel__actions">
        {item.url ? (
          <a
            className="btn"
            href={item.url}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
          >
            {item.action}
          </a>
        ) : (
          <span className="btn btn--disabled" aria-disabled="true">Link coming soon</span>
        )}
        {item.url && (
          <button type="button" className="btn" onClick={copy} aria-live="polite">
            {copied ? <><SuccessIcon size={18} />Copied</> : 'Copy'}
          </button>
        )}
      </div>
    </RevealItem>
  );
}

export default function Contact() {
  return (
    <>
      <Section id="contact" title={contact.title} lead={contact.lead} band>
        <div className="grid contact__grid">
          <Reveal className="contact__cta" amount={0.1}>
            <RevealItem as="p" className="contact__urgency">
              <span className="mark">{contact.urgency}</span>
            </RevealItem>
            <RevealItem as="div" className="btn-row contact__actions">
              <a className="btn btn--solid" href={mailtoHref(hero.primary)}>{contact.primaryLabel}</a>
            </RevealItem>
            <RevealItem as="p" className="contact__avail">
              <span className="status__dot" aria-hidden="true" />
              {availability.status}. {availability.reply}
            </RevealItem>
          </Reveal>

          <Reveal as="ul" className="channels" amount={0.05}>
            {contacts.map(item => <Channel key={item.site} item={item} />)}
          </Reveal>
        </div>
      </Section>

      <footer className="site-footer">
        <div className="container site-footer__row">
          <span>© {new Date().getFullYear()} {profile.fullName}</span>
          <span>{profile.location} · {profile.timezone}</span>
          <Link className="link" to="/projects">Templates and side projects</Link>
          <a className="link" href={github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <button type="button" className="link" onClick={() => scrollToId('home')}>Back to top</button>
        </div>
      </footer>
    </>
  );
}
