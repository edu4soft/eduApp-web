import { useEffect, useState, type FormEvent } from 'react';
import { api } from './api';

const today = () => new Date().toISOString().slice(0, 10);

export default function Teacher() {
  const [tab, setTab] = useState<'att' | 'res'>('att');
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [terms, setTerms] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [classId, setClassId] = useState('');
  const [date, setDate] = useState(today());
  const [marks, setMarks] = useState<Record<string, string>>({});

  const [examId, setExamId] = useState('');
  const [scores, setScores] = useState<Record<string, string>>({});
  const [showExam, setShowExam] = useState(false);
  const [subjectId, setSubjectId] = useState('');
  const [termId, setTermId] = useState('');
  const [type, setType] = useState('CA1');
  const [examDate, setExamDate] = useState(today());
  const [maxScore, setMaxScore] = useState('20');

  async function load() {
    try {
      const [s, c, e, sub, t] = await Promise.all([
        api('/students'), api('/classes'), api('/examinations'), api('/subjects'), api('/terms'),
      ]);
      setStudents(s); setClasses(c); setExams(e); setSubjects(sub); setTerms(t);
    } catch (err: any) {
      setError(err.message);
    }
  }
  useEffect(() => { load(); }, []);

  const subjectName = (id: string) => subjects.find((x) => x.id === id)?.name || '';
  const termName = (id: string) => terms.find((x) => x.id === id)?.name || '';
  const label = (x: any) =>
    [subjectName(x.subjectId) || x.name, x.type, termName(x.termId)].filter(Boolean).join(' · ') +
    ' (max ' + x.maxScore + ')';

  const inClass = students.filter((s) => !classId || s.classId === classId);

  async function saveAttendance() {
    setError(''); setMsg('');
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
    setError(''); setMsg('');
    if (!examId) return setError('Choose an exam first');
    const todo = students.filter((s) => scores[s.id] !== undefined && scores[s.id] !== '');
    if (todo.length === 0) return setError('Enter at least one score');
    try {
      for (const s of todo) {
        await api('/results', {
          method: 'POST',
          body: JSON.stringify({ examinationId: examId, studentId: s.id, score: Number(scores[s.id]) }),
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
          name: subjectName(subjectId) + ' ' + type,
          subjectId,
          ...(termId ? { termId } : {}),
          type,
          date: examDate,
          maxScore: Number(maxScore),
        }),
      });
      setShowExam(false);
      await load();
      setExamId(created.id);
      setMsg('Assessment created');
    } catch (err: any) {
      setError(Array.isArray(err.message) ? err.message.join(', ') : err.message);
    }
  }

  return (
    <>
      <div className="tabs">
        <button className={tab === 'att' ? 'on' : ''} onClick={() => setTab('att')}>Attendance</button>
        <button className={tab === 'res' ? 'on' : ''} onClick={() => setTab('res')}>Scores</button>
      </div>
      {error && <div className="error">{error}</div>}
      {msg && <div className="ok">{msg}</div>}

      {tab === 'att' && (
        <>
          <div className="item">
            <select value={classId} onChange={(e) => setClassId(e.target.value)}>
              <option value="">All students</option>
              {classes.map((c) => (<option key={c.id} value={c.id}>{c.name} {c.section || ''}</option>))}
            </select>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          {inClass.length === 0 && <p className="empty">No students here</p>}
          {inClass.map((s) => (
            <div className="item" key={s.id}>
              <b>{s.firstName} {s.lastName}</b>
              <div className="tabs">
                {['present', 'absent', 'late'].map((st) => (
                  <button key={st} className={marks[s.id] === st ? 'on' : ''} onClick={() => setMarks({ ...marks, [s.id]: st })}>{st}</button>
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
              <option value="">Choose assessment</option>
              {exams.map((x) => (<option key={x.id} value={x.id}>{label(x)}</option>))}
            </select>
            <button className="ghost" onClick={() => setShowExam(!showExam)}>
              {showExam ? 'Close' : 'New assessment (CA1, CA2, Exam...)'}
            </button>
          </div>
          {showExam && (
            <form className="item" onSubmit={addExam}>
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} required>
                <option value="">Choose subject</option>
                {subjects.map((x) => (<option key={x.id} value={x.id}>{x.name}</option>))}
              </select>
              <select value={termId} onChange={(e) => setTermId(e.target.value)}>
                <option value="">No term</option>
                {terms.map((x) => (<option key={x.id} value={x.id}>{x.name}</option>))}
              </select>
              <input list="types" placeholder="Type (CA1, CA2, Exam...)" value={type} onChange={(e) => setType(e.target.value)} required />
              <datalist id="types">
                <option value="CA1" /><option value="CA2" /><option value="CA3" /><option value="Project" /><option value="Exam" />
              </datalist>
              <input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} required />
              <input type="number" min="1" placeholder="Maximum score" value={maxScore} onChange={(e) => setMaxScore(e.target.value)} required />
              <button>Create assessment</button>
            </form>
          )}
          {examId && students.map((s) => (
            <div className="item" key={s.id}>
              <div className="row2">
                <b style={{ flex: 1 }}>{s.firstName} {s.lastName}</b>
                <input type="number" min="0" placeholder="Score" value={scores[s.id] ?? ''} onChange={(e) => setScores({ ...scores, [s.id]: e.target.value })} />
              </div>
            </div>
          ))}
          {examId && students.length > 0 && <button className="wide" onClick={saveScores}>Save scores</button>}
        </>
      )}
    </>
  );
}
