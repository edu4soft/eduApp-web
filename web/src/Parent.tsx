import { useEffect, useState } from 'react';
import { api } from './api';

const money = (n: number) => '₦' + Number(n || 0).toLocaleString();
const day = (t: any) => {
  if (!t) return '';
  const d = t._seconds ? new Date(t._seconds * 1000) : new Date(t);
  return d.toLocaleDateString();
};

export default function Parent() {
  const [tab, setTab] = useState<'fees' | 'results' | 'notes'>('fees');
  const [kids, setKids] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const [k, i, r, e, n] = await Promise.all([
        api('/students'),
        api('/invoices'),
        api('/results'),
        api('/examinations'),
        api('/notifications'),
      ]);
      setKids(k);
      setInvoices(i);
      setResults(r);
      setExams(e);
      setNotes(n);
    } catch (err: any) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const kidName = (id: string) => {
    const k = kids.find((x) => x.id === id);
    return k ? k.firstName + ' ' + k.lastName : 'Student';
  };
  const examName = (id: string) => exams.find((x) => x.id === id)?.name || 'Exam';

  async function markRead(id: string) {
    await api('/notifications/' + id + '/read', { method: 'PATCH' });
    setNotes(notes.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }

  const unread = notes.filter((n) => !n.isRead).length;

  return (
    <>
      <div className="tabs">
        <button className={tab === 'fees' ? 'on' : ''} onClick={() => setTab('fees')}>Fees</button>
        <button className={tab === 'results' ? 'on' : ''} onClick={() => setTab('results')}>Results</button>
        <button className={tab === 'notes' ? 'on' : ''} onClick={() => setTab('notes')}>
          Alerts{unread ? ' (' + unread + ')' : ''}
        </button>
      </div>
      {error && <div className="error">{error}</div>}

      {tab === 'fees' &&
        (invoices.length === 0 ? (
          <p className="empty">No invoices yet</p>
        ) : (
          invoices.map((inv) => (
            <div className="item" key={inv.id}>
              <div className="row">
                <b>{kidName(inv.studentId)}</b>
                <span className={'tag ' + inv.status}>{inv.status}</span>
              </div>
              <div className="row"><span>Total</span><span>{money(inv.totalAmount)}</span></div>
              <div className="row"><span>Paid</span><span>{money(inv.amountPaid)}</span></div>
              <div className="row"><span>Balance</span><b>{money(inv.balance)}</b></div>
              <small>Due {day(inv.dueDate)}</small>
            </div>
          ))
        ))}

      {tab === 'results' &&
        (results.length === 0 ? (
          <p className="empty">No results yet</p>
        ) : (
          results.map((r) => (
            <div className="item" key={r.id}>
              <div className="row">
                <b>{kidName(r.studentId)}</b>
                <b>{r.score}/{r.maxScore}</b>
              </div>
              <small>{examName(r.examinationId)}</small>
            </div>
          ))
        ))}

      {tab === 'notes' &&
        (notes.length === 0 ? (
          <p className="empty">No notifications</p>
        ) : (
          notes.map((n) => (
            <div
              className={'item' + (n.isRead ? '' : ' unread')}
              key={n.id}
              onClick={() => !n.isRead && markRead(n.id)}
            >
              <b>{n.title}</b>
              <span>{n.body}</span>
              <small>{day(n.createdAt)}{n.isRead ? '' : ' · tap to mark as read'}</small>
            </div>
          ))
        ))}
    </>
  );
}
