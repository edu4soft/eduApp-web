import { useEffect, useState } from 'react';
import { api } from './api';
import { money, day } from './util';

export default function Reports() {
  const [students, setStudents] = useState<any[]>([]);
  const [id, setId] = useState('');
  const [rep, setRep] = useState<any>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/students').then(setStudents).catch((e) => setError(e.message));
  }, []);

  async function generate() {
    setError('');
    setRep(null);
    setBusy(true);
    try {
      setRep(await api('/reports/student/' + id));
    } catch (e: any) {
      setError(e.message);
    }
    setBusy(false);
  }

  return (
    <>
      <div className="item noprint">
        <select value={id} onChange={(e) => setId(e.target.value)}>
          <option value="">Choose student</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
          ))}
        </select>
        <button disabled={!id || busy} onClick={generate}>
          {busy ? 'Generating...' : 'Generate report'}
        </button>
      </div>
      {error && <div className="error">{error}</div>}

      {rep && (
        <div className="item sheet">
          <h2 style={{ margin: 0, textAlign: 'center' }}>{rep.school}</h2>
          <p style={{ textAlign: 'center' }}>Student Report Card</p>
          <div className="row"><b>{rep.student.name}</b><span>{rep.student.className}</span></div>
          <small>Generated {day(rep.generatedAt)}</small>

          <table>
            <thead>
              <tr><th>Subject / Exam</th><th>Score</th><th>%</th><th>Grade</th></tr>
            </thead>
            <tbody>
              {rep.rows.map((r: any, i: number) => (
                <tr key={i}>
                  <td>{r.subject ? r.subject + ' - ' : ''}{r.exam}</td>
                  <td>{r.score}/{r.maxScore}</td>
                  <td>{r.percent}</td>
                  <td>{r.grade}</td>
                </tr>
              ))}
              {rep.rows.length === 0 && (
                <tr><td colSpan={4}>No results yet</td></tr>
              )}
            </tbody>
          </table>

          <div className="row"><span>Total</span><b>{rep.totalScore}/{rep.totalMax}</b></div>
          <div className="row"><span>Average</span><b>{rep.average}% {rep.overallGrade}</b></div>
          <div className="row">
            <span>Attendance</span>
            <span>{rep.attendance.present} present, {rep.attendance.absent} absent, {rep.attendance.late} late</span>
          </div>
          <div className="row"><span>Outstanding fees</span><b>{money(rep.feeBalance)}</b></div>

          <button className="noprint" onClick={() => window.print()}>Print / Save as PDF</button>
        </div>
      )}
    </>
  );
}
