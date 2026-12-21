import { useEffect, useState, type FormEvent } from 'react';
import { api } from './api';

const today = () => new Date().toISOString().slice(0, 10);

export default function Teacher() {
  const [tab, setTab] = useState<'att' | 'res'>('att');
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [classId, setClassId] = useState('');
  const [date, setDate] = useState(today());
  const [marks, setMarks] = useState<Record<string, string>>({});

  const [examId, setExamId] = useState('');
  const [scores, setScores] = useState<Record<string, string>>({});
  const [showExam, setShowExam] = useState(false);
  const [examName, setExamName] = useState('');
  const [examDate, setExamDate] = useState(today());
  const [maxScore, setMaxScore] = useState('100');

  async function load() {
    try {
      const [s, c, e] = await Promise.all([
        api('/students'),
        api('/classes'),
        api('/examinations'),
      ]);
      setStudents(s);
      setClasses(c);
      setExams(e);
    } catch (err: any) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const inClass = students.filter((s) => !classId || s.classId === classId);

  async function saveAttendance() {
    setError('');
    setMsg('');
    const todo = inClass.filter((s) => marks[s.id]);
    if (todo.length === 0) return setError('Mark at least one student');
    try {
      for (const s of todo) {
        await api('/attendance', {
          method: 'POST',
          body: JSON.stringify({
            studentId: s.id,
            ...(s.classId ? { classId: s.classId } : {}),
            date,
            status: marks[s.id],
          }),
        });
      }
      setMarks({});
      setMsg('Saved ' + todo.length + ' attendance records');
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function saveScores() {
    setError('');
    setMsg('');
    if (!examId) return setError('Choose an exam first');
    const todo = students.filter((s) => scores[s.id] !== undefined && scores[s.id] !== '');
    if (todo.length === 0) return setError('Enter at least one score');
    try {
      for (const s of todo) {
        await api('/results', {
          method: 'POST',
          body: JSON.stringify({
            examinationId: examId,
            studentId: s.id,
            score: Number(scores[s.id]),
          }),
        });
      }
      setScores({});
      setMsg('Saved ' + todo.length + ' results');
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function addExam(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const created = await api('/examinations', {
        method: 'POST',
        body: JSON.stringify({
          name: examName,
          date: examDate,
          maxScore: Number(maxScore),
        }),
      });
      setExamName('');
      setShowExam(false);
      await load();
      setExamId(created.id);
      setMsg('Exam created');
    } catch (err: any) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="tabs">
        <button className={tab === 'att' ? 'on' : ''} onClick={() => setTab('att')}>Attendance</button>
        <button className={tab === 'res' ? 'on' : ''} onClick={() => setTab('res')}>Results</button>
      </div>
      {error && <div className="error">{error}</div>}
      {msg && <div className="ok">{msg}</div>}

      {tab === 'att' && (
        <>
          <div className="item">
            <select value={classId} onChange={(e) => setClassId(e.target.value)}>
              <option value="">All students</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{c.name} {c.section || ''}</option>
              ))}
            </select>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          {inClass.length === 0 && <p className="empty">No students here</p>}
          {inClass.map((s) => (
            <div className="item" key={s.id}>
              <b>{s.firstName} {s.lastName}</b>
              <div className="tabs">
                {['present', 'absent', 'late'].map((st) => (
                  <button
                    key={st}
                    className={marks[s.id] === st ? 'on' : ''}
                    onClick={() => setMarks({ ...marks, [s.id]: st })}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {inClass.length > 0 && <button className="wide" onClick={saveAttendance}>Save attendance</button>}
        </>
      )}

      {tab === 'res' && (
        <>
          <div className="item">
            <select value={examId} onChange={(e) => setExamId(e.target.value)}>
              <option value="">Choose exam</option>
              {exams.map((x) => (
                <option key={x.id} value={x.id}>{x.name} (max {x.maxScore})</option>
              ))}
            </select>
            <button className="ghost" onClick={() => setShowExam(!showExam)}>
              {showExam ? 'Close' : 'New exam'}
            </button>
          </div>
          {showExam && (
            <form className="item" onSubmit={addExam}>
              <input placeholder="Exam name" value={examName} onChange={(e) => setExamName(e.target.value)} required />
              <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} required />
              <input type="number" min="1" placeholder="Maximum score" value={maxScore} onChange={(e) => setMaxScore(e.target.value)} required />
              <button>Create exam</button>
            </form>
          )}
          {examId && students.map((s) => (
            <div className="item" key={s.id}>
              <div className="row2">
                <b style={{ flex: 1 }}>{s.firstName} {s.lastName}</b>
                <input
                  type="number"
                  min="0"
                  placeholder="Score"
                  value={scores[s.id] ?? ''}
                  onChange={(e) => setScores({ ...scores, [s.id]: e.target.value })}
                />
              </div>
            </div>
          ))}
          {examId && students.length > 0 && <button className="wide" onClick={saveScores}>Save results</button>}
        </>
      )}
    </>
  );
}
