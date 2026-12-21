import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from './firebase';
import { api } from './api';
import Parent from './Parent';
import Admin from './Admin';

export default function Home() {
  const [me, setMe] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/me').then(setMe).catch((e) => setError(e.message));
  }, []);

  const staff = me && (me.role === 'school_admin' || me.role === 'bursar');

  return (
    <div>
      <div className="top">
        <b>EduApp</b>
        <button className="small" onClick={() => signOut(auth)}>Sign out</button>
      </div>
      {error && <div className="error">{error}</div>}
      {!me && !error && <p>Loading...</p>}
      {me?.role === 'parent' && <Parent />}
      {staff && <Admin role={me.role} />}
      {me && me.role !== 'parent' && !staff && (
        <div className="card">
          <h1>Welcome</h1>
          <p>Role: <b>{me.role}</b></p>
          <p>The teacher screens come next.</p>
        </div>
      )}
    </div>
  );
}
