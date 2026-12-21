import { useState, type FormEvent } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from './firebase';
import { api } from './api';

export default function Register({ back }: { back: () => void }) {
  const [f, setF] = useState({
    schoolName: '', schoolCode: '', country: 'Nigeria', branchName: 'Main Campus',
    adminFirstName: '', adminLastName: '', adminEmail: '', adminPassword: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/schools/register', { method: 'POST', body: JSON.stringify(f) });
      await signInWithEmailAndPassword(auth, f.adminEmail, f.adminPassword);
    } catch (err: any) {
      setError(Array.isArray(err.message) ? err.message.join(', ') : err.message);
    }
    setBusy(false);
  }

  return (
    <form className="card" onSubmit={submit}>
      <h1>Register your school</h1>
      <p>Free 14-day trial</p>
      <input placeholder="School name" value={f.schoolName} onChange={set('schoolName')} required />
      <input placeholder="School code (e.g. AA001)" value={f.schoolCode} onChange={set('schoolCode')} required />
      <input placeholder="Country" value={f.country} onChange={set('country')} />
      <input placeholder="First branch name" value={f.branchName} onChange={set('branchName')} required />
      <input placeholder="Your first name" value={f.adminFirstName} onChange={set('adminFirstName')} required />
      <input placeholder="Your last name" value={f.adminLastName} onChange={set('adminLastName')} required />
      <input type="email" placeholder="Your email" value={f.adminEmail} onChange={set('adminEmail')} required />
      <input type="password" minLength={8} placeholder="Password (8+ characters)" value={f.adminPassword} onChange={set('adminPassword')} required />
      {error && <div className="error">{error}</div>}
      <button disabled={busy}>{busy ? 'Creating...' : 'Create school'}</button>
      <button type="button" className="ghost" onClick={back}>Back to sign in</button>
    </form>
  );
}
