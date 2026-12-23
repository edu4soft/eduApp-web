import { useEffect, useState, type FormEvent } from 'react';
import { api } from './api';

const empty = { firstName: '', lastName: '', email: '', password: '', role: 'teacher', phone: '' };

export default function People() {
  const [list, setList] = useState<any[]>([]);
  const [kids, setKids] = useState<any[]>([]);
  const [f, setF] = useState(empty);
  const [sel, setSel] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  async function load() {
    try {
      const [a, s] = await Promise.all([api('/accounts'), api('/students')]);
      setList(a);
      setKids(s);
    } catch (e: any) { setError(e.message); }
  }
  useEffect(() => { load(); }, []);

  async function run(fn: () => Promise<any>, ok: string) {
    setError(''); setMsg('');
    try { await fn(); setMsg(ok); await load(); }
    catch (e: any) { setError(Array.isArray(e.message) ? e.message.join(', ') : e.message); }
  }

  function create(e: FormEvent) {
    e.preventDefault();
    run(async () => {
      await api('/accounts', {
        method: 'POST',
        body: JSON.stringify({
          ...f,
          phone: f.phone || undefined,
          ...(f.role === 'parent' ? { studentIds: sel } : {}),
        }),
      });
      setF(empty);
      setSel([]);
    }, 'Account created. Give the person their email and password.');
  }

  function reset(u: any) {
    const pw = window.prompt('New password for ' + u.name + ' (8+ characters)');
    if (!pw) return;
    run(() => api('/accounts/' + u.userId + '/password', { method: 'POST', body: JSON.stringify({ password: pw }) }), 'Password changed');
  }

  function off(u: any) {
    if (!window.confirm('Deactivate ' + u.name + '? They will not be able to sign in.')) return;
    run(() => api('/accounts/' + u.userId + '/deactivate', { method: 'POST' }), 'Account deactivated');
  }

  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      {error && <div className="error">{error}</div>}
      {msg && <div className="ok">{msg}</div>}

      <form className="item" onSubmit={create}>
        <b>Create account</b>
        <select value={f.role} onChange={set('role')}>
          <option value="teacher">Teacher</option>
          <option value="parent">Parent</option>
          <option value="bursar">Bursar</option>
        </select>
        <input placeholder="First name" value={f.firstName} onChange={set('firstName')} required />
        <input placeholder="Last name" value={f.lastName} onChange={set('lastName')} required />
        <input type="email" placeholder="Email (they sign in with this)" value={f.email} onChange={set('email')} required />
        <input type="password" minLength={8} placeholder="Password (8+ characters)" value={f.password} onChange={set('password')} required />
        <input placeholder="Phone (optional)" value={f.phone} onChange={set('phone')} />
        {f.role === 'parent' && (
          <>
            <small>Children of this parent</small>
            {kids.map((k) => (
              <label key={k.id}>
                <input
                  type="checkbox"
                  checked={sel.includes(k.id)}
                  onChange={(e) => setSel(e.target.checked ? [...sel, k.id] : sel.filter((x) => x !== k.id))}
                />{' '}
                {k.firstName} {k.lastName}
              </label>
            ))}
          </>
        )}
        <button>Create account</button>
      </form>

      {list.map((u) => (
        <div className="item" key={u.userId}>
          <div className="row">
            <b>{u.name}</b>
            <span className="tag">{u.role}{u.status !== 'active' ? ' (off)' : ''}</span>
          </div>
          <small>{u.email}</small>
          {u.role !== 'school_admin' && (
            <div className="row2">
              <button className="ghost" onClick={() => reset(u)}>New password</button>
              {u.status === 'active' && <button className="danger" onClick={() => off(u)}>Deactivate</button>}
            </div>
          )}
        </div>
      ))}
    </>
  );
}
