/* Smart Study Planner — single-file React app */

const { useState, useEffect, useMemo } = React;

const STORAGE_KEY = "smart-study-planner-v1";

const SUBJECT_COLORS = [
  { name: "Violet",  value: "#7c5cff" },
  { name: "Emerald", value: "#34d399" },
  { name: "Amber",   value: "#fbbf24" },
  { name: "Rose",    value: "#fb7185" },
  { name: "Sky",     value: "#38bdf8" },
  { name: "Lime",    value: "#a3e635" },
  { name: "Pink",    value: "#f472b6" },
  { name: "Orange",  value: "#fb923c" },
];

const styles = `
  :root {
    --bg: #0b0d12;
    --bg-elev: #12151c;
    --bg-elev-2: #181c25;
    --bg-elev-3: #1f2433;
    --border: #232836;
    --border-strong: #2e3447;
    --text: #e6e8ee;
    --text-dim: #9aa3b2;
    --text-muted: #6b7280;
    --accent: #7c5cff;
    --accent-hover: #8e72ff;
    --good: #34d399;
    --warn: #fbbf24;
    --orange: #fb923c;
    --bad: #f87171;
    --shadow: 0 10px 40px rgba(0,0,0,0.45);
    --radius: 14px;
    --radius-sm: 8px;
    --font: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  html, body, #root {
    min-height: 100%;
    background: var(--bg);
    color: var(--text);
    font-family: var(--font);
    font-size: 15px;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }

  body {
    background:
      radial-gradient(1200px 600px at 80% -10%, rgba(124,92,255,0.10), transparent 60%),
      radial-gradient(900px 500px at -10% 110%, rgba(52,211,153,0.06), transparent 60%),
      var(--bg);
  }

  .app {
    max-width: 880px;
    margin: 0 auto;
    padding: 24px 20px 120px;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 22px;
  }
  .header h1 {
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  .header .sub {
    font-size: 13px;
    color: var(--text-dim);
    margin-top: 2px;
  }
  .logo {
    width: 38px; height: 38px; border-radius: 10px;
    background: linear-gradient(135deg, var(--accent), #34d399);
    display: grid; place-items: center;
    font-weight: 800; color: #0b0d12;
    margin-right: 12px;
  }
  .header-left { display: flex; align-items: center; }

  .nav {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    background: var(--bg-elev);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 6px;
    margin-bottom: 22px;
    position: sticky;
    top: 8px;
    z-index: 5;
    backdrop-filter: blur(8px);
  }
  .nav button {
    background: transparent;
    border: none;
    color: var(--text-dim);
    padding: 10px 8px;
    border-radius: var(--radius-sm);
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    font-family: inherit;
    transition: all 0.15s ease;
  }
  .nav button:hover { color: var(--text); background: var(--bg-elev-2); }
  .nav button.active {
    background: var(--bg-elev-3);
    color: var(--text);
    box-shadow: inset 0 0 0 1px var(--border-strong);
  }

  .card {
    background: var(--bg-elev);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 18px;
    margin-bottom: 14px;
  }
  .card h2 {
    font-size: 16px;
    font-weight: 700;
    margin-bottom: 14px;
  }
  .card .muted { color: var(--text-dim); font-size: 13px; }

  .section-title {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    margin: 22px 4px 10px;
  }

  label.field {
    display: block;
    margin-bottom: 14px;
  }
  label.field .lbl {
    display: block;
    font-size: 12px;
    font-weight: 600;
    color: var(--text-dim);
    margin-bottom: 6px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  input[type="text"],
  input[type="date"],
  input[type="datetime-local"],
  textarea, select {
    width: 100%;
    background: var(--bg-elev-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    color: var(--text);
    padding: 11px 12px;
    font-size: 14px;
    font-family: inherit;
    transition: border-color 0.15s ease;
  }
  input:focus, textarea:focus, select:focus {
    outline: none;
    border-color: var(--accent);
  }
  textarea { resize: vertical; min-height: 70px; }

  .color-row { display: flex; flex-wrap: wrap; gap: 8px; }
  .color-swatch {
    width: 30px; height: 30px; border-radius: 50%;
    cursor: pointer;
    border: 2px solid transparent;
    transition: transform 0.1s ease;
  }
  .color-swatch:hover { transform: scale(1.1); }
  .color-swatch.selected {
    border-color: var(--text);
    box-shadow: 0 0 0 2px var(--bg);
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    background: var(--accent);
    color: #fff;
    border: none;
    border-radius: var(--radius-sm);
    padding: 11px 18px;
    font-size: 14px;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    transition: background 0.15s ease;
  }
  .btn:hover { background: var(--accent-hover); }
  .btn:disabled { opacity: 0.5; cursor: not-allowed; }
  .btn-ghost {
    background: transparent;
    color: var(--text-dim);
    border: 1px solid var(--border);
  }
  .btn-ghost:hover { background: var(--bg-elev-2); color: var(--text); }
  .btn-danger { background: transparent; color: var(--bad); border: 1px solid var(--border); }
  .btn-danger:hover { background: rgba(248,113,113,0.08); }
  .btn-block { width: 100%; }

  .slider-row {
    display: flex; align-items: center; gap: 12px;
  }
  .slider-row input[type="range"] {
    flex: 1;
    -webkit-appearance: none;
    appearance: none;
    height: 6px;
    background: var(--bg-elev-3);
    border-radius: 3px;
    outline: none;
  }
  .slider-row input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 18px; height: 18px;
    background: var(--accent);
    border-radius: 50%;
    cursor: pointer;
    border: 2px solid var(--bg-elev);
  }
  .slider-row input[type="range"]::-moz-range-thumb {
    width: 18px; height: 18px;
    background: var(--accent);
    border-radius: 50%;
    cursor: pointer;
    border: 2px solid var(--bg-elev);
  }
  .slider-val {
    min-width: 52px;
    text-align: right;
    font-variant-numeric: tabular-nums;
    font-weight: 700;
  }

  .subject-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    border-left: 4px solid var(--accent);
    padding: 14px 16px;
    background: var(--bg-elev);
    border-radius: var(--radius);
    border-top: 1px solid var(--border);
    border-right: 1px solid var(--border);
    border-bottom: 1px solid var(--border);
    margin-bottom: 10px;
    transition: transform 0.15s ease;
  }
  .subject-card.urgent {
    box-shadow: 0 0 0 1px rgba(248,113,113,0.4), 0 0 24px rgba(248,113,113,0.08);
  }
  .subject-row {
    display: flex; justify-content: space-between; align-items: flex-start; gap: 10px;
  }
  .subject-name {
    font-size: 15px;
    font-weight: 700;
  }
  .subject-meta {
    font-size: 12px;
    color: var(--text-dim);
    margin-top: 2px;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 700;
    padding: 3px 8px;
    border-radius: 999px;
    background: var(--bg-elev-3);
    color: var(--text-dim);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
  }
  .badge.urgent { background: rgba(248,113,113,0.15); color: #fca5a5; }
  .badge.soon { background: rgba(251,191,36,0.15); color: #fcd34d; }
  .badge.ok { background: rgba(52,211,153,0.12); color: #6ee7b7; }
  .badge.passed { background: rgba(107,114,128,0.2); color: var(--text-muted); }

  .progress-wrap {
    display: flex; align-items: center; gap: 10px;
  }
  .progress {
    flex: 1;
    height: 8px;
    background: var(--bg-elev-3);
    border-radius: 999px;
    overflow: hidden;
  }
  .progress-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.3s ease;
  }
  .progress-val {
    font-size: 12px;
    font-weight: 700;
    color: var(--text-dim);
    font-variant-numeric: tabular-nums;
    min-width: 38px;
    text-align: right;
  }

  .recommend-row {
    display: flex; flex-wrap: wrap; gap: 14px;
    font-size: 13px;
    padding-top: 8px;
    border-top: 1px dashed var(--border);
  }
  .recommend-row .item {
    display: flex; flex-direction: column;
  }
  .recommend-row .lbl {
    font-size: 10px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
    font-weight: 700;
  }
  .recommend-row .val {
    font-weight: 700;
    margin-top: 2px;
  }

  .empty {
    text-align: center;
    padding: 40px 20px;
    color: var(--text-dim);
  }
  .empty .ico {
    font-size: 32px;
    margin-bottom: 8px;
    opacity: 0.5;
  }

  .session-item {
    display: flex; justify-content: space-between; align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid var(--border);
  }
  .session-item:last-child { border-bottom: none; }
  .session-item .when {
    font-size: 12px; color: var(--text-dim);
  }
  .session-item .notes {
    font-size: 12px; color: var(--text-muted);
    margin-top: 4px; font-style: italic;
  }
  .session-mastery {
    font-weight: 700;
    font-size: 13px;
    padding: 4px 10px;
    border-radius: 6px;
    background: var(--bg-elev-3);
    font-variant-numeric: tabular-nums;
  }

  .trend {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    height: 50px;
    padding: 6px 0;
  }
  .trend .bar {
    flex: 1;
    min-width: 6px;
    background: var(--accent);
    border-radius: 2px 2px 0 0;
    transition: height 0.3s ease;
  }

  .delete-btn {
    background: transparent;
    border: none;
    color: var(--text-muted);
    cursor: pointer;
    font-size: 16px;
    padding: 4px 8px;
    border-radius: 6px;
    line-height: 1;
  }
  .delete-btn:hover { color: var(--bad); background: rgba(248,113,113,0.08); }

  .summary-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    margin-bottom: 18px;
  }
  .summary-tile {
    background: var(--bg-elev);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 14px;
    text-align: center;
  }
  .summary-tile .num {
    font-size: 22px;
    font-weight: 800;
    color: var(--text);
  }
  .summary-tile .lbl {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--text-muted);
    margin-top: 2px;
    font-weight: 700;
  }

  @media (max-width: 540px) {
    .app { padding: 16px 14px 100px; }
    .header h1 { font-size: 18px; }
    .nav button { font-size: 12px; padding: 9px 4px; }
    .summary-grid { grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .summary-tile { padding: 10px 8px; }
    .summary-tile .num { font-size: 18px; }
    .recommend-row { gap: 10px; }
  }
`;

