import { useState, useMemo } from "react";
import { MONTHS, WEEKDAYS, monthGrid, iso, todayISO } from "./lib/dates";
import { PRIORITY_COLOR } from "./lib/constants";

function startOfWeek(d) {
  const x = new Date(d);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  x.setHours(0, 0, 0, 0);
  return x;
}

export default function CalendarView({ members, memberById, tasks, onNewTask, onOpenTask }) {
  const [mode, setMode] = useState("month");
  const [anchor, setAnchor] = useState(() => new Date());
  const [filter, setFilter] = useState("all");

  const visibleTasks = useMemo(
    () => (filter === "all" ? tasks : tasks.filter((t) => t.assigneeId === filter)),
    [tasks, filter]
  );

  const tasksByDate = useMemo(() => {
    const map = {};
    for (const t of visibleTasks) (map[t.date] ??= []).push(t);
    return map;
  }, [visibleTasks]);

  const cells = useMemo(() => {
    if (mode === "month") return monthGrid(anchor.getFullYear(), anchor.getMonth());
    const start = startOfWeek(anchor);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [anchor, mode]);

  function shift(delta) {
    setAnchor((a) => {
      const d = new Date(a);
      if (mode === "month") d.setMonth(d.getMonth() + delta, 1);
      else d.setDate(d.getDate() + 7 * delta);
      return d;
    });
  }

  const title = useMemo(() => {
    if (mode === "month") return `${MONTHS[anchor.getMonth()]} ${anchor.getFullYear()}`;
    const ws = startOfWeek(anchor);
    const we = new Date(ws);
    we.setDate(ws.getDate() + 6);
    return `${ws.getDate()} ${MONTHS[ws.getMonth()].toLowerCase()} – ${we.getDate()} ${MONTHS[we.getMonth()].toLowerCase()} ${we.getFullYear()}`;
  }, [anchor, mode]);

  const today = todayISO();

  return (
    <div className="view cal-view">
      <header className="cal-head">
        <button className="ghost" onClick={() => setAnchor(new Date())}>Dzisiaj</button>
        <button className="nav-arrow" onClick={() => shift(-1)}>‹</button>
        <h2 className="cal-title">{title}</h2>
        <button className="nav-arrow" onClick={() => shift(1)}>›</button>
        <span className="spacer" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Wszyscy</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
        <div className="seg">
          <button className={mode === "week" ? "on" : ""} onClick={() => setMode("week")}>Tydzień</button>
          <button className={mode === "month" ? "on" : ""} onClick={() => setMode("month")}>Miesiąc</button>
        </div>
        <button className="primary" onClick={() => onNewTask(today)}>+ Dodaj</button>
      </header>

      <div className="grid weekdays">
        {WEEKDAYS.map((w) => <div key={w}>{w}</div>)}
      </div>

      <div className={`grid days ${mode}`}>
        {cells.map((d) => {
          const key = iso(d);
          const inMonth = mode === "week" || d.getMonth() === anchor.getMonth();
          const dayTasks = tasksByDate[key] ?? [];
          return (
            <div
              key={key}
              className={`day ${inMonth ? "" : "dim"} ${key === today ? "today" : ""}`}
              onClick={() => onNewTask(key)}
            >
              <span className="num">{d.getDate()}</span>
              {dayTasks.map((t) => {
                const m = memberById[t.assigneeId];
                return (
                  <div
                    key={t.id}
                    className={`task st-${t.status}`}
                    style={{ borderLeftColor: PRIORITY_COLOR[t.priority ?? "normal"] }}
                    title={`${t.title}${m ? " — " + m.name : ""}`}
                    onClick={(e) => { e.stopPropagation(); onOpenTask(t); }}
                  >
                    <span className="chip-ini" style={{ background: m?.color ?? "#999" }}>
                      {m?.name?.[0]?.toUpperCase() ?? "?"}
                    </span>
                    <span>{t.title}</span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
