import { useEffect, useState } from "react";

async function api(path, options) {
  const res = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.status === 204 ? null : res.json();
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const run = async (fn) => {
    try {
      setError("");
      await fn();
    } catch (e) {
      setError(e.message);
    }
  };

  const load = () => run(async () => setTasks(await api("/tasks")));

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const add = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    run(async () => {
      const task = await api("/tasks", {
        method: "POST",
        body: JSON.stringify({ title }),
      });
      setTasks((t) => [task, ...t]);
      setTitle("");
    });
  };

  const toggle = (task) =>
    run(async () => {
      const updated = await api(`/tasks/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({ done: !task.done }),
      });
      setTasks((t) => t.map((x) => (x.id === updated.id ? updated : x)));
    });

  const remove = (task) =>
    run(async () => {
      await api(`/tasks/${task.id}`, { method: "DELETE" });
      setTasks((t) => t.filter((x) => x.id !== task.id));
    });

  const remaining = tasks.filter((t) => !t.done).length;

  return (
    <main className="card">
      <h1>Task Tracker</h1>
      <p className="sub">
        {loading
          ? "Loading…"
          : `${remaining} open · ${tasks.length - remaining} done`}
      </p>

      <form onSubmit={add} className="add">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs doing?"
          maxLength={200}
          aria-label="New task title"
        />
        <button type="submit" disabled={!title.trim()}>
          Add
        </button>
      </form>

      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      <ul>
        {tasks.map((task) => (
          <li key={task.id} className={task.done ? "done" : ""}>
            <label>
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => toggle(task)}
              />
              <span>{task.title}</span>
            </label>
            <button
              className="del"
              onClick={() => remove(task)}
              aria-label={`Delete ${task.title}`}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      {!loading && tasks.length === 0 && (
        <p className="empty">Nothing here yet. Add your first task.</p>
      )}
    </main>
  );
}
