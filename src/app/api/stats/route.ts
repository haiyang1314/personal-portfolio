import { NextResponse } from 'next/server';
import { visitService } from '@/lib/visits';
import { getSession } from '@/lib/auth';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.isLoggedIn) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');

  if (type === 'visitors') {
    const visitors = await visitService.getUniqueVisitors();
    return NextResponse.json(visitors);
  }

  const stats = await visitService.getStats();
  return NextResponse.json(stats);
}
