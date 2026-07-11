import { PrismaClient } from '@prisma/client';
import { promises as fs } from 'fs';
import path from 'path';

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});
const dataDir = path.join(process.cwd(), 'data');

async function readJsonFile<T>(filename: string): Promise<T | null> {
  try {
    const filePath = path.join(dataDir, filename);
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch {
    return null;
  }
}

function toJsonArray(arr: any[]): string {
  return JSON.stringify(arr);
}

async function main() {
  console.log('开始迁移数据...\n');

  // 迁移 About
  const about = await readJsonFile<any>('about.json');
  if (about) {
    await prisma.about.upsert({
      where: { id: 1 },
      update: {
        name: about.name,
        motto: about.motto || '',
        headline: about.headline,
        avatarUrl: about.avatarUrl || '',
        bio: about.bio,
        skills: toJsonArray(about.skills || []),
      },
      create: {
        id: 1,
        name: about.name,
        motto: about.motto || '',
        headline: about.headline,
        avatarUrl: about.avatarUrl || '',
        bio: about.bio,
        skills: toJsonArray(about.skills || []),
      },
    });
    console.log('✓ About 数据已迁移');
  }

  // 迁移 Projects
  const projects = await readJsonFile<any[]>('projects.json');
  if (projects && projects.length > 0) {
    for (const p of projects) {
      await prisma.project.upsert({
        where: { id: p.id },
        update: {
          title: p.title,
          description: p.description,
          tags: toJsonArray(p.tags || []),
          imageUrl: p.imageUrl || '',
          liveUrl: p.liveUrl || '',
          githubUrl: p.githubUrl || '',
          contributors: toJsonArray(p.contributors || []),
        },
        create: {
          id: p.id,
          title: p.title,
          description: p.description,
          tags: toJsonArray(p.tags || []),
          imageUrl: p.imageUrl || '',
          liveUrl: p.liveUrl || '',
          githubUrl: p.githubUrl || '',
          contributors: toJsonArray(p.contributors || []),
        },
      });
    }
    console.log(`✓ Projects 数据已迁移 (${projects.length} 条)`);
  }

  // 迁移 Timeline
  const timeline = await readJsonFile<any[]>('timeline.json');
  if (timeline && timeline.length > 0) {
    for (const t of timeline) {
      await prisma.timelineEntry.upsert({
        where: { id: t.id },
        update: {
          title: t.title,
          organization: t.organization,
          startDate: t.startDate,
          endDate: t.endDate,
          description: t.description,
        },
        create: {
          id: t.id,
          title: t.title,
          organization: t.organization,
          startDate: t.startDate,
          endDate: t.endDate,
          description: t.description,
        },
      });
    }
    console.log(`✓ Timeline 数据已迁移 (${timeline.length} 条)`);
  }

  // 迁移 Blogs
  const blogs = await readJsonFile<any[]>('blogs.json');
  if (blogs && blogs.length > 0) {
    for (const b of blogs) {
      await prisma.blog.upsert({
        where: { id: b.id },
        update: {
          title: b.title,
          content: b.content,
          summary: b.summary || '',
          tags: toJsonArray(b.tags || []),
          coverImage: b.coverImage || '',
          isPublished: b.isPublished ?? true,
        },
        create: {
          id: b.id,
          title: b.title,
          content: b.content,
          summary: b.summary || '',
          tags: toJsonArray(b.tags || []),
          coverImage: b.coverImage || '',
          isPublished: b.isPublished ?? true,
          createdAt: b.createdAt ? new Date(b.createdAt) : undefined,
          updatedAt: b.updatedAt ? new Date(b.updatedAt) : undefined,
        },
      });
    }
    console.log(`✓ Blogs 数据已迁移 (${blogs.length} 条)`);
  }

  // 迁移 Messages
  const messages = await readJsonFile<any[]>('messages.json');
  if (messages && messages.length > 0) {
    for (const m of messages) {
      await prisma.message.upsert({
        where: { id: m.id },
        update: {
          name: m.name,
          contact: m.contact,
          content: m.content,
        },
        create: {
          id: m.id,
          name: m.name,
          contact: m.contact,
          content: m.content,
          timestamp: m.timestamp ? new Date(m.timestamp) : undefined,
        },
      });
    }
    console.log(`✓ Messages 数据已迁移 (${messages.length} 条)`);
  }

  // 迁移 Wallpapers
  const wallpapers = await readJsonFile<any[]>('wallpapers.json');
  if (wallpapers && wallpapers.length > 0) {
    for (const w of wallpapers) {
      await prisma.wallpaper.upsert({
        where: { id: w.id },
        update: {
          title: w.title,
          description: w.description || '',
          url: w.url,
          thumbnail: w.thumbnail || '',
          category: w.category || '',
          isActive: w.isActive ?? true,
        },
        create: {
          id: w.id,
          title: w.title,
          description: w.description || '',
          url: w.url,
          thumbnail: w.thumbnail || '',
          category: w.category || '',
          isActive: w.isActive ?? true,
          createdAt: w.createdAt ? new Date(w.createdAt) : undefined,
        },
      });
    }
    console.log(`✓ Wallpapers 数据已迁移 (${wallpapers.length} 条)`);
  }

  // 迁移 Social Links
  const social = await readJsonFile<any[]>('social.json');
  if (social && social.length > 0) {
    await prisma.socialLink.deleteMany();
    await prisma.socialLink.createMany({
      data: social.map((s, index) => ({
        platform: s.platform,
        icon: s.icon,
        url: s.url,
        order: index,
      })),
    });
    console.log(`✓ Social Links 数据已迁移 (${social.length} 条)`);
  }

  console.log('\n数据迁移完成！');
}

main()
  .catch((e) => {
    console.error('迁移失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
