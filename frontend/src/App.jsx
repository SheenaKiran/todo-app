import { useEffect, useMemo, useState } from "react";
const API = "/api/todos";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [task, setTask] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(API).then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setTodos).catch(() => setError("Unable to connect to the backend."))
      .finally(() => setLoading(false));
  }, []);

  async function addTask(e) {
    e.preventDefault();
    if (!task.trim()) return;
    try {
      const r = await fetch(API, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({title:task}) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not add task.");
      setTodos(old => [data, ...old]); setTask(""); setError("");
    } catch (err) { setError(err.message); }
  }

  async function toggleTask(todo) {
    try {
      const r = await fetch(`${API}/${todo.id}`, { method:"PATCH", headers:{"Content-Type":"application/json"}, body:JSON.stringify({completed:!todo.completed}) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || "Could not update task.");
      setTodos(old => old.map(item => item.id === data.id ? data : item));
    } catch (err) { setError(err.message); }
  }

  async function deleteTask(id) {
    try {
      const r = await fetch(`${API}/${id}`, {method:"DELETE"});
      if (!r.ok) throw new Error("Could not delete task.");
      setTodos(old => old.filter(item => item.id !== id));
    } catch (err) { setError(err.message); }
  }

  const visible = useMemo(() => todos.filter(t =>
    filter === "active" ? !t.completed : filter === "completed" ? t.completed : true
  ), [todos, filter]);
  const remaining = todos.filter(t => !t.completed).length;

  return <main className="page">
    <section className="card">
      <header><div className="logo">✓</div><p className="eyebrow">PLAN YOUR DAY</p><h1>My Todo List</h1><p className="subtitle">A simple place to keep track of your tasks.</p></header>
      <form className="add-form" onSubmit={addTask}>
        <input value={task} onChange={e => setTask(e.target.value)} placeholder="What needs to get done?" aria-label="New task" maxLength={120}/>
        <button disabled={!task.trim()}>Add task</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="stats"><span><b>{remaining}</b> remaining</span><span><b>{todos.length-remaining}</b> completed</span></div>
      <nav className="filters" aria-label="Task filters">{["all","active","completed"].map(name =>
        <button type="button" key={name} className={filter===name?"filter selected":"filter"} onClick={()=>setFilter(name)}>{name[0].toUpperCase()+name.slice(1)}</button>
      )}</nav>
      <section className="list" aria-live="polite">
        {loading ? <p className="empty">Loading tasks...</p> : visible.length===0 ? <p className="empty">No tasks here. Add a task to get started!</p> :
          visible.map(todo => <article className={todo.completed?"todo done":"todo"} key={todo.id}>
            <button className="check" type="button" onClick={()=>toggleTask(todo)} aria-label="Toggle completion">{todo.completed?"✓":""}</button>
            <span>{todo.title}</span>
            <button className="delete" type="button" onClick={()=>deleteTask(todo.id)} aria-label={`Delete ${todo.title}`}>×</button>
          </article>)}
      </section>
      <footer>One task at a time. You've got this!</footer>
    </section>
  </main>;
}