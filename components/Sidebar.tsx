'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: 'Dashboard', icon: '🏠' },
  { href: '/tasks', label: 'Tasks Board', icon: '📋' },
  { href: '/content', label: 'Content Pipeline', icon: '🎬' },
  { href: '/calendar', label: 'Calendar', icon: '📅' },
  { href: '/memory', label: 'Memory Browser', icon: '🧠' },
  { href: '/team', label: 'Team', icon: '👥' },
  { href: '/office', label: 'Office View', icon: '🏢' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside style={{
      width: 240,
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      padding: '20px 0',
      zIndex: 100,
    }}>
      <div style={{
        padding: '0 20px 20px',
        borderBottom: '1px solid var(--border)',
        marginBottom: 12,
      }}>
        <h1 style={{
          fontSize: 20,
          fontWeight: 700,
          background: 'linear-gradient(135deg, #00d4ff, #ffa500)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.5px',
        }}>
          ⚡ Mission Control
        </h1>
        <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
          Agent Workspace
        </p>
      </div>
      <nav style={{ flex: 1, padding: '0 8px' }}>
        {navItems.map(item => {
          const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 12px',
                borderRadius: 8,
                marginBottom: 2,
                textDecoration: 'none',
                color: active ? '#00d4ff' : 'var(--text-primary)',
                background: active ? 'rgba(0,212,255,0.1)' : 'transparent',
                fontSize: 14,
                fontWeight: active ? 600 : 400,
                transition: 'all 0.15s',
              }}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div style={{
        padding: '12px 20px',
        borderTop: '1px solid var(--border)',
        fontSize: 11,
        color: 'var(--text-secondary)',
      }}>
        Powered by OpenClaw
      </div>
    </aside>
  );
}
