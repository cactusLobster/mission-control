'use client';
import { useEffect, useState, useCallback } from 'react';

interface CalEvent {
  id: number;
  title: string;
  description: string;
  start_time: string;
  end_time: string | null;
  all_day: number;
  color: string;
  source: string;
}

type View = 'month' | 'week' | 'day';

export default function CalendarPage() {
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [crons, setCrons] = useState<any[]>([]);
  const [view, setView] = useState<View>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);

  const load = useCallback(async () => {
    const [evRes, crRes] = await Promise.all([
      fetch('/api/events').then(r => r.json()),
      fetch('/api/cron').then(r => r.json()),
    ]);
    if (Array.isArray(evRes)) setEvents(evRes);
    if (Array.isArray(crRes)) setCrons(crRes);
    else if (crRes.jobs) setCrons(crRes.jobs);
    else if (crRes.raw) setCrons(crRes.raw);
  }, []);

  useEffect(() => { load(); }, [load]);

  const navigate = (dir: number) => {
    const d = new Date(currentDate);
    if (view === 'month') d.setMonth(d.getMonth() + dir);
    else if (view === 'week') d.setDate(d.getDate() + dir * 7);
    else d.setDate(d.getDate() + dir);
    setCurrentDate(d);
  };

  const formatHeader = () => {
    if (view === 'month') return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    if (view === 'day') return currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const start = new Date(currentDate);
    start.setDate(start.getDate() - start.getDay());
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>📅 Calendar</h1>
        <button className="btn-primary" onClick={() => setShowModal(true)}>+ Add Event</button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-secondary" onClick={() => navigate(-1)}>←</button>
          <button className="btn-secondary" onClick={() => setCurrentDate(new Date())}>Today</button>
          <button className="btn-secondary" onClick={() => navigate(1)}>→</button>
        </div>
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>{formatHeader()}</h2>
        <div style={{ display: 'flex', gap: 4 }}>
          {(['month', 'week', 'day'] as View[]).map(v => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                padding: '6px 12px', borderRadius: 6, border: 'none', cursor: 'pointer',
                background: view === v ? 'var(--accent)' : 'var(--bg-card)',
                color: view === v ? '#000' : 'var(--text-primary)',
                fontWeight: 600, fontSize: 13,
              }}
            >{v.charAt(0).toUpperCase() + v.slice(1)}</button>
          ))}
        </div>
      </div>

      {view === 'month' && <MonthView date={currentDate} events={events} />}
      {view === 'week' && <WeekView date={currentDate} events={events} />}
      {view === 'day' && <DayView date={currentDate} events={events} />}

      {/* Cron Jobs Section - Always show */}
      <div className="card" style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ color: 'var(--accent)', fontSize: 16, fontWeight: 700 }}>⏰ Scheduled Cron Jobs</h3>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)', background: 'var(--bg-primary)', padding: '2px 8px', borderRadius: 8 }}>
            {crons.length} job{crons.length !== 1 ? 's' : ''}
          </span>
        </div>
        {crons.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: 13, fontStyle: 'italic' }}>
            No cron jobs found. Cron jobs scheduled through OpenClaw will appear here.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {crons.map((c: any, i: number) => {
              const isObj = typeof c === 'object' && c !== null;
              const label = isObj ? (c.label || c.name || c.command || c.description || JSON.stringify(c)) : String(c);
              const schedule = isObj ? (c.schedule || c.cron || c.interval || '') : '';
              const agent = isObj ? (c.agent || c.agentName || '') : '';
              const nextRun = isObj ? (c.nextRun || c.next_run || '') : '';

              return (
                <div key={i} style={{
                  padding: '10px 14px', borderRadius: 8,
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{label}</div>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      {schedule && (
                        <span style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'monospace' }}>
                          🕐 {schedule}
                        </span>
                      )}
                      {agent && (
                        <span style={{ fontSize: 11, color: 'var(--accent-secondary)' }}>
                          🤖 {agent}
                        </span>
                      )}
                      {nextRun && (
                        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                          Next: {new Date(nextRun).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: '#2ed573',
                    boxShadow: '0 0 6px rgba(46,213,115,0.4)',
                    flexShrink: 0,
                  }} />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && <EventModal onClose={() => setShowModal(false)} onSave={load} />}
    </div>
  );
}

function getEventsForDate(events: CalEvent[], date: Date) {
  const ds = date.toISOString().split('T')[0];
  return events.filter(e => e.start_time.startsWith(ds));
}

function MonthView({ date, events }: { date: Date; events: CalEvent[] }) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date().toISOString().split('T')[0];

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(<div key={`e${i}`} />);
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const dayEvents = events.filter(e => e.start_time.startsWith(ds));
    const isToday = ds === today;

    cells.push(
      <div key={d} style={{
        background: isToday ? 'rgba(0,212,255,0.1)' : 'var(--bg-card)',
        border: isToday ? '1px solid var(--accent)' : '1px solid var(--border)',
        borderRadius: 8, padding: 6, minHeight: 80,
      }}>
        <div style={{ fontSize: 12, fontWeight: isToday ? 700 : 400, color: isToday ? 'var(--accent)' : 'var(--text-secondary)', marginBottom: 4 }}>{d}</div>
        {dayEvents.slice(0, 3).map(ev => (
          <div key={ev.id} style={{
            fontSize: 10, padding: '2px 4px', borderRadius: 4, marginBottom: 2,
            background: ev.color + '30', color: ev.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{ev.title}</div>
        ))}
        {dayEvents.length > 3 && <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>+{dayEvents.length - 3} more</div>}
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 4 }}>
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-secondary)', padding: 4 }}>{d}</div>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
        {cells}
      </div>
    </div>
  );
}

