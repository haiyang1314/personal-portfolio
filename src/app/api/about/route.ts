import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { AboutSchema } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const about = await dataService.getAbout();
    logger.debug('API:About', '获取个人信息成功');
    return NextResponse.json(about);
  } catch (error) {
    logger.error('API:About', '获取个人信息失败', error);
    return NextResponse.json(
      { error: '获取信息失败' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session?.isLoggedIn) {
      logger.warn('API:About', '未授权的更新尝试');
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const parsed = AboutSchema.safeParse(data);
    if (!parsed.success) {
      logger.warn('API:About', '数据校验失败', parsed.error.flatten());
      return NextResponse.json(
        { error: '数据格式不正确', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const about = await dataService.updateAbout(parsed.data);
    logger.info('API:About', '个人信息更新成功');
    revalidatePath('/');
    return NextResponse.json(about);
  } catch (error) {
    logger.error('API:About', '更新个人信息失败', error);
    return NextResponse.json(
      { error: '更新失败' },
      { status: 500 }
    );
  }
}
