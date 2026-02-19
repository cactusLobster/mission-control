import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const MEMORY_DIR = '/Users/jarvis/_OpenClaw/agents/jarvis/memory';
const MEMORY_MD = '/Users/jarvis/_OpenClaw/agents/jarvis/MEMORY.md';

interface MemoryFile {
  name: string;
  path: string;
  content: string;
  size: number;
  modified: string;
}

function readMemoryFiles(): MemoryFile[] {
  const files: MemoryFile[] = [];

  // Read MEMORY.md
  if (fs.existsSync(MEMORY_MD)) {
    const stat = fs.statSync(MEMORY_MD);
    files.push({
      name: 'MEMORY.md',
      path: MEMORY_MD,
      content: fs.readFileSync(MEMORY_MD, 'utf-8'),
      size: stat.size,
      modified: stat.mtime.toISOString(),
    });
  }

  // Read memory directory
  if (fs.existsSync(MEMORY_DIR)) {
    const entries = fs.readdirSync(MEMORY_DIR).filter(f => f.endsWith('.md')).sort().reverse();
    for (const entry of entries) {
      const fullPath = path.join(MEMORY_DIR, entry);
      const stat = fs.statSync(fullPath);
      files.push({
        name: entry,
        path: fullPath,
        content: fs.readFileSync(fullPath, 'utf-8'),
        size: stat.size,
        modified: stat.mtime.toISOString(),
      });
    }
  }

  return files;
}

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get('search')?.toLowerCase();
  const file = req.nextUrl.searchParams.get('file');
  let files = readMemoryFiles();

  if (file) {
    const found = files.find(f => f.name === file);
    if (found) return NextResponse.json(found);
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }

  if (search) {
    files = files.filter(f =>
      f.name.toLowerCase().includes(search) || f.content.toLowerCase().includes(search)
    );
  }

  // Return list without full content for index
  const index = files.map(f => ({
    name: f.name,
    size: f.size,
    modified: f.modified,
    preview: f.content.substring(0, 200),
  }));

  return NextResponse.json(index);
}
