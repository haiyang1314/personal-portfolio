import { About, Project, TimelineEntry, SocialLink, Message, Wallpaper, Blog } from '@/types';
import { prisma } from './prisma';

// 辅助函数：解析 JSON 数组字符串
function parseJsonArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// 辅助函数：将数组转为 JSON 字符串
function toJsonArray(arr: string[]): string {
  return JSON.stringify(arr);
}

// 辅助函数：About 字段转换（数据库 → 类型）
function aboutToType(row: any): About {
  return {
    name: row.name,
    motto: row.motto || '',
    headline: row.headline,
    avatarUrl: row.avatarUrl || '',
    bio: row.bio,
    skills: parseJsonArray(row.skills),
  };
}

// 辅助函数：Project 字段转换（数据库 → 类型）
function projectToType(row: any): Project {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    tags: parseJsonArray(row.tags),
    imageUrl: row.imageUrl || '',
    liveUrl: row.liveUrl || '',
    githubUrl: row.githubUrl || '',
    contributors: parseJsonArray(row.contributors),
  };
}

// 辅助函数：TimelineEntry 字段转换（数据库 → 类型）
function timelineToType(row: any): TimelineEntry {
  return {
    id: row.id,
    title: row.title,
    organization: row.organization,
    startDate: row.startDate,
    endDate: row.endDate,
    description: row.description,
  };
}

// 辅助函数：Blog 字段转换（数据库 → 类型）
function blogToType(row: any): Blog {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    summary: row.summary || '',
    tags: parseJsonArray(row.tags),
    coverImage: row.coverImage || '',
    isPublished: row.isPublished,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

// 辅助函数：Message 字段转换（数据库 → 类型）
function messageToType(row: any): Message {
  return {
    id: row.id,
    name: row.name,
    contact: row.contact,
    content: row.content,
    timestamp: row.timestamp.toISOString(),
  };
}

// 辅助函数：Wallpaper 字段转换（数据库 → 类型）
function wallpaperToType(row: any): Wallpaper {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    url: row.url,
    thumbnail: row.thumbnail || '',
    category: row.category || '',
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
  };
}

// 辅助函数：SocialLink 字段转换（数据库 → 类型）
function socialLinkToType(row: any): SocialLink {
  return {
    platform: row.platform,
    icon: row.icon,
    url: row.url,
  };
}

