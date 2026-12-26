import { useState } from 'react';
import { Link } from 'react-router-dom';
import copyIcon from 'react-useanimations/lib/copy';
import download from 'react-useanimations/lib/download';
import githubIcon from 'react-useanimations/lib/github';
import linkedin from 'react-useanimations/lib/linkedin';
import mail from 'react-useanimations/lib/mail';
import { availability, contact, contacts, github, profile } from '../data/portfolio';
import AnimLink from './AnimLink';
import { scrollToId } from '../lib/stops';
import SuccessIcon from './SuccessIcon';
import Section from './Section';
import { Reveal, RevealItem } from './Reveal';
import './Contact.css';

const ICONS = { mail, linkedin, github: githubIcon, download };

function Channel({ item }) {
  const [copied, setCopied] = useState(false);
  const external = item.url.startsWith('http');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.copy ?? item.details);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: the text is still selectable */
    }
  };

  return (
    <RevealItem as="li" className="channel panel">
      <h3 className="channel__name">{item.site}</h3>
      <p className="channel__details">{item.details}</p>
      <div className="btn-row channel__actions">
        <AnimLink
          className="btn"
          icon={ICONS[item.icon]}
          interaction={item.icon === 'download' ? 'hover' : undefined}
          href={item.url}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
        >
          {item.action}
        </AnimLink>
        {copied ? (
          <button type="button" className="btn" aria-live="polite"><SuccessIcon size={18} />Copied</button>
        ) : (
          <AnimLink as="button" type="button" className="btn" icon={copyIcon} onClick={copy}>Copy</AnimLink>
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
            <RevealItem as="div" className="btn-row">
              <AnimLink className="btn btn--solid" icon={mail} href={`mailto:${profile.email}`}>{contact.primaryLabel}</AnimLink>
            </RevealItem>
            <RevealItem as="p" className="contact__avail">
              <span className="status__dot" aria-hidden="true" />
              {availability.status}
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
