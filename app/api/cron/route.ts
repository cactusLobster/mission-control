import { NextResponse } from 'next/server';
import { execSync } from 'child_process';

export async function GET() {
  try {
    const output = execSync('/opt/homebrew/bin/openclaw cron list --json 2>/dev/null', {
      encoding: 'utf-8',
      timeout: 10000,
      env: { ...process.env, PATH: `/opt/homebrew/bin:${process.env.PATH}` },
    });

    const parsed = JSON.parse(output.trim());
    const jobs = parsed.jobs || parsed || [];
    
    // Transform to a clean format for the frontend
    const cleaned = (Array.isArray(jobs) ? jobs : []).map((job: any) => ({
      id: job.id || '',
      name: job.name || 'Unnamed Job',
      enabled: job.enabled ?? true,
      schedule: job.schedule?.expr || job.schedule || '',
      timezone: job.schedule?.tz || '',
      agent: job.agentId || '',
      target: job.sessionTarget || '',
      status: job.lastResult?.status || 'unknown',
      lastRun: job.lastResult?.finishedAtMs ? new Date(job.lastResult.finishedAtMs).toISOString() : null,
      nextRun: job.nextRunMs ? new Date(job.nextRunMs).toISOString() : null,
      description: typeof job.payload?.message === 'string' 
        ? job.payload.message.substring(0, 120) + (job.payload.message.length > 120 ? '...' : '')
        : '',
    }));

    return NextResponse.json(cleaned);
  } catch (e: any) {
    return NextResponse.json([]);
  }
}
