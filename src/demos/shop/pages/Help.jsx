import { useState } from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { to } from '../paths';
import { useTitle } from '../hooks';
import * as v from '../lib/validate';
import { Input, Textarea } from '../atoms/Fields';
import Button from '../atoms/Button';
import Accordion from '../molecules/Accordion';
import FormField from '../molecules/FormField';
import NotFound from './NotFound';

const TOPICS = [
  ['shipping', 'Shipping'],
  ['returns', 'Returns'],
  ['faq', 'Questions'],
  ['contact', 'Contact'],
];

function Shipping() {
  return (
    <>
      <h1 className="s-h1">Shipping</h1>
      <p className="s-lead">Orders go out Monday to Saturday from our studio in Quezon City.</p>
      <table className="s-table">
        <caption className="s-vh">Delivery options</caption>
        <thead><tr><th scope="col">Option</th><th scope="col">Arrives</th><th scope="col">Cost</th></tr></thead>
        <tbody>
          <tr><th scope="row">Standard</th><td>3 to 5 business days</td><td>₱120, free over ₱2,000</td></tr>
          <tr><th scope="row">Express, Metro Manila only</th><td>Next business day</td><td>₱250</td></tr>
          <tr><th scope="row">Studio pickup</th><td>Ready in 24 hours</td><td>Free</td></tr>
        </tbody>
      </table>
      <p>Sundays and holidays do not count as business days. We email a tracking number as soon as your parcel leaves the studio.</p>
      <p>You can check delivery dates for your postal code on any product page.</p>
    </>
  );
}

function Returns() {
  return (
    <>
      <h1 className="s-h1">Returns</h1>
      <p className="s-lead">Changed your mind? Send unused items back within 14 days of delivery.</p>
      <ol className="s-steps">
        <li><strong>Tell us.</strong> Email the order number and what you are returning.</li>
        <li><strong>Pack it.</strong> Use the original packing if you can. Include nothing else.</li>
        <li><strong>Send it.</strong> We reply with the address and, for faults, a prepaid label.</li>
        <li><strong>Get refunded.</strong> The money goes back the way you paid within 5 business days of it arriving.</li>
      </ol>
      <p>Candles that have been burned cannot be returned. If something arrives damaged, tell us within 48 hours and we will replace it.</p>
    </>
  );
}

function Faq() {
  return (
    <>
      <h1 className="s-h1">Questions</h1>
      <Accordion items={[
        { title: 'Can I change my order after placing it?', body: <p>Yes, until we start packing it, usually within one business day. Email us with your order number.</p> },
        { title: 'Which payment methods do you accept?', body: <p>Card, GCash, Maya, and cash on delivery for orders up to ₱10,000. This demo takes no real payments.</p> },
        { title: 'Do you deliver outside Metro Manila?', body: <p>Yes, anywhere in the Philippines with standard delivery. Express is only offered in Metro Manila.</p> },
        { title: 'How do I use a discount code?', body: <p>Enter it in your cart or at checkout. Try WELCOME10 for 10% off, or SAVE150 on orders of ₱1,500 or more.</p> },
        { title: 'How do I wash the linen?', body: <p>Machine wash cold on a gentle cycle and dry on low or on the line. It softens with every wash.</p> },
      ]} />
    </>
  );
}

function Contact() {
  const [f, setF] = useState({ name: '', email: '', message: '' });
  const [touched, setTouched] = useState({});
  const [sent, setSent] = useState(false);
  const errors = {
    name: v.required('name')(f.name),
    email: v.email(f.email),
    message: f.message.trim().length >= 10 ? '' : 'Tell us a little more, at least a sentence.',
  };
  const show = k => (touched[k] ? errors[k] : '');
  const set = k => e => setF(x => ({ ...x, [k]: e.target.value }));
  const blur = k => () => setTouched(t => ({ ...t, [k]: true }));
  const submit = e => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    if (Object.values(errors).every(m => !m)) setSent(true);
    else requestAnimationFrame(() => document.querySelector('.s-contact [aria-invalid="true"]')?.focus());
  };

  if (sent) {
    return (
      <>
        <h1 className="s-h1">Contact</h1>
        <p className="s-banner s-banner--good" role="status"><Check size={18} aria-hidden="true" /> Thanks, {f.name.trim().split(' ')[0]}. This is a demo, so no message was sent, but a real shop would reply within one business day.</p>
        <Button variant="secondary" onClick={() => { setSent(false); setF({ name: '', email: '', message: '' }); setTouched({}); }}>Send another</Button>
      </>
    );
  }
  return (
    <>
      <h1 className="s-h1">Contact</h1>
      <p className="s-lead">Questions about an order or a product? We answer within one business day.</p>
      <form className="s-stack s-contact" onSubmit={submit} noValidate>
        <FormField label="Name" error={show('name')}>{p => <Input {...p} autoComplete="name" value={f.name} onChange={set('name')} onBlur={blur('name')} />}</FormField>
        <FormField label="Email" error={show('email')}>{p => <Input {...p} type="email" autoComplete="email" value={f.email} onChange={set('email')} onBlur={blur('email')} />}</FormField>
        <FormField label="Message" error={show('message')}>{p => <Textarea {...p} value={f.message} onChange={set('message')} onBlur={blur('message')} />}</FormField>
        <div><Button type="submit" size="lg">Send message</Button></div>
      </form>
    </>
  );
}

const PAGES = { shipping: Shipping, returns: Returns, faq: Faq, contact: Contact };

export default function Help() {
  const { topic } = useParams();
  const Page = PAGES[topic];
  const label = TOPICS.find(t => t[0] === topic)?.[1];
  useTitle(label ? `${label} help` : 'Help');
  if (!Page) return <NotFound />;
  return (
    <div className="s-wrap s-help">
      <nav className="s-help__nav" aria-label="Help topics">
        {TOPICS.map(([id, name]) => <NavLink key={id} to={to(`/help/${id}`)}>{name}</NavLink>)}
        <Link to={to('/track')}>Track an order</Link>
      </nav>
      <article className="s-help__body"><Page /></article>
    </div>
  );
}
