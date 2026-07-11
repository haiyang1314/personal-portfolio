import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { TimelineEntryInputSchema } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const timeline = await dataService.getTimeline();
    const entry = timeline.find(e => e.id === params.id);
    
    if (!entry) {
      return NextResponse.json(
        { error: '时间线条目不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(entry);
  } catch (error) {
    return NextResponse.json(
      { error: '获取时间线条目失败' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session?.isLoggedIn) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const parsed = TimelineEntryInputSchema.partial().safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: '数据格式不正确', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const entry = await dataService.updateTimelineEntry(params.id, parsed.data);
    
    if (!entry) {
      return NextResponse.json(
        { error: '时间线条目不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(entry);
  } catch (error) {
    return NextResponse.json(
      { error: '更新时间线条目失败' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session?.isLoggedIn) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      );
    }

    const deleted = await dataService.deleteTimelineEntry(params.id);
    
    if (!deleted) {
      return NextResponse.json(
        { error: '时间线条目不存在' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: '删除时间线条目失败' },
      { status: 500 }
    );
  }
}
