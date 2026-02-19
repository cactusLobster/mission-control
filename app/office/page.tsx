'use client';
import { useEffect, useState, useRef } from 'react';

interface AgentStatus {
  name: string;
  role: string;
  icon: string;
  color: string;
  status: 'working' | 'idle' | 'away';
  currentTask: string;
  model: string;
}

const AGENT_META: Record<string, { icon: string; color: string; role: string }> = {
  'Jarvis': { icon: '⚡', color: '#ffa500', role: 'Lead Agent' },
  'Tick': { icon: '⏱️', color: '#00d4ff', role: 'Trading Agent' },
  'Kelvin': { icon: '🌡️', color: '#ff6b81', role: 'Engineer' },
  'Eir': { icon: '🩺', color: '#2ed573', role: 'Health & Wellness' },
  'Ermey': { icon: '🎖️', color: '#ff4757', role: 'Drill Instructor' },
  'Nova': { icon: '🌟', color: '#a55eea', role: 'Creative Agent' },
  'Vince': { icon: '💪', color: '#1e90ff', role: 'Sales & Outreach' },
  'Till': { icon: '🔨', color: '#ff6348', role: 'Operations' },
};

const DESK_COLORS = ['#00d4ff', '#ffa500', '#2ed573', '#ff6b81', '#a55eea', '#1e90ff', '#ff6348', '#e84393'];
const fallbackIcons = ['🤖', '🧠', '⚡', '🔥', '🎯', '💎', '🚀', '🦊'];

