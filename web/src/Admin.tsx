import { useEffect, useState, type FormEvent } from 'react';
import { api } from './api';
import { money, day } from './util';

type Line = { name: string; amount: string };

export default function Admin({ role }: { role: string }) {
  const [tab, setTab] = useState<'students' | 'invoices'>('students');
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [classId, setClassId] = useState('');

  const [showInv, setShowInv] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [lines, setLines] = useState<Line[]>([{ name: 'Tuition', amount: '' }]);

  const [payingId, setPayingId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('cash');
  const [reference, setReference] = useState('');

  async function load() {
    try {
      const [s, c, i] = await Promise.all([
        api('/students'),
        api('/classes'),
        api('/invoices'),
      ]);
      setStudents(s);
      setClasses(c);
      setInvoices(i);
    } catch (e: any) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function note(text: string) {
    setError('');
    setMsg(text);
  }
  function fail(e: any) {
    setMsg('');
    setError(e.message);
  }

  const kidName = (id: string) => {
    const k = students.find((x) => x.id === id);
    return k ? k.firstName + ' ' + k.lastName : 'Student';
  };
  const className = (id: string) => classes.find((x) => x.id === id)?.name || '';

  async function addStudent(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/students', {
        method: 'POST',
        body: JSON.stringify({
          firstName,
          lastName,
          ...(classId ? { classId } : {}),
        }),
      });
      setFirstName('');
      setLastName('');
      setClassId('');
      note('Student added');
      load();
    } catch (err) {
      fail(err);
    }
  }

  async function addInvoice(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/invoices', {
        method: 'POST',
        body: JSON.stringify({
          studentId,
          dueDate,
          items: lines.map((l) => ({ name: l.name, amount: Number(l.amount) })),
        }),
      });
      setShowInv(false);
      setStudentId('');
      setDueDate('');
      setLines([{ name: 'Tuition', amount: '' }]);
      note('Invoice created');
      load();
    } catch (err) {
      fail(err);
    }
  }

  async function pay(e: FormEvent) {
    e.preventDefault();
    try {
      await api('/payments', {
        method: 'POST',
        body: JSON.stringify({
          invoiceId: payingId,
          amount: Number(amount),
          method,
          ...(reference ? { reference } : {}),
        }),
      });
      setPayingId('');
      setAmount('');
      setReference('');
      note('Payment recorded');
      load();
    } catch (err) {
      fail(err);
    }
  }

  function setLine(i: number, patch: Partial<Line>) {
    setLines(lines.map((l, n) => (n === i ? { ...l, ...patch } : l)));
  }

  return (
    <>
      <div className="tabs">
        <button className={tab === 'students' ? 'on' : ''} onClick={() => setTab('students')}>
          Students
        </button>
        <button className={tab === 'invoices' ? 'on' : ''} onClick={() => setTab('invoices')}>
          Invoices
        </button>
      </div>
      {error && <div className="error">{error}</div>}
      {msg && <div className="ok">{msg}</div>}

      {tab === 'students' && (
        <>
          {role === 'school_admin' && (
            <form className="item" onSubmit={addStudent}>
              <b>Add student</b>
              <input placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
              <input placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
              <select value={classId} onChange={(e) => setClassId(e.target.value)}>
                <option value="">No class yet</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.section || ''}
                  </option>
                ))}
              </select>
              <button>Save student</button>
            </form>
          )}
          {students.length === 0 ? (
            <p className="empty">No students yet</p>
          ) : (
            students.map((s) => (
              <div className="item" key={s.id}>
                <div className="row">
                  <b>{s.firstName} {s.lastName}</b>
                  <small>{className(s.classId)}</small>
                </div>
              </div>
            ))
          )}
        </>
      )}

      {tab === 'invoices' && (
        <>
          <button className="wide" onClick={() => setShowInv(!showInv)}>
            {showInv ? 'Close' : 'New invoice'}
          </button>

          {showInv && (
            <form className="item" onSubmit={addInvoice}>
              <select value={studentId} onChange={(e) => setStudentId(e.target.value)} required>
                <option value="">Choose student</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                ))}
              </select>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
              {lines.map((l, i) => (
                <div className="row2" key={i}>
                  <input placeholder="Fee name" value={l.name} onChange={(e) => setLine(i, { name: e.target.value })} required />
                  <input type="number" min="0" placeholder="Amount" value={l.amount} onChange={(e) => setLine(i, { amount: e.target.value })} required />
                </div>
              ))}
              <button type="button" className="ghost" onClick={() => setLines([...lines, { name: '', amount: '' }])}>
                + Add fee line
              </button>
              <button>Create invoice</button>
            </form>
          )}

          {invoices.length === 0 ? (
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

                {inv.balance > 0 && payingId !== inv.id && (
                  <button className="ghost" onClick={() => { setPayingId(inv.id); setAmount(String(inv.balance)); }}>
                    Record payment
                  </button>
                )}

                {payingId === inv.id && (
                  <form className="stack" onSubmit={pay}>
                    <input type="number" min="1" max={inv.balance} value={amount} onChange={(e) => setAmount(e.target.value)} required />
                    <select value={method} onChange={(e) => setMethod(e.target.value)}>
                      <option value="cash">Cash</option>
                      <option value="transfer">Transfer</option>
                      <option value="card">Card</option>
                      <option value="online">Online</option>
                    </select>
                    <input placeholder="Reference (optional)" value={reference} onChange={(e) => setReference(e.target.value)} />
                    <button>Save payment</button>
                    <button type="button" className="ghost" onClick={() => setPayingId('')}>Cancel</button>
                  </form>
                )}
              </div>
            ))
          )}
        </>
      )}
    </>
  );
}
