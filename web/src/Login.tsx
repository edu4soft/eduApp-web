import { useState, type FormEvent } from 'react';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from './firebase';
import Register from './Register';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');

  if (mode === 'register') return <Register back={() => setMode('login')} />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch {
      setError('Wrong email or password');
    }
    setBusy(false);
  }

  async function forgot() {
    setError('');
    setInfo('');
    if (!email) return setError('Type your email above first');
    try {
      await sendPasswordResetEmail(auth, email);
    } catch {
      // Same message either way, so nobody can find out which emails are registered
    }
    setInfo('If this email is registered, a reset link has been sent. Check your inbox and spam folder.');
  }

  return (
    <form className="card" onSubmit={submit}>
      <h1>EduApp</h1>
      <p>Sign in to continue</p>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <div className="error">{error}</div>}
      {info && <div className="ok">{info}</div>}
      <button disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      <button type="button" className="ghost" onClick={forgot}>Forgot password?</button>
      <button type="button" className="ghost" onClick={() => setMode('register')}>Register a new school</button>
    </form>
  );
}
