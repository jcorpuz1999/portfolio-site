import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button, Field, Modal } from './ui';
import { useStore } from './useStore';
import { to } from './paths';

export function Mark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0b3c3e" />
      <path d="M7 21c3-1.8 5-1.8 8 0s5 1.8 8 0M7 15.5c3-1.8 5-1.8 8 0s5 1.8 8 0M7 10c3-1.8 5-1.8 8 0s5 1.8 8 0" fill="none" stroke="#f4efe3" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function LoginPage() {
  const { act, toast } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('demo@alon.example');
  const [password, setPassword] = useState('demo-password');
  const [error, setError] = useState('');
  const [forgot, setForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const submit = e => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError('Enter a valid email address.'); return; }
    if (password.length < 4) { setError('Enter your password.'); return; }
    act('auth/set', { value: true });
    navigate(to(''));
  };

  return (
    <div className="a-login">
      <div className="a-login__card">
        <Mark size={40} />
        <h1 className="a-h1">Sign in to Alon Goods</h1>
        <p className="a-sub">This is a demo store. Any email and password will work.</p>
        <form onSubmit={submit} noValidate>
          <Field label="Email" error={error && !/^\S+@\S+\.\S+$/.test(email) ? error : ''}>
            {(id, aria) => <input id={id} {...aria} className="a-input" type="email" autoComplete="off" value={email} onChange={e => { setEmail(e.target.value); setError(''); }} />}
          </Field>
          <Field label="Password" error={error && /^\S+@\S+\.\S+$/.test(email) ? error : ''}>
            {(id, aria) => <input id={id} {...aria} className="a-input" type="password" autoComplete="off" value={password} onChange={e => { setPassword(e.target.value); setError(''); }} />}
          </Field>
          <button type="button" className="a-linkbtn" onClick={() => setForgot(true)}>Forgot your password?</button>
          <Button variant="primary" size="lg" type="submit" className="a-btn--block">Sign in</Button>
        </form>
        <Link to="/projects" className="a-login__back"><ArrowLeft size={15} aria-hidden="true" />Back to projects</Link>
      </div>

      {forgot && (
        <Modal
          title="Reset your password"
          size="sm"
          onClose={() => setForgot(false)}
          footer={
            <>
              <Button onClick={() => setForgot(false)}>Cancel</Button>
              <Button variant="primary" onClick={() => { setForgot(false); toast('Reset link sent. This is a demo, so no email was sent.'); }}>Send reset link</Button>
            </>
          }
        >
          <p className="a-body">Enter your email and we will send you a link to choose a new password.</p>
          <Field label="Email">{id => <input id={id} data-autofocus className="a-input" type="email" value={resetEmail} onChange={e => setResetEmail(e.target.value)} />}</Field>
        </Modal>
      )}
    </div>
  );
}
