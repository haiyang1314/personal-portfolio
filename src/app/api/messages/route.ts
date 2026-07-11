import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { MessageInputSchema } from '@/types';
import { logger } from '@/lib/logger';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const parsed = MessageInputSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: '请填写完整的姓名、联系方式和消息', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const message = await dataService.addMessage(
      parsed.data.name,
      parsed.data.contact,
      parsed.data.message
    );
    logger.info('API:Messages', `收到留言: ${parsed.data.name} (${parsed.data.contact})`);
    return NextResponse.json({ success: true, id: message.id }, { status: 201 });
  } catch (error) {
    logger.error('API:Messages', '提交留言失败', error);
    return NextResponse.json({ error: '提交失败' }, { status: 500 });
  }
}

export async function GET() {
  const session = await getSession();
  if (!session?.isLoggedIn) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const messages = await dataService.getMessages();
  return NextResponse.json(messages);
}

export async function DELETE() {
  const session = await getSession();
  if (!session?.isLoggedIn) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  await dataService.clearMessages();
  return NextResponse.json({ success: true });
}
