import { useEffect, useState, type FormEvent } from 'react';
import { api } from './api';

function resize(file: File, maxW: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, maxW / img.width);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = r.result as string;
    };
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export default function Setup() {
  const [p, setP] = useState<any>({ address: '', principalName: '', logo: '', signature: '' });
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [terms, setTerms] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [cn, setCn] = useState('');
  const [cs, setCs] = useState('');
  const [sn, setSn] = useState('');
  const [sc, setSc] = useState('');
  const [tn, setTn] = useState('');
  const [ts, setTs] = useState('');
  const [te, setTe] = useState('');

  async function loadLists() {
    const [c, s, t] = await Promise.all([api('/classes'), api('/subjects'), api('/terms')]);
    setClasses(c);
    setSubjects(s);
    setTerms(t);
  }

  useEffect(() => {
    api('/schools/me')
      .then((s) =>
        setP({
          address: s.address || '',
          principalName: s.principalName || '',
          logo: s.logo || '',
          signature: s.signature || '',
        }),
      )
      .catch((e) => setError(e.message));
    loadLists().catch((e) => setError(e.message));
  }, []);

  async function run(fn: () => Promise<any>, ok: string) {
    setError('');
    setMsg('');
    try {
      await fn();
      setMsg(ok);
      await loadLists();
    } catch (e: any) {
      setError(Array.isArray(e.message) ? e.message.join(', ') : e.message);
    }
  }

  async function pick(key: 'logo' | 'signature', file?: File) {
    if (!file) return;
    try {
      setP({ ...p, [key]: await resize(file, key === 'logo' ? 240 : 300) });
    } catch {
      setError('Could not read that image');
    }
  }

  const post = (path: string, body: any) =>
    api(path, { method: 'POST', body: JSON.stringify(body) });
  const del = (path: string, id: string, name: string) => {
    if (window.confirm('Delete ' + name + '?')) run(() => api(path + '/' + id, { method: 'DELETE' }), 'Deleted');
  };

  function saveProfile(e: FormEvent) {
    e.preventDefault();
    run(() => api('/schools/me', { method: 'PATCH', body: JSON.stringify(p) }), 'School profile saved');
  }

  return (
    <>
      {error && <div className="error">{error}</div>}
      {msg && <div className="ok">{msg}</div>}

      <form className="item" onSubmit={saveProfile}>
        <b>School profile (shown on report cards)</b>
        <input placeholder="Address" value={p.address} onChange={(e) => setP({ ...p, address: e.target.value })} />
        <input placeholder="Principal's name" value={p.principalName} onChange={(e) => setP({ ...p, principalName: e.target.value })} />
        <small>School logo</small>
        {p.logo && <img src={p.logo} alt="logo" style={{ maxHeight: 80, alignSelf: 'flex-start' }} />}
        <input type="file" accept="image/png,image/jpeg" onChange={(e) => pick('logo', e.target.files?.[0])} />
        <small>Principal's signature (photo of a signature on white paper works)</small>
        {p.signature && <img src={p.signature} alt="signature" style={{ maxHeight: 60, alignSelf: 'flex-start' }} />}
        <input type="file" accept="image/png,image/jpeg" onChange={(e) => pick('signature', e.target.files?.[0])} />
        <button>Save profile</button>
      </form>

      <div className="item">
        <b>Classes</b>
        {classes.map((c) => (
          <div className="row" key={c.id}>
            <span>{c.name} {c.section || ''}</span>
            <button className="danger small" onClick={() => del('/classes', c.id, c.name)}>Delete</button>
          </div>
        ))}
        <form className="row2" onSubmit={(e) => { e.preventDefault(); run(() => post('/classes', { name: cn, ...(cs ? { section: cs } : {}) }), 'Class added').then(() => { setCn(''); setCs(''); }); }}>
          <input placeholder="Name (JSS 1)" value={cn} onChange={(e) => setCn(e.target.value)} required />
          <input placeholder="Section" value={cs} onChange={(e) => setCs(e.target.value)} />
          <button>Add</button>
        </form>
      </div>

      <div className="item">
        <b>Subjects</b>
        {subjects.map((s) => (
          <div className="row" key={s.id}>
            <span>{s.name}</span>
            <button className="danger small" onClick={() => del('/subjects', s.id, s.name)}>Delete</button>
          </div>
        ))}
        <form className="row2" onSubmit={(e) => { e.preventDefault(); run(() => post('/subjects', { name: sn, ...(sc ? { code: sc } : {}) }), 'Subject added').then(() => { setSn(''); setSc(''); }); }}>
          <input placeholder="Name (Mathematics)" value={sn} onChange={(e) => setSn(e.target.value)} required />
          <input placeholder="Code" value={sc} onChange={(e) => setSc(e.target.value)} />
          <button>Add</button>
        </form>
      </div>

      <div className="item">
        <b>Terms</b>
        {terms.map((t) => (
          <div className="row" key={t.id}>
            <span>{t.name}</span>
            <button className="danger small" onClick={() => del('/terms', t.id, t.name)}>Delete</button>
          </div>
        ))}
        <form className="stack" onSubmit={(e) => { e.preventDefault(); run(() => post('/terms', { name: tn, startDate: ts, endDate: te }), 'Term added').then(() => { setTn(''); setTs(''); setTe(''); }); }}>
          <input placeholder="Name (First Term 2026/2027)" value={tn} onChange={(e) => setTn(e.target.value)} required />
          <small>Starts</small>
          <input type="date" value={ts} onChange={(e) => setTs(e.target.value)} required />
          <small>Ends</small>
          <input type="date" value={te} onChange={(e) => setTe(e.target.value)} required />
          <button>Add term</button>
        </form>
      </div>
    </>
  );
}
