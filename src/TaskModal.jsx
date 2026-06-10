import { useState } from "react";
import { STATUSES, PRIORITIES } from "./lib/constants";

export default function TaskModal({ modal, members, memberById, updates, onSave, onDelete, onClose, onAddUpdate, defaultAssignee }) {
  const editing = modal.mode === "edit";
  const [form, setForm] = useState(
    editing
      ? { priority: "normal", ...modal.task }
      : { title: "", description: "", date: modal.date, assigneeId: defaultAssignee, status: "todo", priority: "normal" }
  );
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const tUpdates = editing ? updates.filter((u) => u.taskId === modal.task.id) : [];

  async function sendComment() {
    const v = comment.trim();
    if (!v || busy) return;
    setBusy(true);
    try {
      await onAddUpdate(modal.task.id, v);
      setComment("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{editing ? "Edytuj zadanie" : "Nowe zadanie"}</h3>

        <label className="label">Tytuł</label>
        <input autoFocus value={form.title} onChange={set("title")} placeholder="Co trzeba zrobić?" />

        <label className="label">Opis</label>
        <textarea rows={3} value={form.description ?? ""} onChange={set("description")} />

        <div className="row">
          <div>
            <label className="label">Data</label>
            <input type="date" value={form.date} onChange={set("date")} />
          </div>
          <div>
            <label className="label">Przypisane do</label>
            <select value={form.assigneeId ?? ""} onChange={set("assigneeId")}>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="row">
          <div>
            <label className="label">Status</label>
            <select value={form.status} onChange={set("status")}>
              {STATUSES.map(([v, label]) => (
                <option key={v} value={v}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Priorytet</label>
            <select value={form.priority} onChange={set("priority")}>
              {PRIORITIES.map(([v, label]) => (
                <option key={v} value={v}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        {editing && (
          <>
            <p className="meta">Zlecone przez: {memberById[modal.task.creatorId]?.name ?? "—"}</p>

            <label className="label">Updaty</label>
            {tUpdates.length === 0 && <p className="empty">Brak updatów.</p>}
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
                placeholder="Dodaj update…"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendComment()}
              />
              <button onClick={sendComment} disabled={busy}>Wyślij</button>
            </div>
          </>
        )}

        <div className="actions">
          {editing && <button className="danger" onClick={() => onDelete(form.id)}>Usuń</button>}
          <span className="spacer" />
          <button onClick={onClose}>Anuluj</button>
          <button className="primary" onClick={() => onSave(form)}>Zapisz</button>
        </div>
      </div>
    </div>
  );
}
