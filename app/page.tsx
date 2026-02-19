'use client';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [stats, setStats] = useState({ tasks: 0, content: 0, events: 0, memory: 0 });
  const [mission, setMission] = useState('');
  const [editingMission, setEditingMission] = useState(false);
  const [missionDraft, setMissionDraft] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/tasks').then(r => r.json()),
      fetch('/api/content').then(r => r.json()),
      fetch('/api/events').then(r => r.json()),
      fetch('/api/memory').then(r => r.json()),
      fetch('/api/mission').then(r => r.json()).catch(() => ({ mission: '' })),
    ]).then(([tasks, content, events, memory, missionData]) => {
      setStats({
        tasks: Array.isArray(tasks) ? tasks.length : 0,
        content: Array.isArray(content) ? content.length : 0,
        events: Array.isArray(events) ? events.length : 0,
        memory: Array.isArray(memory) ? memory.length : 0,
      });
      if (missionData?.mission) setMission(missionData.mission);
    });
  }, []);

  const saveMission = async () => {
    await fetch('/api/mission', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mission: missionDraft }),
    });
    setMission(missionDraft);
    setEditingMission(false);
  };

  const cards = [
    { label: 'Active Tasks', value: stats.tasks, icon: '📋', color: '#00d4ff', href: '/tasks' },
    { label: 'Content Items', value: stats.content, icon: '🎬', color: '#ffa500', href: '/content' },
    { label: 'Events', value: stats.events, icon: '📅', color: '#2ed573', href: '/calendar' },
    { label: 'Memory Files', value: stats.memory, icon: '🧠', color: '#ff6b81', href: '/memory' },
  ];

  return (
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>
        Mission Control
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
        Agent workspace overview
      </p>

      {/* Mission Statement */}
      <div className="card" style={{
        marginBottom: 24,
        borderLeft: '4px solid var(--accent-secondary)',
        background: 'linear-gradient(135deg, var(--bg-card), rgba(255,165,0,0.05))',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <h3 style={{ color: 'var(--accent-secondary)', fontSize: 15, fontWeight: 700 }}>
            🎯 Mission Statement
          </h3>
          {!editingMission && (
            <button
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => { setMissionDraft(mission); setEditingMission(true); }}
            >
              {mission ? 'Edit' : 'Set Mission'}
            </button>
          )}
        </div>

        {editingMission ? (
          <div>
            <textarea
              value={missionDraft}
              onChange={e => setMissionDraft(e.target.value)}
              placeholder="Define your mission — what are you and your agents working toward? This guides proactive task generation..."
              rows={3}
              style={{ fontSize: 14, lineHeight: 1.6, marginBottom: 8 }}
            />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn-secondary" style={{ padding: '4px 10px', fontSize: 12 }} onClick={() => setEditingMission(false)}>Cancel</button>
              <button className="btn-primary" style={{ padding: '4px 10px', fontSize: 12 }} onClick={saveMission}>Save</button>
            </div>
          </div>
        ) : (
          <p style={{
            color: mission ? 'var(--text-primary)' : 'var(--text-secondary)',
            fontSize: 14, lineHeight: 1.6,
            fontStyle: mission ? 'normal' : 'italic',
          }}>
            {mission || 'No mission set yet. Click "Set Mission" to define what you and your agents are working toward.'}
          </p>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
        {cards.map(card => (
          <a key={card.label} href={card.href} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 32 }}>{card.icon}</span>
                <span style={{ fontSize: 36, fontWeight: 700, color: card.color }}>{card.value}</span>
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{card.label}</div>
            </div>
          </a>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <QuickAdd />
        <RecentActivity />
      </div>
    </div>
  );
}

function QuickAdd() {
  const [title, setTitle] = useState('');
  const [msg, setMsg] = useState('');

  const addTask = async () => {
    if (!title.trim()) return;
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, status: 'backlog' }),
    });
    if (res.ok) {
      setTitle('');
      setMsg('✅ Task added!');
      setTimeout(() => setMsg(''), 2000);
    }
  };

  return (
    <div className="card">
      <h3 style={{ marginBottom: 12, color: 'var(--accent)' }}>⚡ Quick Add Task</h3>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Task title..."
          onKeyDown={e => e.key === 'Enter' && addTask()}
        />
        <button className="btn-primary" onClick={addTask}>Add</button>
      </div>
      {msg && <p style={{ marginTop: 8, color: 'var(--success)', fontSize: 13 }}>{msg}</p>}
    </div>
  );
}

function RecentActivity() {
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/tasks').then(r => r.json()).then(data => {
      if (Array.isArray(data)) setTasks(data.slice(0, 5));
    });
  }, []);

  return (
    <div className="card">
      <h3 style={{ marginBottom: 12, color: 'var(--accent)' }}>📋 Recent Tasks</h3>
      {tasks.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>No tasks yet</p>
      ) : (
        tasks.map(t => (
          <div key={t.id} style={{
            padding: '8px 0',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 13,
          }}>
            <span>{t.title}</span>
            <span className={`badge badge-${t.priority}`}>{t.priority}</span>
          </div>
        ))
      )}
    </div>
  );
}
