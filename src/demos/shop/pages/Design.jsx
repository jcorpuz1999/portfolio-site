import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Heart } from 'lucide-react';
import { CREDITS } from '../../photos';
import { useMedia, useTitle, useToast } from '../hooks';
import { DUR, EASE } from '../motion';
import { to } from '../paths';
import * as v from '../lib/validate';
import Button from '../atoms/Button';
import { Input } from '../atoms/Fields';
import FormField from '../molecules/FormField';
import QuantityStepper from '../molecules/QuantityStepper';

const LEVELS = [
  ['Atoms', 'The smallest pieces that cannot be split and still work.', ['Button', 'Badge', 'Price', 'Rating', 'Input', 'Select', 'Checkbox', 'Spinner', 'Logo', 'ProductImage']],
  ['Molecules', 'A few atoms that do one small job together.', ['QuantityStepper', 'FormField', 'SwatchGroup', 'AddToCartButton', 'SearchBox', 'PromoForm', 'FreeShippingMeter', 'RadioCard', 'Accordion', 'Stepper']],
  ['Organisms', 'Sections of an interface built from molecules and atoms.', ['Header', 'CartDrawer', 'ProductCard', 'ProductGrid', 'FilterPanel', 'BuyBox', 'OrderSummary', 'CheckoutSection']],
  ['Templates', 'Page layouts with no real content, only structure.', ['ShopLayout', 'CheckoutLayout']],
  ['Pages', 'Templates filled with real products and orders, to test the system.', ['Home', 'Catalog', 'Product', 'Cart', 'Checkout', 'Confirmation', 'Track']],
];

const PRINCIPLES = [
  ['Scale', 'Bigger reads as more important.', 'On a product page the name and price are the two largest things. The whole shop uses three display sizes and a quiet text scale, so size always means something.'],
  ['Hierarchy', 'Order guides the eye.', 'Each view has one filled teal button. Secondary actions are outlined and the rest are plain links, so the next step is never in doubt.'],
  ['Balance', 'Weight is spread so nothing tips over.', 'The hero is deliberately lopsided: a large room photo with three small product cards on the right, a short headline and two buttons on the left. Product pages pair a large gallery with a taller buy box.'],
  ['Contrast', 'Difference makes things stand out.', 'Teal carries actions and marigold is kept for small highlights, so it still catches the eye. Prices and error text are high contrast, and errors never rely on colour alone.'],
  ['Gestalt', 'People group what sits close or looks alike.', 'A label, its field and its hint sit tight together, with more space between groups. Radio cards, swatches and steppers each look the same wherever they appear, so they feel familiar.'],
];

const MICRO = [
  ['Add to cart', 'Click the button', 'Spins briefly, turns into a green “Added”, the photo jumps into the cart icon, the cart count ticks up as it lands and a toast offers “View cart”.', 'Confirms the action and shows where the item went.'],
  ['Wishlist heart', 'Click the heart', 'Fills and pops once, and a toast says what changed.', 'A toggle that shows its state at a glance.'],
  ['Quantity stepper', 'Click plus or minus', 'The number ticks, minus stops at 1 and plus stops at the stock limit, with a tooltip saying why.', 'Prevents errors instead of reporting them.'],
  ['Remove from cart', 'Click Remove', 'The line goes and a toast offers Undo for several seconds.', 'Lets people recover from a slip.'],
  ['Discount code', 'Submit a code', 'A valid code becomes a green chip and the total counts down. A bad one explains what to try.', 'Visible cause and effect on the price.'],
  ['Free shipping bar', 'Add items', 'The bar fills and the message changes when the goal is reached.', 'Shows progress toward a reward.'],
  ['Form fields', 'Leave a field', 'Checks on blur, never while typing. A tick appears when valid, a calm message with an icon when not.', 'Helps without scolding.'],
  ['Totals', 'Anything changes', 'Numbers count to their new value instead of jumping.', 'Draws attention to what changed.'],
];

