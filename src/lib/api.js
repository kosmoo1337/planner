import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** true = wspólna baza Supabase, false = tryb lokalny (localStorage) */
export const isRemote = Boolean(url && key);
const sb = isRemote ? createClient(url, key) : null;

/* ---------- tryb lokalny ---------- */
const LS = {
  read(k) {
    try { return JSON.parse(localStorage.getItem(k)) ?? []; } catch { return []; }
  },
  write(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};
const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);

/* ---------- mapowanie db <-> aplikacja ---------- */
const taskFromDb = (r) => ({
  id: r.id,
  title: r.title,
  description: r.description ?? "",
  date: r.date,
  assigneeId: r.assignee_id,
  creatorId: r.creator_id,
  status: r.status,
  priority: r.priority ?? "normal",
  createdAt: r.created_at,
});
const updateFromDb = (r) => ({
  id: r.id,
  taskId: r.task_id,
  authorId: r.author_id,
  content: r.content,
  createdAt: r.created_at,
});

/* ---------- członkowie ---------- */
export async function listMembers() {
  if (!isRemote) return LS.read("planner.members");
  const { data, error } = await sb.from("members").select("*").order("created_at");
  if (error) throw error;
  return data;
}

export async function addMember(name, color) {
  if (!isRemote) {
    const m = { id: uid(), name, color };
    LS.write("planner.members", [...LS.read("planner.members"), m]);
    return m;
  }
  const { data, error } = await sb.from("members").insert({ name, color }).select().single();
  if (error) throw error;
  return data;
}

export async function removeMember(id) {
  if (!isRemote) {
    LS.write("planner.members", LS.read("planner.members").filter((m) => m.id !== id));
    return;
  }
  const { error } = await sb.from("members").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- zadania ---------- */
export async function listTasks() {
  if (!isRemote) return LS.read("planner.tasks");
  const { data, error } = await sb.from("tasks").select("*").order("date");
  if (error) throw error;
  return data.map(taskFromDb);
}

export async function createTask(t) {
  if (!isRemote) {
    const task = { ...t, id: uid(), createdAt: new Date().toISOString() };
    LS.write("planner.tasks", [...LS.read("planner.tasks"), task]);
    return task;
  }
  const { data, error } = await sb
    .from("tasks")
    .insert({
      title: t.title,
      description: t.description ?? "",
      date: t.date,
      assignee_id: t.assigneeId,
      creator_id: t.creatorId,
      status: t.status ?? "todo",
      priority: t.priority ?? "normal",
    })
    .select()
    .single();
  if (error) throw error;
  return taskFromDb(data);
}

export async function updateTask(id, patch) {
  if (!isRemote) {
    LS.write(
      "planner.tasks",
      LS.read("planner.tasks").map((t) => (t.id === id ? { ...t, ...patch } : t))
    );
    return;
  }
  const dbPatch = {};
  if ("title" in patch) dbPatch.title = patch.title;
  if ("description" in patch) dbPatch.description = patch.description;
  if ("date" in patch) dbPatch.date = patch.date;
  if ("assigneeId" in patch) dbPatch.assignee_id = patch.assigneeId;
  if ("status" in patch) dbPatch.status = patch.status;
  if ("priority" in patch) dbPatch.priority = patch.priority;
  const { error } = await sb.from("tasks").update(dbPatch).eq("id", id);
  if (error) throw error;
}

export async function deleteTask(id) {
  if (!isRemote) {
    LS.write("planner.tasks", LS.read("planner.tasks").filter((t) => t.id !== id));
    LS.write("planner.updates", LS.read("planner.updates").filter((u) => u.taskId !== id));
    return;
  }
  const { error } = await sb.from("tasks").delete().eq("id", id);
  if (error) throw error;
}

/* ---------- updaty do zadań ---------- */
export async function listUpdates() {
  if (!isRemote) return LS.read("planner.updates");
  const { data, error } = await sb.from("task_updates").select("*").order("created_at");
  if (error) throw error;
  return data.map(updateFromDb);
}

export async function addUpdate(taskId, authorId, content) {
  if (!isRemote) {
    const u = { id: uid(), taskId, authorId, content, createdAt: new Date().toISOString() };
    LS.write("planner.updates", [...LS.read("planner.updates"), u]);
    return u;
  }
  const { data, error } = await sb
    .from("task_updates")
    .insert({ task_id: taskId, author_id: authorId, content })
    .select()
    .single();
  if (error) throw error;
  return updateFromDb(data);
}

/* ---------- synchronizacja na żywo ---------- */
export function subscribe(onChange) {
  if (!isRemote) {
    const h = () => onChange();
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }
  const ch = sb
    .channel("planner-sync")
    .on("postgres_changes", { event: "*", schema: "public" }, () => onChange())
    .subscribe();
  return () => sb.removeChannel(ch);
}