/* ---------- Utilities ---------- */

const DAY_MS = 86_400_000;

function todayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysBetween(aDate, bDate) {
  const a = new Date(aDate); a.setHours(0,0,0,0);
  const b = new Date(bDate); b.setHours(0,0,0,0);
  return Math.round((b - a) / DAY_MS);
}

function fmtDate(d) {
  return new Date(d).toLocaleDateString(undefined, {
    weekday: "short", month: "short", day: "numeric",
  });
}

function fmtDateTime(d) {
  return new Date(d).toLocaleString(undefined, {
    month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function intervalDaysFor(mastery) {
  if (mastery >= 90) return 7;
  if (mastery >= 75) return 4;
  if (mastery >= 60) return 2;
  if (mastery >= 40) return 1;
  return 0.5;
}

function baseDurationFor(mastery) {
  if (mastery < 40) return 65;
  if (mastery < 60) return 50;
  if (mastery < 80) return 35;
  return 20;
}

function urgencyMultiplier(daysUntilExam) {
  if (daysUntilExam <= 3) return 1.5;
  if (daysUntilExam <= 7) return 1.2;
  return 1.0;
}

function masteryColor(m) {
  if (m >= 80) return "var(--good)";
  if (m >= 60) return "var(--warn)";
  if (m >= 40) return "var(--orange)";
  return "var(--bad)";
}

function lastSessionFor(subjectId, sessions) {
  const list = sessions
    .filter((s) => s.subjectId === subjectId)
    .sort((a, b) => new Date(b.datetime) - new Date(a.datetime));
  return list[0] || null;
}

function currentMasteryFor(subjectId, sessions) {
  const last = lastSessionFor(subjectId, sessions);
  return last ? last.mastery : 0;
}

function computeSubjectPlan(subject, sessions, today) {
  const last = lastSessionFor(subject.id, sessions);
  const mastery = last ? last.mastery : 0;
  const daysUntilExam = daysBetween(today, subject.examDate);
  const interval = intervalDaysFor(mastery);
  const daysSinceLast = last ? daysBetween(last.datetime, today) : Infinity;
  const examPassed = daysUntilExam < 0;

  const dueByInterval = !last || daysSinceLast >= interval;
  const dueByExamProximity = !examPassed && daysUntilExam <= 2;
  const dueToday = !examPassed && (dueByInterval || dueByExamProximity);

  const baseMin = baseDurationFor(mastery);
  const mult = examPassed ? 1.0 : urgencyMultiplier(daysUntilExam);
  const recommendedMinutes = Math.round(baseMin * mult);

  const nextReviewDate = last
    ? new Date(new Date(last.datetime).getTime() + interval * DAY_MS)
    : today;

  return {
    mastery,
    daysUntilExam,
    daysSinceLast,
    interval,
    dueToday,
    examPassed,
    recommendedMinutes,
    nextReviewDate,
    lastSession: last,
  };
}

/* ---------- Components ---------- */

function MasteryBar({ value }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="progress-wrap">
      <div className="progress">
        <div
          className="progress-fill"
          style={{ width: pct + "%", background: masteryColor(pct) }}
        />
      </div>
      <div className="progress-val">{Math.round(pct)}%</div>
    </div>
  );
}

function ExamBadge({ days, examPassed }) {
  if (examPassed) return <span className="badge passed">Exam passed</span>;
  if (days === 0) return <span className="badge urgent">Exam today</span>;
  if (days <= 3) return <span className="badge urgent">{days}d to exam</span>;
  if (days <= 7) return <span className="badge soon">{days}d to exam</span>;
  return <span className="badge ok">{days}d to exam</span>;
}

function SubjectCard({ subject, plan, onDelete, showRecommend = false }) {
  return (
    <div
      className={"subject-card" + (plan.daysUntilExam <= 3 && !plan.examPassed ? " urgent" : "")}
      style={{ borderLeftColor: subject.color }}
    >
      <div className="subject-row">
        <div>
          <div className="subject-name">{subject.name}</div>
          <div className="subject-meta">Exam: {fmtDate(subject.examDate)}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
          <ExamBadge days={plan.daysUntilExam} examPassed={plan.examPassed} />
          {onDelete && (
            <button className="delete-btn" onClick={onDelete} title="Delete subject">×</button>
          )}
        </div>
      </div>
      <MasteryBar value={plan.mastery} />
      {showRecommend && (
        <div className="recommend-row">
          <div className="item">
            <span className="lbl">Recommended</span>
            <span className="val">{plan.recommendedMinutes} min</span>
          </div>
          <div className="item">
            <span className="lbl">Last session</span>
            <span className="val">
              {plan.lastSession ? fmtDate(plan.lastSession.datetime) : "—"}
            </span>
          </div>
          <div className="item">
            <span className="lbl">Next due</span>
            <span className="val">{fmtDate(plan.nextReviewDate)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Views ---------- */

function DashboardView({ subjects, sessions, today, goto }) {
  const plans = subjects.map((s) => ({
    subject: s,
    plan: computeSubjectPlan(s, sessions, today),
  }));

  const due = plans
    .filter((p) => p.plan.dueToday)
    .sort((a, b) => {
      if (a.plan.daysUntilExam !== b.plan.daysUntilExam)
        return a.plan.daysUntilExam - b.plan.daysUntilExam;
      return a.plan.mastery - b.plan.mastery;
    });

  const upcoming = plans
    .filter((p) => !p.plan.dueToday && !p.plan.examPassed)
    .sort((a, b) => a.plan.nextReviewDate - b.plan.nextReviewDate);

  const totalMinutes = due.reduce((sum, p) => sum + p.plan.recommendedMinutes, 0);

  return (
    <div>
      <div className="summary-grid">
        <div className="summary-tile">
          <div className="num">{due.length}</div>
          <div className="lbl">Due today</div>
        </div>
        <div className="summary-tile">
          <div className="num">{totalMinutes}</div>
          <div className="lbl">Minutes planned</div>
        </div>
        <div className="summary-tile">
          <div className="num">{subjects.length}</div>
          <div className="lbl">Subjects</div>
        </div>
      </div>

      <div className="section-title">Today's plan</div>
      {due.length === 0 ? (
        <div className="card empty">
          <div className="ico">✦</div>
          {subjects.length === 0 ? (
            <>
              <div>No subjects yet.</div>
              <div style={{ marginTop: 10 }}>
                <button className="btn" onClick={() => goto("add")}>Add your first subject</button>
              </div>
            </>
          ) : (
            <div>All caught up — nothing due today. Great work.</div>
          )}
        </div>
      ) : (
        due.map((p, i) => (
          <SubjectCard
            key={p.subject.id}
            subject={p.subject}
            plan={p.plan}
            showRecommend
          />
        ))
      )}

      {upcoming.length > 0 && (
        <>
          <div className="section-title">Upcoming</div>
          {upcoming.map((p) => (
            <SubjectCard key={p.subject.id} subject={p.subject} plan={p.plan} showRecommend />
          ))}
        </>
      )}
    </div>
  );
}

function AddSubjectView({ subjects, sessions, today, addSubject, deleteSubject }) {
  const [name, setName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [color, setColor] = useState(SUBJECT_COLORS[0].value);
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) { setError("Please enter a subject name."); return; }
    if (!examDate) { setError("Please pick an exam date."); return; }
    addSubject({ name: name.trim(), examDate, color });
    setName(""); setExamDate(""); setColor(SUBJECT_COLORS[0].value); setError("");
  };

  return (
    <div>
      <div className="card">
        <h2>Add subject</h2>
        <form onSubmit={submit}>
          <label className="field">
            <span className="lbl">Subject name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Linear Algebra"
            />
          </label>
          <label className="field">
            <span className="lbl">Exam date</span>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
            />
          </label>
          <div className="field">
            <span className="lbl">Color label</span>
            <div className="color-row">
              {SUBJECT_COLORS.map((c) => (
                <div
                  key={c.value}
                  className={"color-swatch" + (color === c.value ? " selected" : "")}
                  style={{ background: c.value }}
                  onClick={() => setColor(c.value)}
                  title={c.name}
                />
              ))}
            </div>
          </div>
          {error && (
            <div style={{ color: "var(--bad)", fontSize: 13, marginBottom: 10 }}>{error}</div>
          )}
          <button type="submit" className="btn btn-block">Add subject</button>
        </form>
      </div>

      <div className="section-title">Your subjects</div>
      {subjects.length === 0 ? (
        <div className="card empty">
          <div className="ico">📚</div>
          <div>No subjects yet — add one above.</div>
        </div>
      ) : (
        subjects.map((s) => {
          const plan = computeSubjectPlan(s, sessions, today);
          return (
            <SubjectCard
              key={s.id}
              subject={s}
              plan={plan}
              onDelete={() => {
                if (confirm(`Delete "${s.name}" and all its sessions?`)) deleteSubject(s.id);
              }}
            />
          );
        })
      )}
    </div>
  );
}

function LogSessionView({ subjects, sessions, addSession, goto }) {
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || "");
  const [datetime, setDatetime] = useState(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const [mastery, setMastery] = useState(60);
  const [notes, setNotes] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    if (!subjectId && subjects.length > 0) setSubjectId(subjects[0].id);
  }, [subjects, subjectId]);

  if (subjects.length === 0) {
    return (
      <div className="card empty">
        <div className="ico">✎</div>
        <div>Add a subject before logging a session.</div>
        <div style={{ marginTop: 12 }}>
          <button className="btn" onClick={() => goto("add")}>Add subject</button>
        </div>
      </div>
    );
  }

  const submit = (e) => {
    e.preventDefault();
    if (!subjectId) return;
    addSession({
      subjectId,
      datetime: new Date(datetime).toISOString(),
      mastery: Number(mastery),
      notes: notes.trim(),
    });
    setNotes("");
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1600);
  };

  return (
    <div className="card">
      <h2>Log study session</h2>
      <form onSubmit={submit}>
        <label className="field">
          <span className="lbl">Subject</span>
          <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span className="lbl">When</span>
          <input
            type="datetime-local"
            value={datetime}
            onChange={(e) => setDatetime(e.target.value)}
          />
        </label>
        <div className="field">
          <span className="lbl">Self-assessed mastery</span>
          <div className="slider-row">
            <input
              type="range"
              min="0" max="100" step="1"
              value={mastery}
              onChange={(e) => setMastery(e.target.value)}
            />
            <span className="slider-val" style={{ color: masteryColor(mastery) }}>
              {mastery}%
            </span>
          </div>
        </div>
        <label className="field">
          <span className="lbl">Notes (optional)</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What did you cover? Anything to revisit?"
          />
        </label>
        <button type="submit" className="btn btn-block">
          {savedFlash ? "Saved ✓" : "Save session"}
        </button>
      </form>
    </div>
  );
}

function HistoryView({ subjects, sessions, deleteSession }) {
  const [selectedId, setSelectedId] = useState(subjects[0]?.id || "all");

  if (subjects.length === 0) {
    return (
      <div className="card empty">
        <div className="ico">📈</div>
        <div>No subjects yet. Add subjects and log sessions to see history.</div>
      </div>
    );
  }

  const filtered = sessions
    .filter((s) => selectedId === "all" || s.subjectId === selectedId)
    .sort((a, b) => new Date(b.datetime) - new Date(a.datetime));

  const subject = subjects.find((s) => s.id === selectedId);
  const trendData =
    selectedId !== "all" && subject
      ? sessions
          .filter((s) => s.subjectId === selectedId)
          .sort((a, b) => new Date(a.datetime) - new Date(b.datetime))
          .slice(-20)
      : [];

  const subjectMap = Object.fromEntries(subjects.map((s) => [s.id, s]));

  return (
    <div>
      <div className="card">
        <label className="field" style={{ marginBottom: 0 }}>
          <span className="lbl">Filter by subject</span>
          <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
            <option value="all">All subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
      </div>

      {selectedId !== "all" && trendData.length > 1 && (
        <div className="card">
          <h2>Mastery trend</h2>
          <div className="trend">
            {trendData.map((s) => (
              <div
                key={s.id}
                className="bar"
                style={{
                  height: Math.max(4, s.mastery) + "%",
                  background: masteryColor(s.mastery),
                }}
                title={`${s.mastery}% — ${fmtDateTime(s.datetime)}`}
              />
            ))}
          </div>
          <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>
            Last {trendData.length} sessions
          </div>
        </div>
      )}

      <div className="card">
        <h2>Sessions ({filtered.length})</h2>
        {filtered.length === 0 ? (
          <div className="muted">No sessions logged yet.</div>
        ) : (
          filtered.map((s) => {
            const subj = subjectMap[s.subjectId];
            return (
              <div className="session-item" key={s.id}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span
                      style={{
                        display: "inline-block",
                        width: 10, height: 10, borderRadius: "50%",
                        background: subj ? subj.color : "var(--text-muted)",
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ fontWeight: 600 }}>
                      {subj ? subj.name : "(deleted subject)"}
                    </span>
                  </div>
                  <div className="when">{fmtDateTime(s.datetime)}</div>
                  {s.notes && <div className="notes">"{s.notes}"</div>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span className="session-mastery" style={{ color: masteryColor(s.mastery) }}>
                    {s.mastery}%
                  </span>
                  <button
                    className="delete-btn"
                    onClick={() => {
                      if (confirm("Delete this session?")) deleteSession(s.id);
                    }}
                    title="Delete session"
                  >×</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

/* ---------- App ---------- */

function App() {
  const [view, setView] = useState("dashboard");
  const [subjects, setSubjects] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loaded, setLoaded] = useState(false);

  // Load on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setSubjects(Array.isArray(data.subjects) ? data.subjects : []);
        setSessions(Array.isArray(data.sessions) ? data.sessions : []);
      }
    } catch (e) {
      console.warn("Failed to load planner data", e);
    }
    setLoaded(true);
  }, []);

  // Persist on change
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ subjects, sessions })
      );
    } catch (e) {
      console.warn("Failed to save planner data", e);
    }
  }, [subjects, sessions, loaded]);

  const today = useMemo(() => todayStart(), []);

  const addSubject = ({ name, examDate, color }) => {
    setSubjects((prev) => [...prev, { id: uid(), name, examDate, color }]);
    setView("dashboard");
  };

  const deleteSubject = (id) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
    setSessions((prev) => prev.filter((s) => s.subjectId !== id));
  };

  const addSession = ({ subjectId, datetime, mastery, notes }) => {
    setSessions((prev) => [...prev, { id: uid(), subjectId, datetime, mastery, notes }]);
  };

  const deleteSession = (id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="app">
      <style>{styles}</style>
      <header className="header">
        <div className="header-left">
          <div className="logo">S</div>
          <div>
            <h1>Smart Study Planner</h1>
            <div className="sub">Spaced repetition that adapts to your exam</div>
          </div>
        </div>
      </header>

      <nav className="nav">
        <button
          className={view === "dashboard" ? "active" : ""}
          onClick={() => setView("dashboard")}
        >Dashboard</button>
        <button
          className={view === "add" ? "active" : ""}
          onClick={() => setView("add")}
        >Subjects</button>
        <button
          className={view === "log" ? "active" : ""}
          onClick={() => setView("log")}
        >Log</button>
        <button
          className={view === "history" ? "active" : ""}
          onClick={() => setView("history")}
        >History</button>
      </nav>

      {view === "dashboard" && (
        <DashboardView
          subjects={subjects}
          sessions={sessions}
          today={today}
          goto={setView}
        />
      )}
      {view === "add" && (
        <AddSubjectView
          subjects={subjects}
          sessions={sessions}
          today={today}
          addSubject={addSubject}
          deleteSubject={deleteSubject}
        />
      )}
      {view === "log" && (
        <LogSessionView
          subjects={subjects}
          sessions={sessions}
          addSession={addSession}
          goto={setView}
        />
      )}
      {view === "history" && (
        <HistoryView
          subjects={subjects}
          sessions={sessions}
          deleteSession={deleteSession}
        />
      )}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
