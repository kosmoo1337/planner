import { useState, useMemo } from "react";
import { STATUSES, STATUS_LABEL, PRIORITIES, PRIORITY_LABEL, PRIORITY_COLOR } from "./lib/constants";

export default function TasksList({ tasks, members, memberById, onOpenTask, onNewTask }) {
  const [q, setQ] = useState("");
  const [fAssignee, setFAssignee] = useState("all");
  const [fStatus, setFStatus] = useState("all");
  const [fPriority, setFPriority] = useState("all");

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return tasks
      .filter(
        (t) =>
          (!needle ||
            t.title.toLowerCase().includes(needle) ||
            (t.description ?? "").toLowerCase().includes(needle)) &&
          (fAssignee === "all" || t.assigneeId === fAssignee) &&
          (fStatus === "all" || t.status === fStatus) &&
          (fPriority === "all" || (t.priority ?? "normal") === fPriority)
      )
      .sort((a, b) => (a.date < b.date ? -1 : 1));
  }, [tasks, q, fAssignee, fStatus, fPriority]);

  return (
    <div className="view">
      <header className="view-head">
        <h2>
          Zadania <span className="count">{filtered.length} z {tasks.length}</span>
        </h2>
        <button className="primary" onClick={onNewTask}>+ Dodaj</button>
      </header>

      <div className="filters">
        <input placeholder="Szukaj w zadaniach…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={fAssignee} onChange={(e) => setFAssignee(e.target.value)}>
          <option value="all">Przypisani: wszyscy</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
        <select value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
          <option value="all">Status: wszystkie</option>
          {STATUSES.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <select value={fPriority} onChange={(e) => setFPriority(e.target.value)}>
          <option value="all">Priorytet: wszystkie</option>
          {PRIORITIES.map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>

      <div className="table">
        <div className="tr th">
          <div>Nazwa</div>
          <div>Termin</div>
          <div>Priorytet</div>
          <div>Status</div>
          <div>Przypisany</div>
        </div>
        {filtered.map((t) => {
          const m = memberById[t.assigneeId];
          const p = t.priority ?? "normal";
          return (
            <div className="tr" key={t.id} onClick={() => onOpenTask(t)}>
              <div className={`td-name ${t.status === "done" ? "done" : ""}`}>{t.title}</div>
              <div className="td-dim">{t.date}</div>
              <div><span className="pri" style={{ background: PRIORITY_COLOR[p] }} /> {PRIORITY_LABEL[p]}</div>
              <div><span className={`st-dot ${t.status}`} /> {STATUS_LABEL[t.status] ?? t.status}</div>
              <div className="td-link">{m?.name ?? "—"}</div>
            </div>
          );
        })}
        {filtered.length === 0 && <p className="empty pad">Brak zadań spełniających filtry.</p>}
      </div>
    </div>
  );
}
