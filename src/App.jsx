import { useState, useEffect, useMemo, useCallback } from "react";
import * as api from "./lib/api";
import { todayISO } from "./lib/dates";
import { COLORS } from "./lib/constants";
import Sidebar from "./Sidebar";
import UserPicker from "./UserPicker";
import Dashboard from "./Dashboard";
import TasksList from "./TasksList";
import UsersView from "./UsersView";
import CalendarView from "./CalendarView";
import TaskModal from "./TaskModal";
import "./App.css";

export default function App() {
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [updates, setUpdates] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [currentUserId, setCurrentUserId] = useState(() => localStorage.getItem("planner.currentUser"));
  const [screen, setScreen] = useState("pulpit");
  const [modal, setModal] = useState(null);

  const reload = useCallback(async () => {
    try {
      const [ms, ts, us] = await Promise.all([api.listMembers(), api.listTasks(), api.listUpdates()]);
      setMembers(ms);
      setTasks(ts);
      setUpdates(us);
      setError(null);
      setLoaded(true);
    } catch (e) {
      console.error(e);
      setError(e.message ?? String(e));
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    reload();
    return api.subscribe(reload);
  }, [reload]);

  const memberById = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m])), [members]);
  const me = currentUserId ? memberById[currentUserId] : null;

  function pickUser(id) {
    localStorage.setItem("planner.currentUser", id);
    setCurrentUserId(id);
  }

  function switchUser() {
    localStorage.removeItem("planner.currentUser");
    setCurrentUserId(null);
  }

  async function handleCreateMember(name) {
    const m = await api.addMember(name, COLORS[members.length % COLORS.length]);
    await reload();
    pickUser(m.id);
  }

  async function handleAddMember(name) {
    await api.addMember(name, COLORS[members.length % COLORS.length]);
    reload();
  }

  async function handleRemoveMember(id) {
    if (members.length <= 1) return;
    if (!confirm("Usunąć tę osobę z zespołu?")) return;
    await api.removeMember(id);
    if (currentUserId === id) switchUser();
    reload();
  }

  async function saveTask(form) {
    if (!form.title.trim()) return;
    if (form.id) {
      await api.updateTask(form.id, form);
    } else {
      await api.createTask({ ...form, creatorId: currentUserId });
    }
    setModal(null);
    reload();
  }

  async function handleDeleteTask(id) {
    if (!confirm("Usunąć to zadanie?")) return;
    await api.deleteTask(id);
    setModal(null);
    reload();
  }

  async function setStatus(id, status) {
    await api.updateTask(id, { status });
    reload();
  }

  async function addUpdate(taskId, content) {
    await api.addUpdate(taskId, currentUserId, content);
    reload();
  }

  if (!loaded) return <div className="loading">Ładowanie…</div>;

  if (error) {
    return (
      <div className="loading">
        <div>
          <p><b>Błąd połączenia z bazą:</b> {error}</p>
          <p>Sprawdź konfigurację Supabase (zmienne VITE_SUPABASE_URL i VITE_SUPABASE_ANON_KEY) albo odśwież stronę.</p>
        </div>
      </div>
    );
  }

  if (!me) {
    return <UserPicker members={members} onPick={pickUser} onCreate={handleCreateMember} />;
  }

  const openTask = (t) => setModal({ mode: "edit", task: t });
  const newTask = (date) => setModal({ mode: "new", date: date ?? todayISO() });

  return (
    <div className="frame">
      <Sidebar screen={screen} setScreen={setScreen} me={me} onSwitchUser={switchUser} isRemote={api.isRemote} />

      <div className="content">
        {screen === "pulpit" && (
          <Dashboard
            me={me}
            tasks={tasks}
            updates={updates}
            memberById={memberById}
            onSetStatus={setStatus}
            onAddUpdate={addUpdate}
            onOpenTask={openTask}
            onNewTask={() => newTask()}
          />
        )}
        {screen === "users" && (
          <UsersView members={members} tasks={tasks} onAddMember={handleAddMember} onRemoveMember={handleRemoveMember} />
        )}
        {screen === "tasks" && (
          <TasksList tasks={tasks} members={members} memberById={memberById} onOpenTask={openTask} onNewTask={() => newTask()} />
        )}
        {screen === "cal" && (
          <CalendarView members={members} memberById={memberById} tasks={tasks} onNewTask={newTask} onOpenTask={openTask} />
        )}
      </div>

      {modal && (
        <TaskModal
          modal={modal}
          members={members}
          memberById={memberById}
          updates={updates}
          defaultAssignee={currentUserId}
          onSave={saveTask}
          onDelete={handleDeleteTask}
          onClose={() => setModal(null)}
          onAddUpdate={addUpdate}
        />
      )}
    </div>
  );
}
