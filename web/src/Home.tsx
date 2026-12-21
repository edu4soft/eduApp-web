import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from './firebase';
import { api } from './api';
import Parent from './Parent';

export default function Home() {
  const [me, setMe] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/me').then(setMe).catch((e) => setError(e.message));
  }, []);

  return (
    <div>
      <div className="top">
        <b>EduApp</b>
        <button className="small" onClick={() => signOut(auth)}>Sign out</button>
      </div>
      {error && <div className="error">{error}</div>}
      {!me && !error && <p>Loading...</p>}
      {me?.role === 'parent' && <Parent />}
      {me && me.role !== 'parent' && (
        <div className="card">
          <h1>Welcome</h1>
          <p>Role: <b>{me.role}</b></p>
          <p>Plan: <b>{me.plan}</b></p>
          <p>Admin and teacher screens come next.</p>
        </div>
      )}
    </div>
  );
}
