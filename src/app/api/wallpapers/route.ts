import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { WallpaperSchema } from '@/types';

export async function GET() {
  try {
    const wallpapers = await dataService.getWallpapers();
    logger.debug('API:Wallpapers', `获取壁纸列表成功，共 ${wallpapers.length} 张壁纸`);
    return NextResponse.json(wallpapers);
  } catch (error) {
    logger.error('API:Wallpapers', '获取壁纸列表失败', error);
    return NextResponse.json(
      { error: '获取壁纸失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.isLoggedIn) {
      logger.warn('API:Wallpapers', '未授权的壁纸添加尝试');
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const parsed = WallpaperSchema.safeParse(data);
    if (!parsed.success) {
      logger.warn('API:Wallpapers', '数据校验失败', parsed.error.flatten());
      return NextResponse.json(
        { error: '数据格式不正确', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const wallpaper = await dataService.addWallpaper({
      title: parsed.data.title,
      description: parsed.data.description || '',
      url: parsed.data.url,
      thumbnail: parsed.data.thumbnail || '',
      category: parsed.data.category || '',
      isActive: parsed.data.isActive ?? true,
    });
    logger.info('API:Wallpapers', `新壁纸添加成功: "${wallpaper.title}"`);
    return NextResponse.json(wallpaper, { status: 201 });
  } catch (error) {
    logger.error('API:Wallpapers', '添加壁纸失败', error);
    return NextResponse.json(
      { error: '添加壁纸失败' },
      { status: 500 }
    );
  }
}
