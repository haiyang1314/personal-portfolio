import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { WallpaperSchema } from '@/types';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session?.isLoggedIn) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    const data = await request.json();
    const parsed = WallpaperSchema.partial().safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: '数据格式不正确', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const wallpaper = await dataService.updateWallpaper(params.id, parsed.data);
    if (!wallpaper) {
      return NextResponse.json({ error: '壁纸不存在' }, { status: 404 });
    }

    logger.info('API:Wallpapers', `壁纸更新成功: "${wallpaper.title}"`);
    return NextResponse.json(wallpaper);
  } catch (error) {
    logger.error('API:Wallpapers', '更新壁纸失败', error);
    return NextResponse.json({ error: '更新壁纸失败' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSession();
    if (!session?.isLoggedIn) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    const success = await dataService.deleteWallpaper(params.id);
    if (!success) {
      return NextResponse.json({ error: '壁纸不存在' }, { status: 404 });
    }

    logger.info('API:Wallpapers', `壁纸删除成功: ${params.id}`);
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('API:Wallpapers', '删除壁纸失败', error);
    return NextResponse.json({ error: '删除壁纸失败' }, { status: 500 });
  }
}
