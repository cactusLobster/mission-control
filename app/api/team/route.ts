import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const CONFIG_PATH = '/Users/jarvis/.openclaw/openclaw.json';

export async function GET() {
  try {
    const raw = fs.readFileSync(CONFIG_PATH, 'utf-8');
    const config = JSON.parse(raw);
    const agents = config.agents?.list || [];
    
    const team = agents.map((agent: any) => {
      // Try to read the agent's SOUL.md for role info
      let soulContent = '';
      if (agent.workspace) {
        const soulPath = path.join(agent.workspace, 'SOUL.md');
        try {
          soulContent = fs.readFileSync(soulPath, 'utf-8').substring(0, 500);
        } catch {}
      }

      // Extract channels info
      const channels = (agent.channels || []).map((ch: any) => {
        if (typeof ch === 'string') return { type: ch };
        return {
          type: ch.type || ch.provider || 'unknown',
          name: ch.name || ch.channelName || '',
        };
      });

      // Extract skills info  
      const skills = (agent.skills || []).map((sk: any) => {
        if (typeof sk === 'string') return { name: sk };
        return { name: sk.name || sk.skill || 'unknown' };
      });

      // Use global default model if agent doesn't have one
      const globalDefault = config.agents?.defaults?.model?.name || config.agents?.defaultModel || config.defaultModel || '';
      return {
        name: agent.name || 'Unknown',
        model: agent.defaultModel || agent.model || globalDefault || (agent.name === 'Jarvis' ? 'anthropic/claude-opus-4-6' : 'default'),
        workspace: agent.workspace || '',
        soul: soulContent,
        channels,
        skills,
        status: 'configured',
      };
    });

    return NextResponse.json(team);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
