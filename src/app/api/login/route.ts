import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { createSession } from '@/lib/auth';
import { dataService } from '@/lib/data';
import { logger } from '@/lib/logger';

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function safeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = attempts.get(ip);
  if (!record || now > record.resetAt) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (record.count >= MAX_ATTEMPTS) return true;
  record.count++;
  return false;
}

export async function POST(request: Request) {
  try {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded?.split(',')[0]?.trim() || '127.0.0.1';

    if (isRateLimited(ip)) {
      logger.warn('API:Login', `IP ${ip} 登录限流触发`);
      return NextResponse.json(
        { error: '尝试次数过多，请 15 分钟后重试' },
        { status: 429 }
      );
    }

    // 校验访客姓名：从 cookie 中读取 VisitorGuard 写入的姓名，与 about.json 比对
    const cookieStore = await cookies();
    const visitorCookie = cookieStore.get('portfolio-visitor');
    if (!visitorCookie) {
      return NextResponse.json(
        { error: '未输入姓名，请先回到首页输入姓名' },
        { status: 400 }
      );
    }

    const visitorName = decodeURIComponent(visitorCookie.value).trim();
    const about = await dataService.getAbout();

    if (!visitorName || visitorName !== about.name) {
      logger.warn('API:Login', `登录失败：姓名不匹配（输入: "${visitorName}"）`);
      return NextResponse.json(
        { error: '姓名不正确，请回到首页重新输入' },
        { status: 403 }
      );
    }

    // 校验密码
    const { password } = await request.json();
    const expected = process.env.ADMIN_PASSWORD ?? '';

    if (!expected || !safeCompare(password ?? '', expected)) {
      logger.warn('API:Login', `登录失败：密码错误（姓名: "${visitorName}"）`);
      return NextResponse.json(
        { error: '密码错误' },
        { status: 401 }
      );
    }

    const sessionCookie = await createSession(true);
    logger.info('API:Login', `管理员登录成功: ${visitorName}`);

    const response = NextResponse.json({ success: true });
    response.cookies.set('portfolio-session', sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return response;
  } catch (error) {
    logger.error('API:Login', '登录请求处理异常', error);
    return NextResponse.json(
      { error: '登录失败' },
      { status: 500 }
    );
  }
}
