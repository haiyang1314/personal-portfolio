import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { BlogInputSchema } from '@/types';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const blog = await dataService.getBlogById(params.id);
    if (!blog) {
      return NextResponse.json({ error: '博客不存在' }, { status: 404 });
    }

    const session = await getSession();
    if (!session?.isLoggedIn && !blog.isPublished) {
      return NextResponse.json({ error: '博客不存在' }, { status: 404 });
    }

    return NextResponse.json(blog);
  } catch (error) {
    logger.error('API:Blogs', '获取博客详情失败', error);
    return NextResponse.json({ error: '获取博客详情失败' }, { status: 500 });
  }
}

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
    const parsed = BlogInputSchema.partial().safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: '数据格式不正确', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const blog = await dataService.updateBlog(params.id, parsed.data);
    if (!blog) {
      return NextResponse.json({ error: '博客不存在' }, { status: 404 });
    }

    logger.info('API:Blogs', `博客更新成功: "${blog.title}"`);
    return NextResponse.json(blog);
  } catch (error) {
    logger.error('API:Blogs', '更新博客失败', error);
    return NextResponse.json({ error: '更新博客失败' }, { status: 500 });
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

    const success = await dataService.deleteBlog(params.id);
    if (!success) {
      return NextResponse.json({ error: '博客不存在' }, { status: 404 });
    }

    logger.info('API:Blogs', `博客删除成功: ${params.id}`);
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('API:Blogs', '删除博客失败', error);
    return NextResponse.json({ error: '删除博客失败' }, { status: 500 });
  }
}