export const dataService = {
  // ==================== About ====================
  async getAbout(): Promise<About> {
    const row = await prisma.about.findUnique({ where: { id: 1 } });
    if (!row) {
      // 数据库为空，返回默认数据（不写入数据库）
      return {
        name: '张三',
        motto: '代码改变世界',
        headline: '热爱编程，用代码创造有价值的数字产品',
        avatarUrl: '',
        bio: '热爱编程，专注于 Web 开发技术，喜欢创造有影响力的数字产品。',
        skills: ['React', 'TypeScript', 'Node.js', 'Next.js', 'Tailwind CSS'],
      };
    }
    return aboutToType(row);
  },

  async updateAbout(data: About): Promise<About> {
    await prisma.about.upsert({
      where: { id: 1 },
      update: {
        name: data.name,
        motto: data.motto,
        headline: data.headline,
        avatarUrl: data.avatarUrl,
        bio: data.bio,
        skills: toJsonArray(data.skills),
      },
      create: {
        id: 1,
        name: data.name,
        motto: data.motto,
        headline: data.headline,
        avatarUrl: data.avatarUrl,
        bio: data.bio,
        skills: toJsonArray(data.skills),
      },
    });
    return data;
  },

  // ==================== Projects ====================
  async getProjects(): Promise<Project[]> {
    const rows = await prisma.project.findMany({ orderBy: { createdAt: 'desc' } });
    return rows.map(projectToType);
  },

  async addProject(project: Omit<Project, 'id'>): Promise<Project> {
    const row = await prisma.project.create({
      data: {
        title: project.title,
        description: project.description,
        tags: toJsonArray(project.tags),
        imageUrl: project.imageUrl,
        liveUrl: project.liveUrl,
        githubUrl: project.githubUrl,
        contributors: toJsonArray(project.contributors),
      },
    });
    return projectToType(row);
  },

  async updateProject(id: string, project: Partial<Project>): Promise<Project | null> {
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return null;

    const updateData: any = {};
    if (project.title !== undefined) updateData.title = project.title;
    if (project.description !== undefined) updateData.description = project.description;
    if (project.tags !== undefined) updateData.tags = toJsonArray(project.tags);
    if (project.imageUrl !== undefined) updateData.imageUrl = project.imageUrl;
    if (project.liveUrl !== undefined) updateData.liveUrl = project.liveUrl;
    if (project.githubUrl !== undefined) updateData.githubUrl = project.githubUrl;
    if (project.contributors !== undefined) updateData.contributors = toJsonArray(project.contributors);

    const row = await prisma.project.update({ where: { id }, data: updateData });
    return projectToType(row);
  },

  async deleteProject(id: string): Promise<boolean> {
    try {
      await prisma.project.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  },

  // ==================== Timeline ====================
  async getTimeline(): Promise<TimelineEntry[]> {
    const rows = await prisma.timelineEntry.findMany({ orderBy: { startDate: 'desc' } });
    return rows.map(timelineToType);
  },

  async addTimelineEntry(entry: Omit<TimelineEntry, 'id'>): Promise<TimelineEntry> {
    const row = await prisma.timelineEntry.create({
      data: {
        title: entry.title,
        organization: entry.organization,
        startDate: entry.startDate,
        endDate: entry.endDate,
        description: entry.description,
      },
    });
    return timelineToType(row);
  },

  async updateTimelineEntry(id: string, entry: Partial<TimelineEntry>): Promise<TimelineEntry | null> {
    const existing = await prisma.timelineEntry.findUnique({ where: { id } });
    if (!existing) return null;

    const updateData: any = {};
    if (entry.title !== undefined) updateData.title = entry.title;
    if (entry.organization !== undefined) updateData.organization = entry.organization;
    if (entry.startDate !== undefined) updateData.startDate = entry.startDate;
    if (entry.endDate !== undefined) updateData.endDate = entry.endDate;
    if (entry.description !== undefined) updateData.description = entry.description;

    const row = await prisma.timelineEntry.update({ where: { id }, data: updateData });
    return timelineToType(row);
  },

  async deleteTimelineEntry(id: string): Promise<boolean> {
    try {
      await prisma.timelineEntry.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  },

  // ==================== Social Links ====================
  async getSocialLinks(): Promise<SocialLink[]> {
    const rows = await prisma.socialLink.findMany({ orderBy: { order: 'asc' } });
    return rows.map(socialLinkToType);
  },

  async updateSocialLinks(links: SocialLink[]): Promise<SocialLink[]> {
    // 删除所有旧数据，重新插入
    await prisma.socialLink.deleteMany();
    await prisma.socialLink.createMany({
      data: links.map((link, index) => ({
        platform: link.platform,
        icon: link.icon,
        url: link.url,
        order: index,
      })),
    });
    return links;
  },

  // ==================== Messages ====================
  async getMessages(): Promise<Message[]> {
    const rows = await prisma.message.findMany({ orderBy: { timestamp: 'desc' } });
    return rows.map(messageToType);
  },

  async addMessage(name: string, contact: string, content: string): Promise<Message> {
    const row = await prisma.message.create({
      data: { name, contact, content },
    });
    return messageToType(row);
  },

  async deleteMessage(id: string): Promise<boolean> {
    try {
      await prisma.message.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  },

  async clearMessages(): Promise<void> {
    await prisma.message.deleteMany();
  },

  // ==================== Wallpapers ====================
  async getWallpapers(): Promise<Wallpaper[]> {
    const rows = await prisma.wallpaper.findMany({ orderBy: { createdAt: 'desc' } });
    return rows.map(wallpaperToType);
  },

  async getActiveWallpaper(): Promise<Wallpaper | null> {
    const active = await prisma.wallpaper.findMany({ where: { isActive: true } });
    if (active.length === 0) return null;
    return wallpaperToType(active[Math.floor(Math.random() * active.length)]);
  },

  async addWallpaper(wallpaper: Omit<Wallpaper, 'id' | 'createdAt'>): Promise<Wallpaper> {
    const row = await prisma.wallpaper.create({
      data: {
        title: wallpaper.title,
        description: wallpaper.description,
        url: wallpaper.url,
        thumbnail: wallpaper.thumbnail,
        category: wallpaper.category,
        isActive: wallpaper.isActive,
      },
    });
    return wallpaperToType(row);
  },

  async updateWallpaper(id: string, wallpaper: Partial<Wallpaper>): Promise<Wallpaper | null> {
    const existing = await prisma.wallpaper.findUnique({ where: { id } });
    if (!existing) return null;

    // 如果要激活此壁纸，先禁用其他所有壁纸（互斥）
    if (wallpaper.isActive === true) {
      await prisma.wallpaper.updateMany({
        where: { id: { not: id } },
        data: { isActive: false },
      });
    }

    const updateData: any = {};
    if (wallpaper.title !== undefined) updateData.title = wallpaper.title;
    if (wallpaper.description !== undefined) updateData.description = wallpaper.description;
    if (wallpaper.url !== undefined) updateData.url = wallpaper.url;
    if (wallpaper.thumbnail !== undefined) updateData.thumbnail = wallpaper.thumbnail;
    if (wallpaper.category !== undefined) updateData.category = wallpaper.category;
    if (wallpaper.isActive !== undefined) updateData.isActive = wallpaper.isActive;

    const row = await prisma.wallpaper.update({ where: { id }, data: updateData });
    return wallpaperToType(row);
  },

  async deleteWallpaper(id: string): Promise<boolean> {
    try {
      await prisma.wallpaper.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  },

  // ==================== Blogs ====================
  async getBlogs(): Promise<Blog[]> {
    const rows = await prisma.blog.findMany({ orderBy: { createdAt: 'desc' } });
    return rows.map(blogToType);
  },

  async getPublishedBlogs(): Promise<Blog[]> {
    const rows = await prisma.blog.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(blogToType);
  },

  async getBlogById(id: string): Promise<Blog | null> {
    const row = await prisma.blog.findUnique({ where: { id } });
    return row ? blogToType(row) : null;
  },

  async addBlog(blog: Omit<Blog, 'id' | 'createdAt' | 'updatedAt'>): Promise<Blog> {
    const row = await prisma.blog.create({
      data: {
        title: blog.title,
        content: blog.content,
        summary: blog.summary,
        tags: toJsonArray(blog.tags),
        coverImage: blog.coverImage,
        isPublished: blog.isPublished,
      },
    });
    return blogToType(row);
  },

  async updateBlog(id: string, blog: Partial<Blog>): Promise<Blog | null> {
    const existing = await prisma.blog.findUnique({ where: { id } });
    if (!existing) return null;

    const updateData: any = {};
    if (blog.title !== undefined) updateData.title = blog.title;
    if (blog.content !== undefined) updateData.content = blog.content;
    if (blog.summary !== undefined) updateData.summary = blog.summary;
    if (blog.tags !== undefined) updateData.tags = toJsonArray(blog.tags);
    if (blog.coverImage !== undefined) updateData.coverImage = blog.coverImage;
    if (blog.isPublished !== undefined) updateData.isPublished = blog.isPublished;

    const row = await prisma.blog.update({ where: { id }, data: updateData });
    return blogToType(row);
  },

  async deleteBlog(id: string): Promise<boolean> {
    try {
      await prisma.blog.delete({ where: { id } });
      return true;
    } catch {
      return false;
    }
  },
};
