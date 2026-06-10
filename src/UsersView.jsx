import { useState } from "react";

export default function UsersView({ members, tasks, onAddMember, onRemoveMember }) {
  const [name, setName] = useState("");

  function add() {
    const n = name.trim();
    if (!n) return;
    onAddMember(n);
    setName("");
  }

  return (
    <div className="view narrow">
      <header className="view-head">
        <h2>Użytkownicy <span className="count">{members.length}</span></h2>
      </header>

      <div className="user-list">
        {members.map((m) => {
          const open = tasks.filter((t) => t.assigneeId === m.id && t.status !== "done").length;
          return (
            <div className="user-row" key={m.id}>
              <span className="avatar" style={{ background: m.color }}>{m.name[0]?.toUpperCase()}</span>
              <div>
                <b>{m.name}</b>
                <p className="meta">{open} otwartych zadań</p>
              </div>
              <span className="spacer" />
              <button className="ghost" onClick={() => onRemoveMember(m.id)}>Usuń</button>
            </div>
          );
        })}
      </div>

      <div className="picker-new">
        <input
          placeholder="Imię nowej osoby…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
        />
        <button className="primary" onClick={add}>Dodaj</button>
      </div>
    </div>
  );
}
