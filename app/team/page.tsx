'use client';
import { useEffect, useState } from 'react';

interface Agent {
  name: string;
  model: string;
  workspace: string;
  soul: string;
  channels: any[];
  skills: any[];
  status: string;
}

const AGENT_ICONS: Record<string, string> = {
  'Jarvis': '⚡', 'Tick': '⏱️', 'Kelvin': '🌡️', 'Eir': '🩺',
  'Ermey': '🎖️', 'Nova': '🌟', 'Vince': '💪', 'Till': '🔨',
};
const AGENT_COLORS: Record<string, string> = {
  'Jarvis': '#ffa500', 'Tick': '#00d4ff', 'Kelvin': '#ff6b81', 'Eir': '#2ed573',
  'Ermey': '#ff4757', 'Nova': '#a55eea', 'Vince': '#1e90ff', 'Till': '#ff6348',
};
const AGENT_ROLES: Record<string, string> = {
  'Jarvis': 'Lead Agent — Primary assistant, task coordination, strategic planning, proactive execution',
  'Tick': 'Trading Agent — Market analysis, trading strategies, financial research',
  'Kelvin': 'Engineering Agent — Code generation, system architecture, technical problem-solving',
  'Eir': 'Health & Wellness — Health monitoring, wellness recommendations, medical research',
  'Ermey': 'Drill Instructor — Accountability, fitness tracking, discipline enforcement',
  'Nova': 'Creative Agent — Content creation, brainstorming, creative writing',
  'Vince': 'Sales & Outreach — Communication, persuasion, client engagement',
  'Till': 'Operations Agent — System maintenance, scheduling, infrastructure management',
};

const fallbackColors = ['#00d4ff', '#ffa500', '#2ed573', '#ff6b81', '#a55eea', '#1e90ff', '#ff6348', '#e84393'];
const fallbackIcons = ['🤖', '🧠', '⚡', '🔥', '🎯', '💎', '🚀', '🦊'];

export default function TeamPage() {
  const [agents, setAgents] = useState<Agent[]>([]);

  useEffect(() => {
    fetch('/api/team').then(r => r.json()).then(data => {
      if (Array.isArray(data)) setAgents(data);
    });
  }, []);

  const lead = agents.find(a => a.name === 'Jarvis') || agents[0];
  const others = agents.filter(a => a !== lead);

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>👥 Team</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
        Your digital organization — agents organized by roles and responsibilities
      </p>

      {/* Org Chart Header */}
      {lead && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--accent-secondary)', marginBottom: 16 }}>
            👑 Lead Agent
          </h2>
          <div className="card" style={{
            maxWidth: 500, margin: '0 auto', position: 'relative', overflow: 'hidden',
            borderLeft: `4px solid ${AGENT_COLORS[lead.name] || '#ffa500'}`,
            background: 'linear-gradient(135deg, var(--bg-card), rgba(255,165,0,0.05))',
          }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{
                width: 64, height: 64, borderRadius: 16,
                background: `linear-gradient(135deg, ${AGENT_COLORS[lead.name] || '#ffa500'}40, ${AGENT_COLORS[lead.name] || '#ffa500'}10)`,
                border: `2px solid ${AGENT_COLORS[lead.name] || '#ffa500'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 32, flexShrink: 0,
              }}>
                {AGENT_ICONS[lead.name] || '🤖'}
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: 20, fontWeight: 700, color: AGENT_COLORS[lead.name] || '#ffa500', marginBottom: 4 }}>
                  {lead.name}
                </h3>
                <div style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--text-secondary)', marginBottom: 6,
                  background: 'var(--bg-primary)', padding: '2px 8px', borderRadius: 4, display: 'inline-block' }}>
                  {lead.model}
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {AGENT_ROLES[lead.name] || 'Primary agent'}
                </p>
              </div>
            </div>
          </div>

          {/* Connector line */}
          <div style={{ width: 2, height: 24, background: 'var(--border)', margin: '0 auto' }} />
        </div>
      )}

      {/* Team Grid */}
      <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--accent)', marginBottom: 16 }}>
        🧩 Agent Team ({others.length})
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {others.map((agent, i) => {
          const color = AGENT_COLORS[agent.name] || fallbackColors[i % fallbackColors.length];
          const icon = AGENT_ICONS[agent.name] || fallbackIcons[i % fallbackIcons.length];
          const role = AGENT_ROLES[agent.name] || agent.soul?.split('\n')[0]?.substring(0, 100) || 'Specialized agent';

          return (
            <div key={agent.name} className="card" style={{
              borderLeft: `3px solid ${color}`,
              position: 'relative', overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                background: `linear-gradient(90deg, ${color}, transparent)`,
              }} />

              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', paddingTop: 4 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 12,
                  background: `linear-gradient(135deg, ${color}40, ${color}10)`,
                  border: `2px solid ${color}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24, flexShrink: 0,
                }}>
                  {icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color }}>{agent.name}</h3>
                    <span style={{
                      fontSize: 10, padding: '2px 8px', borderRadius: 12,
                      background: 'rgba(46,213,115,0.2)', color: '#2ed573',
                    }}>active</span>
                  </div>

                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>
                    <span style={{
                      fontFamily: 'monospace', background: 'var(--bg-primary)',
                      padding: '2px 6px', borderRadius: 4,
                    }}>
                      {agent.model}
                    </span>
                  </div>

                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 6 }}>
                    {role}
                  </p>

                  {agent.workspace && (
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
                      📁 <span style={{ fontFamily: 'monospace' }}>{agent.workspace.replace(/^.*\/agents\//, '~/')}</span>
                    </div>
                  )}

                  {agent.channels && agent.channels.length > 0 && (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
                      {agent.channels.map((ch: any, j: number) => (
                        <span key={j} style={{
                          fontSize: 10, padding: '2px 6px', borderRadius: 6,
                          background: 'rgba(0,212,255,0.1)', color: 'var(--accent)',
                        }}>
                          {typeof ch === 'string' ? ch : ch.type || ch.name || 'channel'}
                        </span>
                      ))}
                    </div>
                  )}

                  {agent.skills && agent.skills.length > 0 && (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }}>
                      {agent.skills.map((sk: any, j: number) => (
                        <span key={j} style={{
                          fontSize: 10, padding: '2px 6px', borderRadius: 6,
                          background: 'rgba(255,165,0,0.1)', color: 'var(--accent-secondary)',
                        }}>
                          🔧 {typeof sk === 'string' ? sk : sk.name || 'skill'}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {agents.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👥</div>
          <p style={{ color: 'var(--text-secondary)' }}>Loading team configuration...</p>
        </div>
      )}
    </div>
  );
}