function WeekView({ date, events }: { date: Date; events: CalEvent[] }) {
  const start = new Date(date);
  start.setDate(start.getDate() - start.getDay());
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
      {days.map(d => {
        const dayEvents = getEventsForDate(events, d);
        const isToday = d.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
        return (
          <div key={d.toISOString()} style={{
            background: 'var(--bg-secondary)', borderRadius: 8, padding: 12,
            border: isToday ? '1px solid var(--accent)' : '1px solid var(--border)',
            minHeight: 300,
          }}>
            <div style={{ textAlign: 'center', marginBottom: 8 }}>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{d.toLocaleDateString('en-US', { weekday: 'short' })}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: isToday ? 'var(--accent)' : 'var(--text-primary)' }}>{d.getDate()}</div>
            </div>
            {dayEvents.map(ev => (
              <div key={ev.id} className="card" style={{ padding: 8, marginBottom: 6, fontSize: 12, borderLeft: `3px solid ${ev.color}` }}>
                <div style={{ fontWeight: 600 }}>{ev.title}</div>
                {!ev.all_day && <div style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{new Date(ev.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function DayView({ date, events }: { date: Date; events: CalEvent[] }) {
  const dayEvents = getEventsForDate(events, date);
  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div style={{ background: 'var(--bg-secondary)', borderRadius: 12, padding: 16, border: '1px solid var(--border)' }}>
      {hours.map(h => {
        const hourEvents = dayEvents.filter(e => {
          const hour = new Date(e.start_time).getHours();
          return hour === h;
        });
        return (
          <div key={h} style={{ display: 'flex', borderBottom: '1px solid var(--border)', minHeight: 40, padding: '4px 0' }}>
            <div style={{ width: 60, fontSize: 12, color: 'var(--text-secondary)', paddingTop: 2 }}>
              {h === 0 ? '12 AM' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`}
            </div>
            <div style={{ flex: 1, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {hourEvents.map(ev => (
                <div key={ev.id} style={{
                  background: ev.color + '30', color: ev.color, padding: '4px 8px',
                  borderRadius: 6, fontSize: 12, fontWeight: 600, borderLeft: `3px solid ${ev.color}`,
                }}>{ev.title}</div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function EventModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
  const [form, setForm] = useState({
    title: '', description: '', start_time: '', end_time: '', all_day: false, color: '#00d4ff',
  });

  const save = async () => {
    if (!form.title || !form.start_time) return;
    await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    onSave();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h2 style={{ marginBottom: 16, color: 'var(--accent)' }}>New Event</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input placeholder="Event title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <textarea placeholder="Description" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <label style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Start Time</label>
          <input type="datetime-local" value={form.start_time} onChange={e => setForm({ ...form, start_time: e.target.value })} />
          <label style={{ fontSize: 13, color: 'var(--text-secondary)' }}>End Time (optional)</label>
          <input type="datetime-local" value={form.end_time} onChange={e => setForm({ ...form, end_time: e.target.value })} />
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={form.all_day} onChange={e => setForm({ ...form, all_day: e.target.checked })} />
            All day
          </label>
          <label style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Color</label>
          <input type="color" value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} style={{ width: 50, height: 35, padding: 2 }} />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}
