import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from './firebase';
import { api } from './api';

export default function Home() {
  const [me, setMe] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/me').then(setMe).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="card">
      <h1>Welcome</h1>
      {error && <div className="error">{error}</div>}
      {!me && !error && <p>Loading...</p>}
      {me && (
        <>
          <p>Role: <b>{me.role}</b></p>
          <p>Plan: <b>{me.plan}</b></p>
        </>
      )}
      <button onClick={() => signOut(auth)}>Sign out</button>
    </div>
  );
}
