import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { logger } from '@/lib/logger';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const wallpaper = await dataService.getActiveWallpaper();
    if (!wallpaper) {
      return NextResponse.json({ wallpaper: null });
    }
    return NextResponse.json({ wallpaper });
  } catch (error) {
    logger.error('API:WallpaperActive', '获取当前壁纸失败', error);
    return NextResponse.json({ wallpaper: null });
  }
}
