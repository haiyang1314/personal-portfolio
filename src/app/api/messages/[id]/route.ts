import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session?.isLoggedIn) {
    return NextResponse.json({ error: '未授权' }, { status: 401 });
  }

  const deleted = await dataService.deleteMessage(params.id);
  if (!deleted) {
    return NextResponse.json({ error: '留言不存在' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
