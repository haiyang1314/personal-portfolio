import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { SocialLinksSchema } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const social = await dataService.getSocialLinks();
    return NextResponse.json(social);
  } catch (error) {
    return NextResponse.json(
      { error: '获取社交链接失败' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session?.isLoggedIn) {
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const parsed = SocialLinksSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: '数据格式不正确', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const social = await dataService.updateSocialLinks(parsed.data);
    return NextResponse.json(social);
  } catch (error) {
    return NextResponse.json(
      { error: '更新社交链接失败' },
      { status: 500 }
    );
  }
}