const SOURCES = [
  ['Atomic Design Methodology', 'Brad Frost', 'https://atomicdesign.bradfrost.com/chapter-2/', 'Build interfaces as atoms, molecules, organisms, templates and pages, so the parts and the whole can both be tested.'],
  ['5 Principles of Visual Design in UX', 'Nielsen Norman Group', 'https://www.nngroup.com/articles/principles-visual-design/', 'Scale, hierarchy, balance, contrast and Gestalt decide where the eye goes first.'],
  ['The ultimate guide to proper use of animation in UX', 'UX Collective', 'https://uxdesign.cc/the-ultimate-guide-to-proper-use-of-animation-in-ux-10bd98614fa9', 'Animation should have a job, stay short, use natural easing and enter slower than it leaves.'],
  ['The UX in Motion Manifesto', 'Issara Willenskomer, UX in Motion', 'https://medium.com/ux-in-motion/creating-usability-with-motion-the-ux-in-motion-manifesto-a87a4584ddc', 'Motion works best when it supports orientation, focus, continuity and expression, in service of usability.'],
  ['The importance of motion for UX design', 'Prototypr', 'https://blog.prototypr.io/the-importance-of-motion-for-ux-design-7710edcdae3a', 'Motion explains changes, gives feedback and keeps people oriented between states.'],
  ['How to use microinteractions', 'Wyzowl', 'https://wyzowl.com/how-to-use-microinteractions/', 'A microinteraction has a trigger, rules, feedback and loops, and the best ones are small and useful.'],
];

function DurationDemo() {
  const [run, setRun] = useState(0);
  const rows = [['Fast', 150, 'Hovers, checkboxes'], ['Base', 240, 'Drawers, toasts, page fade'], ['Expand', 350, 'Accordions and cards, ease out'], ['Tick', 470, 'Circle, then tick'], ['Slow', 400, 'Grid entrance, hero']];
  return (
    <div className="s-demo">
      <div key={run} className="s-dd">
        {rows.map(([name, ms, use]) => (
          <div key={name} className="s-dd__row">
            <span><strong>{name}</strong> <span className="s-muted">{ms} ms</span></span>
            <span className="s-dd__track"><i style={{ '--ms': `${ms}ms` }} /></span>
            <span className="s-small s-muted">{use}</span>
          </div>
        ))}
      </div>
      <Button variant="soft" size="sm" onClick={() => setRun(r => r + 1)}>Replay</Button>
    </div>
  );
}

function EnterExitDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="s-demo">
      <div className="s-ee">
        <AnimatePresence>
          {open && (
            <motion.div className="s-ee__card"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE.out } }}
              exit={{ opacity: 0, y: 8, transition: { duration: DUR.fast, ease: EASE.in } }}>
              <strong>Slow in, quick out</strong>
              <span className="s-small s-muted">Enters in 240 ms easing out, leaves in 150 ms easing in.</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Button variant="soft" size="sm" onClick={() => setOpen(o => !o)}>{open ? 'Hide' : 'Show'} card</Button>
    </div>
  );
}

