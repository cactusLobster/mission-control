import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata = {
  title: 'Mission Control',
  description: 'Agent workspace dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ display: 'flex', minHeight: '100vh' }}>
        <Sidebar />
        <main style={{ flex: 1, marginLeft: 240, padding: '24px 32px', overflowY: 'auto' }}>
          {children}
        </main>
      </body>
    </html>
  );
}
