import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from './firebase';
import { api } from './api';
import Parent from './Parent';
import Admin from './Admin';
import Teacher from './Teacher';

export default function Home() {
  const [me, setMe] = useState<any>(null);
  const [error, setError] = useState('');
  const [view, setView] = useState<'office' | 'class'>('office');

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
      {me?.role === 'teacher' && <Teacher />}
      {staff && me.role === 'school_admin' && (
        <div className="tabs">
          <button className={view === 'office' ? 'on' : ''} onClick={() => setView('office')}>Office</button>
          <button className={view === 'class' ? 'on' : ''} onClick={() => setView('class')}>Classroom</button>
        </div>
      )}
      {staff && (view === 'office' || me.role === 'bursar') && <Admin role={me.role} />}
      {me?.role === 'school_admin' && view === 'class' && <Teacher />}
    </div>
  );
}
