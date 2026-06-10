import { useState } from "react";

export default function UserPicker({ members, onPick, onCreate }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  async function create() {
    const n = name.trim();
    if (!n || busy) return;
    setBusy(true);
    try {
      await onCreate(n);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="picker">
      <div className="picker-card">
        <h1>Planner</h1>
        <p className="picker-sub">Kim jesteś? Wybierz siebie z listy — zapamiętamy to na tym komputerze.</p>

        <div className="picker-list">
          {members.map((m) => (
            <button key={m.id} onClick={() => onPick(m.id)}>
              <span className="dot" style={{ background: m.color }} /> {m.name}
            </button>
          ))}
          {members.length === 0 && <p className="picker-empty">Nikogo tu jeszcze nie ma — dodaj się poniżej.</p>}
        </div>

        <div className="picker-new">
          <input
            placeholder="Twoje imię…"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && create()}
          />
          <button className="primary" onClick={create} disabled={busy}>
            {busy ? "..." : "Dołącz"}
          </button>
        </div>
      </div>
    </div>
  );
}