function TryIt() {
  const [qty, setQty] = useState(1);
  const [liked, setLiked] = useState(false);
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const err = touched ? v.email(email) : '';
  return (
    <div className="s-tryit">
      <div><p className="s-small s-muted">Stepper</p><QuantityStepper value={qty} onChange={setQty} max={5} label="demo item" /></div>
      <div>
        <p className="s-small s-muted">Heart</p>
        <button type="button" className={`s-wish s-wish--solo${liked ? ' is-on' : ''}`} aria-pressed={liked} aria-label="Toggle the demo heart" onClick={() => setLiked(l => !l)}>
          <Heart size={18} className="s-heart" aria-hidden="true" fill={liked ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="s-tryit__field">
        <FormField label="Inline validation" error={err} valid={touched && !v.email(email)} hint="Type an email, then tab away.">
          {p => <Input {...p} type="email" value={email} onChange={e => setEmail(e.target.value)} onBlur={() => setTouched(true)} />}
        </FormField>
      </div>
    </div>
  );
}

export default function Design() {
  useTitle('Design notes');
  const toast = useToast();
  const sample = () => toast('That one is a style sample, so it does nothing.', { tone: 'info' });
  const reduced = useMedia('(prefers-reduced-motion: reduce)');
  return (
    <div className="s-design">
      <header className="s-design__hero">
        <div className="s-wrap s-wrap--narrow">
          <p className="s-badge s-badge--new">Design notes</p>
          <h1 className="s-h1">How this shop is put together</h1>
          <p className="s-lead">Alon Goods is a made-up shop I built to show how I take a store from first sketch to a finished flow. These notes explain the choices, using ideas from six articles I studied for the project.</p>
          <nav aria-label="On this page" className="s-design__toc">
            <a href="#structure" onClick={jump}>Structure</a><a href="#hierarchy" onClick={jump}>Hierarchy</a><a href="#motion" onClick={jump}>Motion</a><a href="#micro" onClick={jump}>Microinteractions</a><a href="#access" onClick={jump}>Accessibility</a><a href="#photos" onClick={jump}>Photos</a><a href="#sources" onClick={jump}>Sources</a>
          </nav>
        </div>
      </header>

      <div className="s-wrap s-wrap--narrow s-design__body">
        <section id="structure" aria-labelledby="structure-h">
          <h2 className="s-h2" id="structure-h">Built in five layers</h2>
          <p>Atomic design treats an interface like chemistry. Small, plain parts combine into bigger ones, and the pages at the top prove the parts work together. Every file in this shop sits in one of these folders.</p>
          <ol className="s-levels">
            {LEVELS.map(([name, text, items]) => (
              <li key={name}>
                <h3 className="s-h3">{name}</h3>
                <p className="s-small s-muted">{text}</p>
                <ul>{items.map(i => <li key={i}><code>{i}</code></li>)}</ul>
              </li>
            ))}
          </ol>
          <p className="s-trace"><strong>Follow one button.</strong> <code>Button</code> and <code>Spinner</code> (atoms) make <code>AddToCartButton</code> (molecule), which sits in <code>ProductCard</code>, <code>BuyBox</code> and <code>StickyBuyBar</code> (organisms), on the <code>Product</code> page. Change the button radius once in <code>atoms.css</code> and every one of them follows.</p>
        </section>

        <section id="hierarchy" aria-labelledby="hier-h">
          <h2 className="s-h2" id="hier-h">Where the eye goes first</h2>
          <p>Visual design gives people an order to read in. These are the five principles I checked each screen against.</p>
          <dl className="s-principles">
            {PRINCIPLES.map(([name, idea, use]) => (
              <div key={name}><dt><strong>{name}</strong> <span className="s-muted">{idea}</span></dt><dd>{use}</dd></div>
            ))}
          </dl>
          <div className="s-demo s-demo--btns" aria-label="Button hierarchy example">
            <Button onClick={sample}>Primary: the one thing to do</Button>
            <Button variant="secondary" onClick={sample}>Secondary</Button>
            <button type="button" className="s-link" onClick={sample}>Tertiary link</button>
          </div>
        </section>

        <section id="motion" aria-labelledby="motion-h">
          <h2 className="s-h2" id="motion-h">Motion with a job</h2>
          <p>Every animation here does one of four things: shows where something came from, confirms an action, links two states, or points at what changed. If it did none of those, it was cut.</p>
          <ul className="s-bullets">
            <li><strong>Short.</strong> Three durations cover the whole shop, and nothing runs past 400 ms.</li>
            <li><strong>Eased, never linear.</strong> Things entering slow down as they arrive, things leaving speed up, things moving on screen ease both ends.</li>
            <li><strong>Enter slower than exit.</strong> People need a moment to see what appeared, and no time to watch it leave.</li>
            <li><strong>Calm where it counts.</strong> No bounce on working screens, and checkout is almost still so attention stays on the form.</li>
            <li><strong>Only the changed thing moves.</strong> When a filter changes, the cards that stay glide to their new spot and only the new ones fade in.</li>
          </ul>
          <h3 className="s-h3">Three durations</h3>
          <DurationDemo />
          <h3 className="s-h3">Enter and exit</h3>
          <EnterExitDemo />
        </section>

        <section id="micro" aria-labelledby="micro-h">
          <h2 className="s-h2" id="micro-h">Small moments</h2>
          <p>A microinteraction is one small task with four parts: a trigger, rules for what happens, feedback you can see, and what repeats or changes over time. I wrote each one of these out before building it.</p>
          <div className="s-tablewrap">
            <table className="s-table">
              <caption className="s-vh">Microinteractions in the shop</caption>
              <thead><tr><th scope="col">Moment</th><th scope="col">Trigger</th><th scope="col">Feedback</th><th scope="col">Why</th></tr></thead>
              <tbody>{MICRO.map(([a, b, c, d]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td><td>{d}</td></tr>)}</tbody>
            </table>
          </div>
          <h3 className="s-h3">Try three of them</h3>
          <TryIt />
        </section>

        <section id="access" aria-labelledby="access-h">
          <h2 className="s-h2" id="access-h">Everyone can use it</h2>
          <ul className="s-bullets">
            <li>Everything works with a keyboard. Dialogs trap focus, close on Escape and give focus back.</li>
            <li>Errors name the problem and how to fix it, with an icon and text as well as colour.</li>
            <li>Text and controls meet contrast guidelines in both light and dark themes, and tap targets are at least 44 px.</li>
            <li>Screen readers hear cart changes, filter counts and form errors announced.</li>
          </ul>
          <p className="s-notice s-notice--plain" role="status">
            {reduced
              ? 'Your device asks for reduced motion, so movement in this demo is almost entirely switched off.'
              : 'If your device asks for reduced motion, the flying photo, sliding drawers and counting numbers are cut to simple fades or removed. Try turning it on in your system settings.'}
          </p>
        </section>

        <section id="photos" aria-labelledby="photos-h">
          <h2 className="s-h2" id="photos-h">Photography</h2>
          <p>The product and room photos are free-to-use stock photography. They stand in for a shop's own photography. If one cannot load, a drawn version takes its place, so a layout never has a hole in it. Thank you to the photographers:</p>
          <ul className="s-credits">
            {CREDITS.map(c => (
              <li key={c.key}>
                {c.photo ? <a href={c.photo} target="_blank" rel="noreferrer noopener">{c.key.replace(/-/g, ' ')}</a> : <span className="s-credits__name">{c.key.replace(/-/g, ' ')}</span>}
                <span className="s-small s-muted">
                  by {c.by ? (c.byUrl ? <a href={c.byUrl} target="_blank" rel="noreferrer noopener">{c.by}</a> : c.by) : 'unknown'} on {c.site}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section id="sources" aria-labelledby="sources-h">
          <h2 className="s-h2" id="sources-h">What I read, and what I took from it</h2>
          <ul className="s-sources">
            {SOURCES.map(([title, by, href, take]) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noreferrer noopener">{title} <ArrowUpRight size={16} aria-hidden="true" /></a>
                <span className="s-small s-muted">{by}</span>
                <p className="s-small">{take}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="s-design__cta" aria-labelledby="try-h">
          <h2 className="s-h2" id="try-h">Walk through it</h2>
          <p>Add a few things, check out with the sample details, then see the order land in the store admin.</p>
          <div className="s-hero__cta">
            <Button to={to('/shop')} size="lg">Start shopping</Button>
            <Button to="/projects/admin" variant="secondary" size="lg">Open the store admin</Button>
            <Link to="/projects/email" className="s-btn s-btn--ghost s-btn--lg">See the email</Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function jump(e) {
  e.preventDefault();
  const id = e.currentTarget.getAttribute('href').slice(1);
  document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
