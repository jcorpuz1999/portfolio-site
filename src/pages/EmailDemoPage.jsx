import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import SubHeader from '../components/SubHeader';
import { usePageTitle } from '../lib/usePageTitle';
import '../components/SubHeader.css';
import './EmailDemoPage.css';

const BASE = import.meta.env.BASE_URL;
const SRC = `${BASE}demos/email/order-confirmation.html`;

// Where the images live once deployed. Used when you copy the HTML,
// because an email can't load images from a relative path.
const absoluteImages = () => new URL(`${BASE}demos/email/img/`, window.location.href).href;

const SUBJECT = 'Your Alon Goods order ALN-10428 is confirmed';
const PREHEADER = "Order ALN-10428 is confirmed. We're packing it now and will send tracking as soon as it ships.";

const notes = [
  ['Tables, not flexbox', 'Mail apps still lean on table layout, so the 600px column is built from nested tables with inline styles.'],
  ['Outlook fallback', 'A ghost table keeps the column at 600px in desktop Outlook, and fonts fall back to Arial there.'],
  ['Preheader', 'The grey preview line beside the subject is written on purpose, and padded so no body text leaks into it.'],
  ['Bulletproof button', 'The call to action is a styled table cell with a link inside, so it still renders with images blocked.'],
  ['Dark mode', 'Apps that support prefers-color-scheme get a deep teal palette. Try the toggle above.'],
  ['Small screens', 'Below 620px the columns stack, the button fills the width and the type scales down.'],
];

function Segmented({ label, value, onChange, options }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          className="seg__btn"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// Remembers each dark-mode rule's original media query. Once a rule is
// switched to "all" or "not all" its text no longer mentions the color scheme.
const darkRules = new WeakMap();

function setEmailDark(doc, dark) {
  // Flip the email's own prefers-color-scheme rule on or off, so the toggle
  // behaves the same whatever the visitor's system setting is.
  let found = false;
  for (const sheet of Array.from(doc.styleSheets)) {
    for (const rule of Array.from(sheet.cssRules)) {
      if (rule.type !== CSSRule.MEDIA_RULE) continue;
      const original = darkRules.get(rule) ?? rule.media.mediaText;
      if (!/prefers-color-scheme/.test(original)) continue;
      darkRules.set(rule, original);
      rule.media.mediaText = dark ? 'all' : 'not all';
      found = true;
    }
  }
  return found;
}

export default function EmailDemoPage() {
  usePageTitle('Order confirmation email demo | Jeremiah Corpuz');
  const frameRef = useRef(null);
  const observerRef = useRef(null);
  const copyTimer = useRef(0);

  const [tab, setTab] = useState('preview');
  const [width, setWidth] = useState('desktop');
  const [scheme, setScheme] = useState('light');
  const [height, setHeight] = useState(1400);
  const [source, setSource] = useState('');
  const [copied, setCopied] = useState('idle');
  const [canDark, setCanDark] = useState(true);

  useEffect(() => {
    let live = true;
    fetch(SRC)
      .then(r => r.text())
      .then(text => { if (live) setSource(text.replaceAll('src="img/', `src="${absoluteImages()}`)); })
      .catch(() => { if (live) setSource(''); });
    return () => { live = false; clearTimeout(copyTimer.current); observerRef.current?.disconnect(); };
  }, []);

  const applyScheme = useCallback(dark => {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    try { setCanDark(setEmailDark(doc, dark)); } catch { setCanDark(false); }
  }, []);

  const onLoad = () => {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    applyScheme(scheme === 'dark');
    observerRef.current?.disconnect();
    const measure = () => setHeight(Math.ceil(doc.documentElement.scrollHeight));
    measure();
    observerRef.current = new ResizeObserver(measure);
    observerRef.current.observe(doc.body);
  };

  const onScheme = value => { setScheme(value); applyScheme(value === 'dark'); };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopied('done');
    } catch {
      const area = document.createElement('textarea');
      area.value = source;
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      setCopied(ok ? 'done' : 'failed');
    }
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied('idle'), 2200);
  };

  const mobile = width === 'mobile';

  return (
    <main className="sub email">
      <SubHeader backTo="/projects" backLabel="Templates & side projects" title="Order confirmation email">
        A transactional email for a small online shop. The brand, customer and
        order are made up. Switch the width, flip it to dark mode, or take the HTML.
      </SubHeader>

      <div className="email__bar" role="toolbar" aria-label="Email viewer controls">
        <Segmented
          label="View"
          value={tab}
          onChange={setTab}
          options={[{ value: 'preview', label: 'Preview' }, { value: 'html', label: 'HTML' }]}
        />
        {tab === 'preview' && (
          <>
            <Segmented
              label="Width"
              value={width}
              onChange={setWidth}
              options={[{ value: 'desktop', label: 'Desktop' }, { value: 'mobile', label: 'Mobile' }]}
            />
            {canDark && (
              <Segmented
                label="Email colors"
                value={scheme}
                onChange={onScheme}
                options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]}
              />
            )}
          </>
        )}
        <span className="email__bar-gap" />
        <button type="button" className="btn email__copy" onClick={copy} disabled={!source}>
          {copied === 'done' ? 'Copied' : copied === 'failed' ? 'Copy failed' : 'Copy HTML'}
        </button>
        <a className="btn" href={SRC} target="_blank" rel="noreferrer">Open in new tab</a>
      </div>

      <div className="email__stage panel" data-width={width} data-scheme={scheme}>
        {tab === 'preview' ? (
          <div className="email__client" style={{ '--client-w': mobile ? '375px' : '720px' }}>
            <div className="email__head">
              <span className="email__avatar" aria-hidden="true">A</span>
              <div className="email__meta">
                <p className="email__from"><strong>Alon Goods</strong> <span>orders@alon.example</span></p>
                <p className="email__subject">{SUBJECT}</p>
                <p className="email__pre">{PREHEADER}</p>
              </div>
            </div>
            <iframe
              ref={frameRef}
              title="Order confirmation email preview"
              src={SRC}
              onLoad={onLoad}
              style={{ height }}
              className="email__frame"
            />
          </div>
        ) : (
          <pre className="email__code" tabIndex={0} aria-label="Email HTML source"><code>{source || 'Loading…'}</code></pre>
        )}
      </div>

      <section className="email__notes" aria-labelledby="email-notes">
        <h2 id="email-notes" className="email__notes-title">How it is built</h2>
        <dl>
          {notes.map(([term, text]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p className="email__more">
          The same shop has an <Link to="/projects/admin">admin dashboard</Link>,
          and its order page can send this email to the customer.
        </p>
      </section>
    </main>
  );
}
