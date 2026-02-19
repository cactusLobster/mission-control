import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const MEMORY_DIR = '/Users/jarvis/_OpenClaw/agents/jarvis/memory';
const MEMORY_MD = '/Users/jarvis/_OpenClaw/agents/jarvis/MEMORY.md';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q')?.toLowerCase();
  if (!query) return NextResponse.json({ results: [] });

  const results: { file: string; matches: string[] }[] = [];

  const searchFile = (filePath: string) => {
    try {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');
      const matches: string[] = [];

      for (const line of lines) {
        if (line.toLowerCase().includes(query)) {
          // Get surrounding context
          const idx = line.toLowerCase().indexOf(query);
          const start = Math.max(0, idx - 40);
          const end = Math.min(line.length, idx + query.length + 40);
          matches.push(line.substring(start, end).trim());
        }
      }

      if (matches.length > 0) {
        results.push({ file: filePath, matches: matches.slice(0, 5) });
      }
    } catch {}
  };

  // Search MEMORY.md
  searchFile(MEMORY_MD);

  // Search memory directory
  try {
    const entries = fs.readdirSync(MEMORY_DIR, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile()) {
        searchFile(path.join(MEMORY_DIR, entry.name));
      }
    }
  } catch {}

  return NextResponse.json({ results });
}
