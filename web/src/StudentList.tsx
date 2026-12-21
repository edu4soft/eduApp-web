import { useState } from 'react';
import { api } from './api';

export default function StudentList({ students, classes, canEdit, reload }: any) {
  const [editId, setEditId] = useState('');
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [cls, setCls] = useState('');
  const [error, setError] = useState('');

  const className = (id: string) => classes.find((c: any) => c.id === id)?.name || '';

  function start(s: any) {
    setEditId(s.id);
    setFirst(s.firstName);
    setLast(s.lastName);
    setCls(s.classId || '');
    setError('');
  }

  async function save() {
    try {
      await api('/students/' + editId, {
        method: 'PATCH',
        body: JSON.stringify({ firstName: first, lastName: last, classId: cls }),
      });
      setEditId('');
      reload();
    } catch (e: any) {
      setError(e.message);
    }
  }

  async function remove(s: any) {
    if (!window.confirm('Delete ' + s.firstName + ' ' + s.lastName + '?')) return;
    try {
      await api('/students/' + s.id, { method: 'DELETE' });
      reload();
    } catch (e: any) {
      setError(e.message);
    }
  }

  if (students.length === 0) return <p className="empty">No students yet</p>;

  return (
    <>
      {error && <div className="error">{error}</div>}
      {students.map((s: any) => (
        <div className="item" key={s.id}>
          {editId === s.id ? (
            <>
              <input value={first} onChange={(e) => setFirst(e.target.value)} />
              <input value={last} onChange={(e) => setLast(e.target.value)} />
              <select value={cls} onChange={(e) => setCls(e.target.value)}>
                <option value="">No class</option>
                {classes.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name} {c.section || ''}</option>
                ))}
              </select>
              <button onClick={save}>Save</button>
              <button className="ghost" onClick={() => setEditId('')}>Cancel</button>
            </>
          ) : (
            <>
              <div className="row">
                <b>{s.firstName} {s.lastName}</b>
                <small>{className(s.classId)}</small>
              </div>
              {canEdit && (
                <div className="row2">
                  <button className="ghost" onClick={() => start(s)}>Edit</button>
                  <button className="danger" onClick={() => remove(s)}>Delete</button>
                </div>
              )}
            </>
          )}
        </div>
      ))}
    </>
  );
}
