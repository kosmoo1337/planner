const ICONS = {
  pulpit: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  users: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="9" cy="8" r="4" /><path d="M2 21c0-4 3-6 7-6s7 2 7 6" />
      <circle cx="17.5" cy="9.5" r="2.5" /><path d="M22 21c0-3-1.8-4.5-4.5-4.8" />
    </svg>
  ),
  tasks: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 12.5l3 3 5.5-7" />
    </svg>
  ),
  cal: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  ),
};

const ITEMS = [
  ["pulpit", "Pulpit"],
  ["users", "Użytkownicy"],
  ["tasks", "Zadania"],
  ["cal", "Kalendarz"],
];

export default function Sidebar({ screen, setScreen, me, onSwitchUser, isRemote }) {
  return (
    <aside className="nav">
      <div className="nav-brand">PLANNER</div>

      {ITEMS.map(([id, label]) => (
        <button key={id} className={`nav-item ${screen === id ? "on" : ""}`} onClick={() => setScreen(id)}>
          {ICONS[id]} <span>{label}</span>
        </button>
      ))}

      <div className="nav-foot">
        {!isRemote && (
          <span className="badge" title="Brak konfiguracji Supabase — dane tylko na tym komputerze">
            tryb lokalny
          </span>
        )}
        <div className="nav-who">
          <span className="avatar sm" style={{ background: me.color }}>{me.name[0]?.toUpperCase()}</span>
          {me.name}
        </div>
        <button className="ghost dark" onClick={onSwitchUser}>Zmień użytkownika</button>
      </div>
    </aside>
  );
}
