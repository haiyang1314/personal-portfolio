import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { visitService } from '@/lib/visits';
import { getSession } from '@/lib/auth';

export async function GET(request: Request) {
  const session = await getSession();
  if (!session?.isLoggedIn) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
  const search = searchParams.get('search') || undefined;
  const timeRange = (searchParams.get('timeRange') || 'all') as 'today' | 'week' | 'month' | 'all';

  const result = await visitService.getVisits({ search, timeRange, page, limit });
  return NextResponse.json(result);
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session?.isLoggedIn) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const clearAll = searchParams.get('clearAll');
  const clearBefore = searchParams.get('clearBefore');

  if (clearAll === 'true') {
    await prisma.visit.deleteMany();
  } else if (clearBefore) {
    const date = new Date(clearBefore);
    await prisma.visit.deleteMany({
      where: { timestamp: { lt: date } },
    });
  }

  return NextResponse.json({ success: true });
}