export default function OfficePage() {
  const [agents, setAgents] = useState<AgentStatus[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    fetch('/api/team').then(r => r.json()).then(data => {
      if (Array.isArray(data) && data.length > 0) {
        const agentStatuses: AgentStatus[] = data.map((a: any, i: number) => {
          const meta = AGENT_META[a.name];
          // Simulate status - lead agent always working, others randomly
          const isLead = a.name === 'Jarvis';
          const statuses: ('working' | 'idle')[] = ['working', 'idle'];
          const status = isLead ? 'working' : statuses[Math.floor(Math.random() * 2)];
          
          const tasks: Record<string, string> = {
            'Jarvis': 'Coordinating tasks & monitoring systems',
            'Tick': 'Analyzing market patterns',
            'Kelvin': 'Building new features',
            'Eir': 'Reviewing health metrics',
            'Ermey': 'Checking accountability logs',
            'Nova': 'Generating creative content',
            'Vince': 'Drafting outreach messages',
            'Till': 'Running system maintenance',
          };

          return {
            name: a.name,
            role: meta?.role || 'Agent',
            icon: meta?.icon || fallbackIcons[i % fallbackIcons.length],
            color: meta?.color || DESK_COLORS[i % DESK_COLORS.length],
            status,
            currentTask: status === 'working' ? (tasks[a.name] || 'Processing tasks') : '',
            model: a.model || 'unknown',
          };
        });
        setAgents(agentStatuses);
      }
    });
  }, []);

  // Floating particles animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const pts = Array.from({ length: 50 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      color: DESK_COLORS[Math.floor(Math.random() * DESK_COLORS.length)],
    }));

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = p.color + '30';
        ctx.fill();
      });
      pts.forEach((a, i) => {
        pts.slice(i + 1).forEach(b => {
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(0,212,255,${0.08 * (1 - dist / 100)})`;
            ctx.stroke();
          }
        });
      });
      animId = requestAnimationFrame(animate);
    };
    animate();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  const workingCount = agents.filter(a => a.status === 'working').length;
  const idleCount = agents.filter(a => a.status === 'idle').length;

  return (
    <div style={{ position: 'relative', minHeight: 'calc(100vh - 48px)' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>🏢 The Office</h1>
            <p style={{ color: 'var(--text-secondary)' }}>View each agent working in their digital workspace</p>
          </div>
          <div style={{ display: 'flex', gap: 20 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: '#2ed573' }}>{workingCount}</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Working</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-secondary)' }}>{idleCount}</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Idle</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--accent)' }}>{agents.length}</div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Total</div>
            </div>
          </div>
        </div>

        {/* Office Floor */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: 20, padding: 24,
          background: 'rgba(26,26,46,0.85)',
          borderRadius: 16,
          border: '1px solid var(--border)',
          backdropFilter: 'blur(10px)',
        }}>
          {agents.map((agent, i) => (
            <AgentDesk key={agent.name} agent={agent} index={i} />
          ))}
        </div>

        {/* Office amenities */}
        <div style={{
          marginTop: 32, padding: 20, borderRadius: 12,
          background: 'rgba(22,33,62,0.6)', border: '1px solid var(--border)',
          display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap',
        }}>
          <RoomItem emoji="☕" label="Coffee Machine" />
          <RoomItem emoji="🖥️" label="Server Room" />
          <RoomItem emoji="📡" label="Comms Hub" />
          <RoomItem emoji="🎮" label="Break Room" />
          <RoomItem emoji="📚" label="Library" />
        </div>
      </div>
    </div>
  );
}

function AgentDesk({ agent, index }: { agent: AgentStatus; index: number }) {
  const [bobOffset, setBobOffset] = useState(0);
  const [screenGlow, setScreenGlow] = useState(0);
  const isWorking = agent.status === 'working';

  useEffect(() => {
    const interval = setInterval(() => {
      if (isWorking) {
        setBobOffset(Math.sin(Date.now() / 800 + index * 1.5) * 2);
        setScreenGlow(0.5 + Math.sin(Date.now() / 1200 + index) * 0.3);
      } else {
        setBobOffset(Math.sin(Date.now() / 2000 + index * 1.5) * 5);
        setScreenGlow(0.1);
      }
    }, 50);
    return () => clearInterval(interval);
  }, [index, isWorking]);

  return (
    <div style={{
      textAlign: 'center', padding: 20,
      background: 'var(--bg-card)',
      borderRadius: 14,
      border: `1px solid ${isWorking ? agent.color + '60' : 'var(--border)'}`,
      transition: 'all 0.3s',
      opacity: isWorking ? 1 : 0.65,
      position: 'relative',
      overflow: 'hidden',
    }}
    onMouseEnter={e => {
      (e.currentTarget as HTMLElement).style.transform = 'scale(1.05)';
      (e.currentTarget as HTMLElement).style.borderColor = agent.color;
      (e.currentTarget as HTMLElement).style.opacity = '1';
    }}
    onMouseLeave={e => {
      (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
      (e.currentTarget as HTMLElement).style.borderColor = isWorking ? agent.color + '60' : 'var(--border)';
      (e.currentTarget as HTMLElement).style.opacity = isWorking ? '1' : '0.65';
    }}
    >
      {/* Ambient glow for working agents */}
      {isWorking && (
        <div style={{
          position: 'absolute', top: -20, left: '50%', transform: 'translateX(-50%)',
          width: 100, height: 100, borderRadius: '50%',
          background: `radial-gradient(circle, ${agent.color}15, transparent)`,
          pointerEvents: 'none',
        }} />
      )}

      {/* Agent avatar */}
      <div style={{
        fontSize: 44, marginBottom: 6,
        transform: `translateY(${bobOffset}px)`,
        transition: 'transform 0.1s ease-out',
        filter: isWorking ? `drop-shadow(0 0 8px ${agent.color}40)` : 'none',
        position: 'relative',
      }}>
        {agent.icon}
      </div>

      {/* Desk with computer */}
      <div style={{
        background: isWorking ? agent.color + '25' : agent.color + '08',
        borderRadius: 10,
        padding: '10px 6px',
        marginBottom: 10,
        position: 'relative',
        transition: 'background 0.3s',
      }}>
        {/* Monitor */}
        <div style={{
          width: '60%', height: 22, margin: '0 auto 4px',
          background: isWorking ? `rgba(0,0,0,0.4)` : 'var(--bg-secondary)',
          borderRadius: 4,
          border: `1px solid ${agent.color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: isWorking ? `0 0 ${12 * screenGlow}px ${agent.color}30` : 'none',
          overflow: 'hidden',
          position: 'relative',
        }}>
          {isWorking && (
            <>
              {/* Typing animation dots */}
              <div style={{ display: 'flex', gap: 3 }}>
                {[0, 1, 2].map(j => (
                  <div key={j} style={{
                    width: 4, height: 4, borderRadius: '50%',
                    background: agent.color,
                    animation: 'pulse 1.2s infinite',
                    animationDelay: `${j * 0.2}s`,
                  }} />
                ))}
              </div>
              {/* Screen lines */}
              <div style={{
                position: 'absolute', inset: 0, opacity: 0.15,
                background: `repeating-linear-gradient(0deg, transparent, transparent 3px, ${agent.color} 3px, ${agent.color} 4px)`,
              }} />
            </>
          )}
        </div>
        {/* Monitor stand */}
        <div style={{
          width: '15%', height: 4, background: agent.color + '30',
          margin: '0 auto', borderRadius: 2,
        }} />
        {/* Keyboard */}
        <div style={{
          width: '45%', height: 6, margin: '4px auto 0',
          background: agent.color + '15',
          borderRadius: 2,
          border: `1px solid ${agent.color}20`,
        }} />
      </div>

      <div style={{ fontWeight: 700, fontSize: 15, color: agent.color, marginBottom: 2 }}>
        {agent.name}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 6 }}>
        {agent.role}
      </div>

      {/* Status badge */}
      <div style={{
        fontSize: 11, padding: '4px 10px', borderRadius: 10,
        background: isWorking ? 'rgba(46,213,115,0.15)' : 'rgba(160,160,176,0.08)',
        color: isWorking ? '#2ed573' : 'var(--text-secondary)',
        display: 'inline-block', marginBottom: 4,
      }}>
        {isWorking ? '● Working' : '○ Idle'}
      </div>

      {agent.currentTask && (
        <div style={{
          fontSize: 10, color: 'var(--text-secondary)',
          fontStyle: 'italic', marginTop: 6,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          padding: '0 4px',
        }}>
          {agent.currentTask}
        </div>
      )}
    </div>
  );
}

function RoomItem({ emoji, label }: { emoji: string; label: string }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
      padding: '12px 16px', borderRadius: 8,
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      cursor: 'default',
      transition: 'border-color 0.2s',
    }}
    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)'; }}
    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; }}
    >
      <span style={{ fontSize: 24 }}>{emoji}</span>
      <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{label}</span>
    </div>
  );
}
