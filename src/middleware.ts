import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const hasVisitor = request.cookies.has('portfolio-visitor');
  const hasSession = request.cookies.has('portfolio-session');

  // 没有访客姓名 → 回首页重新输入
  if (!hasVisitor) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // 没有管理员 session → 回登录页
  if (!hasSession) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/dashboard'],
};
