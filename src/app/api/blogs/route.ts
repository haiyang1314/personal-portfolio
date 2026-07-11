import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { BlogInputSchema } from '@/types';

export async function GET() {
  try {
    const session = await getSession();
    const blogs = session?.isLoggedIn
      ? await dataService.getBlogs()
      : await dataService.getPublishedBlogs();
    logger.debug('API:Blogs', `获取博客列表成功，共 ${blogs.length} 篇文章`);
    return NextResponse.json(blogs);
  } catch (error) {
    logger.error('API:Blogs', '获取博客列表失败', error);
    return NextResponse.json({ error: '获取博客失败' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.isLoggedIn) {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }

    const data = await request.json();
    const parsed = BlogInputSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: '数据格式不正确', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const blog = await dataService.addBlog({
      ...parsed.data,
      summary: parsed.data.summary || parsed.data.content.slice(0, 200).replace(/[#*\n]/g, ' ').trim(),
      tags: parsed.data.tags || [],
      coverImage: parsed.data.coverImage || '',
    });

    logger.info('API:Blogs', `新博客添加成功: "${blog.title}"`);
    return NextResponse.json(blog, { status: 201 });
  } catch (error) {
    logger.error('API:Blogs', '添加博客失败', error);
    return NextResponse.json({ error: '添加博客失败' }, { status: 500 });
  }
}
