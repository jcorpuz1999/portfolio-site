import SuccessIcon from '../../../components/SuccessIcon';
import { useState } from 'react';
import * as v from '../lib/validate';
import { Input } from '../atoms/Fields';
import Button from '../atoms/Button';
import FormField from '../molecules/FormField';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const submit = e => {
    e.preventDefault();
    const err = v.email(email);
    setError(err);
    if (!err) setDone(true);
  };
  return (
    <section className="s-news" aria-labelledby="news-h">
      <div className="s-wrap s-news__in">
        <div>
          <h2 className="s-h2" id="news-h">New batches, first</h2>
          <p className="s-muted">One email when something new is poured, woven or glazed. Use WELCOME10 for 10% off your first order.</p>
        </div>
        {done ? (
          <p className="s-news__done" role="status"><span><SuccessIcon size={22} /></span> You are on the list. This is a demo, so no email will arrive.</p>
        ) : (
          <form onSubmit={submit} noValidate>
            <FormField label="Email address" error={error} valid={email.length > 4 && !v.email(email)}>
              {props => (
                <div className="s-promo__row">
                  <Input {...props} type="email" value={email} onChange={e => { setEmail(e.target.value); setError(''); }} onBlur={() => email && setError(v.email(email))} placeholder="you@example.com" autoComplete="email" />
                  <Button type="submit">Subscribe</Button>
                </div>
              )}
            </FormField>
          </form>
        )}
      </div>
    </section>
  );
}
