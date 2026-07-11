import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { TimelineEntryInputSchema } from '@/types';

export async function GET() {
  try {
    const timeline = await dataService.getTimeline();
    return NextResponse.json(timeline);
  } catch (error) {
    return NextResponse.json(
      { error: '获取时间线失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.isLoggedIn) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const parsed = TimelineEntryInputSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: '数据格式不正确', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const entry = await dataService.addTimelineEntry(parsed.data);
    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: '添加时间线条目失败' },
      { status: 500 }
    );
  }
}
