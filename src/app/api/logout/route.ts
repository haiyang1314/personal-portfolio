import { NextResponse } from 'next/server';
import { destroySession } from '@/lib/auth';
import { logger } from '@/lib/logger';

export async function POST() {
  try {
    const sessionCookie = await destroySession();
    logger.info('API:Logout', '管理员已登出');
    
    const response = NextResponse.json({ success: true });
    response.cookies.set('portfolio-session', sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0, // 立即删除 cookie，比依赖 seal 内容过期更彻底
    });
    
    return response;
  } catch (error) {
    logger.error('API:Logout', '登出处理失败', error);
    return NextResponse.json(
      { error: '登出失败' },
      { status: 500 }
    );
  }
}
