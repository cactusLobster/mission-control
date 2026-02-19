import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  const db = getDb();
  const events = db.prepare('SELECT * FROM events ORDER BY start_time ASC').all();
  return NextResponse.json(events);
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const { title, description = '', start_time, end_time = null, all_day = false, color = '#00d4ff', source = 'manual' } = body;
  if (!title || !start_time) return NextResponse.json({ error: 'title and start_time required' }, { status: 400 });

  const stmt = db.prepare(
    'INSERT INTO events (title, description, start_time, end_time, all_day, color, source) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const result = stmt.run(title, description, start_time, end_time, all_day ? 1 : 0, color, source);
  const event = db.prepare('SELECT * FROM events WHERE id = ?').get(result.lastInsertRowid);
  return NextResponse.json(event, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const db = getDb();
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });
  db.prepare('DELETE FROM events WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
