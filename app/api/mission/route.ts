import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const MISSION_FILE = path.join(process.cwd(), 'mission.json');

export async function GET() {
  try {
    if (fs.existsSync(MISSION_FILE)) {
      const data = JSON.parse(fs.readFileSync(MISSION_FILE, 'utf-8'));
      return NextResponse.json(data);
    }
    return NextResponse.json({ mission: '' });
  } catch {
    return NextResponse.json({ mission: '' });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = { mission: body.mission || '', updatedAt: new Date().toISOString() };
    fs.writeFileSync(MISSION_FILE, JSON.stringify(data, null, 2));
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
