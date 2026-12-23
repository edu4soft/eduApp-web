import { useEffect, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from './firebase';
import { api } from './api';
import Parent from './Parent';
import Admin from './Admin';
import Teacher from './Teacher';
import Reports from './Reports';
import Setup from './Setup';
import People from './People';

export default function Home() {
  const [me, setMe] = useState<any>(null);
  const [error, setError] = useState('');
  const [view, setView] = useState<'office' | 'class'>('office');
  const [section, setSection] = useState<'main' | 'reports' | 'setup' | 'people'>('main');

  useEffect(() => {
    api('/me').then(setMe).catch((e) => setError(e.message));
  }, []);

  const staff = me && (me.role === 'school_admin' || me.role === 'bursar');
  const admin = me?.role === 'school_admin';

  return (
    <div>
      <div className="top noprint">
        <b>EduApp</b>
        <button className="small" onClick={() => signOut(auth)}>Sign out</button>
      </div>
      {error && <div className="error">{error}</div>}
      {!me && !error && <p>Loading...</p>}
      {me && (
        <div className="tabs noprint">
          <button className={section === 'main' ? 'on' : ''} onClick={() => setSection('main')}>Home</button>
          <button className={section === 'reports' ? 'on' : ''} onClick={() => setSection('reports')}>Reports</button>
          {admin && (
            <>
              <button className={section === 'setup' ? 'on' : ''} onClick={() => setSection('setup')}>Setup</button>
              <button className={section === 'people' ? 'on' : ''} onClick={() => setSection('people')}>People</button>
            </>
          )}
        </div>
      )}
      {section === 'reports' && me && <Reports role={me.role} />}
      {section === 'setup' && admin && <Setup />}
      {section === 'people' && admin && <People />}
      {section === 'main' && (
        <>
          {me?.role === 'parent' && <Parent />}
          {me?.role === 'teacher' && <Teacher />}
          {admin && (
            <div className="tabs">
              <button className={view === 'office' ? 'on' : ''} onClick={() => setView('office')}>Office</button>
              <button className={view === 'class' ? 'on' : ''} onClick={() => setView('class')}>Classroom</button>
            </div>
          )}
          {staff && (view === 'office' || me.role === 'bursar') && <Admin role={me.role} />}
          {admin && view === 'class' && <Teacher />}
        </>
      )}
    </div>
  );
}
