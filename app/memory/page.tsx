'use client';
import { useEffect, useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MemoryFile {
  name: string;
  size: number;
  modified: string;
  preview: string;
}

interface MemoryDetail {
  name: string;
  path: string;
  content: string;
  size: number;
  modified: string;
}

export default function MemoryPage() {
  const [files, setFiles] = useState<MemoryFile[]>([]);
  const [selected, setSelected] = useState<MemoryDetail | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    const params = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await fetch(`/api/memory${params}`);
    const data = await res.json();
    if (Array.isArray(data)) setFiles(data);
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const selectFile = async (name: string) => {
    const res = await fetch(`/api/memory?file=${encodeURIComponent(name)}`);
    const data = await res.json();
    if (data.content) setSelected(data);
  };

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>🧠 Memory Browser</h1>

      <div style={{ display: 'flex', gap: 16, height: 'calc(100vh - 120px)' }}>
        {/* File list */}
        <div style={{
          width: 300, background: 'var(--bg-secondary)', borderRadius: 12,
          border: '1px solid var(--border)', overflow: 'hidden', display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ padding: 12, borderBottom: '1px solid var(--border)' }}>
            <input
              placeholder="🔍 Search memory files..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ fontSize: 13 }}
            />
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
            {files.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, padding: 8 }}>No files found</p>
            ) : (
              files.map(f => (
                <div
                  key={f.name}
                  onClick={() => selectFile(f.name)}
                  style={{
                    padding: '10px 12px', borderRadius: 8, cursor: 'pointer', marginBottom: 2,
                    background: selected?.name === f.name ? 'rgba(0,212,255,0.1)' : 'transparent',
                    border: selected?.name === f.name ? '1px solid var(--accent)' : '1px solid transparent',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>
                    {f.name === 'MEMORY.md' ? '⭐ ' : '📄 '}{f.name}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                    {(f.size / 1024).toFixed(1)} KB · {new Date(f.modified).toLocaleDateString()}
                  </div>
                  {search && f.preview && (
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4, fontStyle: 'italic' }}>
                      ...{f.preview.substring(0, 100)}...
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Content viewer */}
        <div style={{
          flex: 1, background: 'var(--bg-secondary)', borderRadius: 12,
          border: '1px solid var(--border)', overflow: 'hidden', display: 'flex', flexDirection: 'column',
        }}>
          {selected ? (
            <>
              <div style={{
                padding: '12px 16px', borderBottom: '1px solid var(--border)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <h2 style={{ fontSize: 16, fontWeight: 600 }}>{selected.name}</h2>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                    Last modified: {new Date(selected.modified).toLocaleString()} · {(selected.size / 1024).toFixed(1)} KB
                  </span>
                </div>
              </div>
              <div style={{ flex: 1, overflowY: 'auto', padding: 20 }} className="markdown-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{selected.content}</ReactMarkdown>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🧠</div>
                <p>Select a memory file to view</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
