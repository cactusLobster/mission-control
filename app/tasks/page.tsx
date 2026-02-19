'use client';
import { useEffect, useState, useCallback } from 'react';

interface Task {
  id: number;
  title: string;
  description: string;
  assignee: string;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
}

const COLUMNS = [
  { key: 'backlog', label: 'Backlog', color: '#a0a0b0' },
  { key: 'todo', label: 'To Do', color: '#00d4ff' },
  { key: 'in_progress', label: 'In Progress', color: '#ffa500' },
  { key: 'done', label: 'Done', color: '#2ed573' },
];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [dragId, setDragId] = useState<number | null>(null);

  const loadTasks = useCallback(async () => {
    const res = await fetch('/api/tasks');
    const data = await res.json();
    if (Array.isArray(data)) setTasks(data);
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const updateStatus = async (id: number, status: string) => {
    await fetch('/api/tasks', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    loadTasks();
  };

  const deleteTask = async (id: number) => {
    await fetch('/api/tasks', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    loadTasks();
  };

  const handleDrop = (status: string) => {
    if (dragId !== null) {
      updateStatus(dragId, status);
      setDragId(null);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>📋 Tasks Board</h1>
        <button className="btn-primary" onClick={() => { setEditTask(null); setShowModal(true); }}>
          + New Task
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, minHeight: '70vh' }}>
        {COLUMNS.map(col => (
          <div
            key={col.key}
            onDragOver={e => e.preventDefault()}
            onDrop={() => handleDrop(col.key)}
            style={{
              background: 'var(--bg-secondary)',
              borderRadius: 12,
              padding: 12,
              border: '1px solid var(--border)',
            }}
          >
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: 12, paddingBottom: 8, borderBottom: `2px solid ${col.color}`,
            }}>
              <span style={{ fontWeight: 600, color: col.color }}>{col.label}</span>
              <span style={{
                background: 'rgba(255,255,255,0.1)', borderRadius: 12,
                padding: '2px 8px', fontSize: 12,
              }}>
                {tasks.filter(t => t.status === col.key).length}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {tasks.filter(t => t.status === col.key).map(task => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => setDragId(task.id)}
                  className="card"
                  style={{ cursor: 'grab', padding: 12 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{task.title}</span>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  </div>
                  {task.description && (
                    <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>
                      {task.description.substring(0, 80)}
                    </p>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {task.assignee && (
                      <span style={{ fontSize: 11, color: 'var(--accent)', background: 'rgba(0,212,255,0.1)', padding: '2px 6px', borderRadius: 4 }}>
                        {task.assignee}
                      </span>
                    )}
                    <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
                      <button
                        onClick={() => { setEditTask(task); setShowModal(true); }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}
                        title="Edit"
                      >✏️</button>
                      <button
                        onClick={() => deleteTask(task.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}
                        title="Delete"
                      >🗑️</button>
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 6 }}>
                    {new Date(task.updated_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <TaskModal
          task={editTask}
          onClose={() => setShowModal(false)}
          onSave={loadTasks}
        />
      )}
    </div>
  );
}

function TaskModal({ task, onClose, onSave }: { task: Task | null; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    title: task?.title || '',
    description: task?.description || '',
    assignee: task?.assignee || '',
    priority: task?.priority || 'medium',
    status: task?.status || 'backlog',
  });

  const save = async () => {
    if (!form.title.trim()) return;
    const method = task ? 'PATCH' : 'POST';
    const body = task ? { id: task.id, ...form } : form;
    await fetch('/api/tasks', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    onSave();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2 style={{ marginBottom: 16, color: 'var(--accent)' }}>
          {task ? 'Edit Task' : 'New Task'}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <textarea placeholder="Description" rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <input placeholder="Assignee" value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })} />
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {COLUMNS.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
