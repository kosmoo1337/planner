import { useState } from "react";
import { todayISO, addDaysISO, fmtDay } from "./lib/dates";
import { STATUSES, PRIORITY_COLOR, PRIORITY_LABEL } from "./lib/constants";

export default function Dashboard({ me, tasks, updates, memberById, onSetStatus, onAddUpdate, onOpenTask, onNewTask }) {
  const today = todayISO();
  const weekEnd = addDaysISO(today, 7);

  const mine = tasks.filter((t) => t.assigneeId === me.id);
  const byDate = (a, b) => (a.date < b.date ? -1 : 1);
  const overdue = mine.filter((t) => t.date < today && t.status !== "done").sort(byDate);
  const todays = mine.filter((t) => t.date === today);
  const upcoming = mine.filter((t) => t.date > today && t.date <= weekEnd).sort(byDate);

  const cardProps = { updates, memberById, onSetStatus, onAddUpdate, onOpenTask };

  return (
    <div className="dash">
      <header className="dash-head">
        <div>
          <h2>Cześć, {me.name}!</h2>
          <p className="dash-date">{fmtDay(today)}</p>
        </div>
        <button className="primary" onClick={onNewTask}>+ Nowe zadanie</button>
      </header>

      {overdue.length > 0 && (
        <Section title={`Zaległe (${overdue.length})`} warn>
          {overdue.map((t) => <TaskCard key={t.id} task={t} showDate {...cardProps} />)}
        </Section>
      )}

      <Section title="Na dziś">
        {todays.length === 0 && <p className="empty">Brak zadań na dziś.</p>}
        {todays.map((t) => <TaskCard key={t.id} task={t} {...cardProps} />)}
      </Section>

      <Section title="Najbliższe 7 dni">
        {upcoming.length === 0 && <p className="empty">Nic nie czeka w kolejce.</p>}
        {upcoming.map((t) => <TaskCard key={t.id} task={t} showDate {...cardProps} />)}
      </Section>
    </div>
  );
}

function Section({ title, warn, children }) {
  return (
    <section className={`dash-section ${warn ? "warn" : ""}`}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function TaskCard({ task, updates, memberById, onSetStatus, onAddUpdate, onOpenTask, showDate }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const tUpdates = updates.filter((u) => u.taskId === task.id);
  const p = task.priority ?? "normal";

  async function submit() {
    const v = text.trim();
    if (!v || busy) return;
    setBusy(true);
    try {
      await onAddUpdate(task.id, v);
      setText("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`card st-${task.status}`}>
      <div className="card-top">
        <button className="card-title" onClick={() => onOpenTask(task)} title="Edytuj zadanie">
          <span className="pri" style={{ background: PRIORITY_COLOR[p] }} title={`Priorytet: ${PRIORITY_LABEL[p]}`} />
          {task.title}
        </button>
        {showDate && <span className="card-date">{task.date}</span>}
      </div>

      {task.description && <p className="card-desc">{task.description}</p>}

      <div className="pills">
        {STATUSES.map(([v, label]) => (
          <button
            key={v}
            className={`pill ${task.status === v ? "on " + v : ""}`}
            onClick={() => onSetStatus(task.id, v)}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="meta">Zlecone przez: {memberById[task.creatorId]?.name ?? "—"}</p>

      {tUpdates.length > 0 && (
        <ul className="updates">
          {tUpdates.map((u) => (
            <li key={u.id}>
              <b>{memberById[u.authorId]?.name ?? "?"}:</b> {u.content}
              <span className="when">{new Date(u.createdAt).toLocaleString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="update-input">
        <input
          placeholder="Dodaj update — co zrobiłeś, komentarz…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <button onClick={submit} disabled={busy}>Wyślij</button>
      </div>
    </div>
  );
}
