import { NextResponse } from 'next/server';
import { visitService } from '@/lib/visits';
import { apihzApi } from '@/lib/apihz';
import { logger } from '@/lib/logger';

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type');
    if (!contentType?.includes('application/json')) {
      return NextResponse.json({ success: false, error: '无效的请求格式' }, { status: 400 });
    }

    const text = await request.text();
    if (!text || text.trim() === '') {
      return NextResponse.json({ success: true, skipped: true });
    }

    const body = JSON.parse(text);
    const { path } = body;

    // 获取真实 IP
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded?.split(',')[0]?.trim() || '127.0.0.1';
    const userAgent = request.headers.get('user-agent') || '未知';

    // 查询 IP 归属地（复用 lib/apihz 中的实现）
    const location = await apihzApi.getIpLocation(ip);

    // 记录访问（visitService 内置 30 秒去重，同一 IP + 路径不会重复写入）
    const visit = await visitService.recordVisit(ip, userAgent, path || '/', location);
    if (!visit) {
      return NextResponse.json({ success: true, deduplicated: true });
    }

    return NextResponse.json({ success: true, visit });
  } catch (error) {
    logger.error('API:Track', '记录访问失败', error);
    return NextResponse.json({ success: false, error: '记录失败' }, { status: 500 });
  }
}
