import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const db = getDb();
  const stage = req.nextUrl.searchParams.get('stage');
  let items;
  if (stage) {
    items = db.prepare('SELECT * FROM content WHERE stage = ? ORDER BY updated_at DESC').all(stage);
  } else {
    items = db.prepare('SELECT * FROM content ORDER BY updated_at DESC').all();
  }
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const { title, description = '', stage = 'ideas', script = '', assignee = '', tags = '', image_url = '' } = body;
  if (!title) return NextResponse.json({ error: 'title is required' }, { status: 400 });

  const stmt = db.prepare(
    'INSERT INTO content (title, description, stage, script, assignee, tags, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  const result = stmt.run(title, description, stage, script, assignee, tags, image_url);
  const item = db.prepare('SELECT * FROM content WHERE id = ?').get(result.lastInsertRowid);
  return NextResponse.json(item, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });

  const allowed = ['title', 'description', 'stage', 'script', 'assignee', 'tags', 'image_url'];
  const sets: string[] = [];
  const values: any[] = [];
  for (const key of allowed) {
    if (updates[key] !== undefined) {
      sets.push(`${key} = ?`);
      values.push(updates[key]);
    }
  }
  if (sets.length === 0) return NextResponse.json({ error: 'no valid fields' }, { status: 400 });

  sets.push("updated_at = datetime('now')");
  values.push(id);
  db.prepare(`UPDATE content SET ${sets.join(', ')} WHERE id = ?`).run(...values);
  const item = db.prepare('SELECT * FROM content WHERE id = ?').get(id);
  return NextResponse.json(item);
}

export async function DELETE(req: NextRequest) {
  const db = getDb();
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 });
  db.prepare('DELETE FROM content WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
