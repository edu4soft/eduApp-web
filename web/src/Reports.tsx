import { useEffect, useState } from 'react';
import { api } from './api';
import { money, day } from './util';

export default function Reports({ role }: { role: string }) {
  const [students, setStudents] = useState<any[]>([]);
  const [terms, setTerms] = useState<any[]>([]);
  const [id, setId] = useState('');
  const [termId, setTermId] = useState('');
  const [rep, setRep] = useState<any>(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [tc, setTc] = useState('');
  const [pc, setPc] = useState('');

  useEffect(() => {
    Promise.all([api('/students'), api('/terms')])
      .then(([s, t]) => { setStudents(s); setTerms(t); })
      .catch((e) => setError(e.message));
  }, []);

  async function generate() {
    setError(''); setMsg(''); setRep(null); setBusy(true);
    try {
      const r = await api('/reports/student/' + id + (termId ? '?termId=' + termId : ''));
      setRep(r);
      setTc(r.comments.teacherComment);
      setPc(r.comments.principalComment);
    } catch (e: any) {
      setError(e.message);
    }
    setBusy(false);
  }

  async function saveComments() {
    setError(''); setMsg('');
    try {
      await api('/reports/comments', {
        method: 'PUT',
        body: JSON.stringify({
          studentId: id,
          termId: termId || undefined,
          teacherComment: tc,
          ...(role === 'school_admin' ? { principalComment: pc } : {}),
        }),
      });
      setRep({ ...rep, comments: { teacherComment: tc, principalComment: role === 'school_admin' ? pc : rep.comments.principalComment } });
      setMsg('Comments saved');
    } catch (e: any) {
      setError(Array.isArray(e.message) ? e.message.join(', ') : e.message);
    }
  }

  const canComment = role === 'school_admin' || role === 'teacher';

  return (
    <>
      <div className="item noprint">
        <select value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Choose student</option>
          {students.map((s) => (<option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>))}
        </select>
        <select value={termId} onChange={(e) => setTermId(e.target.value)}>
          <option value="">All terms</option>
          {terms.map((t) => (<option key={t.id} value={t.id}>{t.name}</option>))}
        </select>
        <button disabled={!id || busy} onClick={generate}>{busy ? 'Generating...' : 'Generate report'}</button>
      </div>
      {error && <div className="error noprint">{error}</div>}
      {msg && <div className="ok noprint">{msg}</div>}

      {rep && canComment && (
        <div className="item noprint">
          <b>Comments</b>
          <textarea rows={3} placeholder="Class teacher's comment" value={tc} onChange={(e) => setTc(e.target.value)} />
          {role === 'school_admin' && (
            <textarea rows={3} placeholder="Principal's comment" value={pc} onChange={(e) => setPc(e.target.value)} />
          )}
          <button onClick={saveComments}>Save comments</button>
        </div>
      )}

      {rep && (
        <div className="item sheet">
          <div className="head">
            {rep.school.logo && <img className="logo" src={rep.school.logo} alt="" />}
            <div>
              <h2 style={{ margin: 0 }}>{rep.school.name}</h2>
              {rep.school.address && <small>{rep.school.address}</small>}
              <div><b>STUDENT REPORT CARD</b>{rep.term ? ' · ' + rep.term : ''}</div>
            </div>
          </div>

          <div className="row"><span>Name: <b>{rep.student.name}</b></span><span>Class: <b>{rep.student.className}</b></span></div>

          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  {rep.columns.map((c: any) => (<th key={c.name}>{c.name} ({c.max})</th>))}
                  <th>Total</th><th>%</th><th>Grade</th><th>Remark</th>
                </tr>
              </thead>
              <tbody>
                {rep.rows.map((r: any, i: number) => (
                  <tr key={i}>
                    <td>{r.subject}</td>
                    {r.cells.map((v: any, n: number) => (<td key={n}>{v === null ? '-' : v}</td>))}
                    <td>{r.total}/{r.max}</td><td>{r.percent}</td><td>{r.grade}</td><td>{r.remark}</td>
                  </tr>
                ))}
                {rep.rows.length === 0 && (<tr><td colSpan={rep.columns.length + 5}>No results yet</td></tr>)}
              </tbody>
            </table>
          </div>

          <div className="row"><span>Total</span><b>{rep.totalScore}/{rep.totalMax}</b></div>
          <div className="row"><span>Average</span><b>{rep.average}% {rep.overallGrade} {rep.overallRemark && '(' + rep.overallRemark + ')'}</b></div>
          <div className="row"><span>Attendance</span><span>{rep.attendance.present} present, {rep.attendance.absent} absent, {rep.attendance.late} late</span></div>
          <div className="row"><span>Outstanding fees</span><b>{money(rep.feeBalance)}</b></div>

          <div><b>Class teacher's comment:</b> {rep.comments.teacherComment || '________________________________'}</div>
          <div><b>Principal's comment:</b> {rep.comments.principalComment || '________________________________'}</div>

          <div className="sign">
            <div><div style={{ minHeight: 50 }} /><div className="line" />Class teacher's signature</div>
            <div>
              {rep.school.signature ? <img src={rep.school.signature} alt="" /> : <div style={{ minHeight: 50 }} />}
              <div className="line" />
              Principal{rep.school.principalName ? ': ' + rep.school.principalName : ''}
            </div>
          </div>
          <small>Generated {day(rep.generatedAt)}</small>

          <button className="noprint" onClick={() => window.print()}>Print / Save as PDF</button>
        </div>
      )}
    </>
  );
}
