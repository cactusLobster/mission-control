'use client';
import { useEffect, useState, useCallback } from 'react';

interface ContentItem {
  id: number;
  title: string;
  description: string;
  stage: string;
  script: string;
  assignee: string;
  tags: string;
  image_url: string;
  created_at: string;
  updated_at: string;
}

const STAGES = [
  { key: 'ideas', label: '💡 Ideas', color: '#00d4ff' },
  { key: 'script', label: '📝 Script', color: '#ffa500' },
  { key: 'thumbnail', label: '🎨 Thumbnail', color: '#ff6b81' },
  { key: 'filming', label: '🎥 Filming', color: '#a55eea' },
  { key: 'published', label: '✅ Published', color: '#2ed573' },
];

export default function ContentPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<ContentItem | null>(null);
  const [showScript, setShowScript] = useState<ContentItem | null>(null);
  const [dragId, setDragId] = useState<number | null>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/content');
    const data = await res.json();
    if (Array.isArray(data)) setItems(data);
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateStage = async (id: number, stage: string) => {
    await fetch('/api/content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, stage }),
    });
    load();
  };

  const deleteItem = async (id: number) => {
    await fetch('/api/content', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    load();
  };

  const handleDrop = (stage: string) => {
    if (dragId !== null) {
      updateStage(dragId, stage);
      setDragId(null);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>🎬 Content Pipeline</h1>
        <button className="btn-primary" onClick={() => { setEditItem(null); setShowModal(true); }}>
          + New Content
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, minHeight: '70vh' }}>
        {STAGES.map(stage => (
          <div
            key={stage.key}
            onDragOver={e => e.preventDefault()}
            onDrop={() => handleDrop(stage.key)}
            style={{
              background: 'var(--bg-secondary)',
              borderRadius: 12,
              padding: 12,
              border: '1px solid var(--border)',
            }}
          >
            <div style={{
              marginBottom: 12, paddingBottom: 8,
              borderBottom: `2px solid ${stage.color}`,
              display: 'flex', justifyContent: 'space-between',
            }}>
              <span style={{ fontWeight: 600, fontSize: 13, color: stage.color }}>{stage.label}</span>
              <span style={{ fontSize: 12, opacity: 0.6 }}>{items.filter(i => i.stage === stage.key).length}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {items.filter(i => i.stage === stage.key).map(item => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDragId(item.id)}
                  className="card"
                  style={{ padding: 10, cursor: 'grab' }}
                >
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{item.title}</div>
                  {item.description && (
                    <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 6 }}>
                      {item.description.substring(0, 60)}
                    </p>
                  )}
                  {item.image_url && (
                    <div style={{ marginBottom: 6, borderRadius: 6, overflow: 'hidden' }}>
                      <img src={item.image_url} alt="" style={{ width: '100%', height: 60, objectFit: 'cover', borderRadius: 6 }} />
                    </div>
                  )}
                  {item.tags && (
                    <div style={{ marginBottom: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {item.tags.split(',').map(t => (
                        <span key={t} style={{
                          fontSize: 10, padding: '1px 6px', borderRadius: 8,
                          background: 'rgba(0,212,255,0.15)', color: 'var(--accent)',
                        }}>{t.trim()}</span>
                      ))}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                    {item.script && (
                      <button onClick={() => setShowScript(item)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12 }} title="View Script">📄</button>
                    )}
                    <button onClick={() => { setEditItem(item); setShowModal(true); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12 }}>✏️</button>
                    <button onClick={() => deleteItem(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12 }}>🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <ContentModal item={editItem} onClose={() => setShowModal(false)} onSave={load} />
      )}

      {showScript && (
        <div className="modal-overlay" onClick={() => setShowScript(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 700 }}>
            <h2 style={{ marginBottom: 12, color: 'var(--accent)' }}>📄 {showScript.title} — Script</h2>
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: 13, lineHeight: 1.6 }}>{showScript.script}</pre>
            <button className="btn-secondary" onClick={() => setShowScript(null)} style={{ marginTop: 12 }}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

function ContentModal({ item, onClose, onSave }: { item: ContentItem | null; onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    title: item?.title || '',
    description: item?.description || '',
    stage: item?.stage || 'ideas',
    script: item?.script || '',
    assignee: item?.assignee || '',
    tags: item?.tags || '',
    image_url: item?.image_url || '',
  });

  const save = async () => {
    if (!form.title.trim()) return;
    const method = item ? 'PATCH' : 'POST';
    const body = item ? { id: item.id, ...form } : form;
    await fetch('/api/content', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    onSave();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
        <h2 style={{ marginBottom: 16, color: 'var(--accent)' }}>
          {item ? 'Edit Content' : 'New Content'}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <textarea placeholder="Description" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <input placeholder="Tags (comma-separated)" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
          <input placeholder="Assignee" value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })} />
          <select value={form.stage} onChange={e => setForm({ ...form, stage: e.target.value })}>
            {STAGES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          <input placeholder="Image URL (optional)" value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} />
          <label style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Script / Notes</label>
          <textarea
            placeholder="Write your script here..."
            rows={8}
            value={form.script}
            onChange={e => setForm({ ...form, script: e.target.value })}
            style={{ fontFamily: 'monospace', fontSize: 13, lineHeight: 1.6 }}
          />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
