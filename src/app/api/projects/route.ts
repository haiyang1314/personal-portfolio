import { NextResponse } from 'next/server';
import { dataService } from '@/lib/data';
import { getSession } from '@/lib/auth';
import { logger } from '@/lib/logger';
import { ProjectInputSchema } from '@/types';

export async function GET() {
  try {
    const projects = await dataService.getProjects();
    logger.debug('API:Projects', `获取项目列表成功，共 ${projects.length} 个项目`);
    return NextResponse.json(projects);
  } catch (error) {
    logger.error('API:Projects', '获取项目列表失败', error);
    return NextResponse.json(
      { error: '获取项目失败' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session?.isLoggedIn) {
      logger.warn('API:Projects', '未授权的项目添加尝试');
      return NextResponse.json(
        { error: '未授权' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const parsed = ProjectInputSchema.safeParse(data);
    if (!parsed.success) {
      logger.warn('API:Projects', '数据校验失败', parsed.error.flatten());
      return NextResponse.json(
        { error: '数据格式不正确', details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const project = await dataService.addProject(parsed.data);
    logger.info('API:Projects', `新项目添加成功: "${project.title}"`);
    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    logger.error('API:Projects', '添加项目失败', error);
    return NextResponse.json(
      { error: '添加项目失败' },
      { status: 500 }
    );
  }
}
