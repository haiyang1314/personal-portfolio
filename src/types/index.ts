import { z } from 'zod';

export const AboutSchema = z.object({
  name: z.string().min(1),
  motto: z.string().optional().default(''),
  headline: z.string(),
  avatarUrl: z.string().refine(
    val => val === '' || val.startsWith('/') || z.string().url().safeParse(val).success,
    {
      message: '必须是有效 URL、相对路径或空字符串',
    }
  ),
  bio: z.string(),
  skills: z.array(z.string()),
});

export const ProjectInputSchema = z.object({
  title: z.string().min(1, '标题不能为空'),
  description: z.string(),
  tags: z.array(z.string()),
  imageUrl: z.string().refine(val => val === '' || z.string().url().safeParse(val).success, {
    message: '必须是有效 URL 或空字符串',
  }),
  liveUrl: z.string().refine(val => val === '' || z.string().url().safeParse(val).success, {
    message: '必须是有效 URL 或空字符串',
  }),
  githubUrl: z.string().refine(val => val === '' || z.string().url().safeParse(val).success, {
    message: '必须是有效 URL 或空字符串',
  }),
  contributors: z.array(z.string()).optional().default([]),
});

export const TimelineEntryInputSchema = z.object({
  title: z.string().min(1, '标题不能为空'),
  organization: z.string().min(1, '组织不能为空'),
  startDate: z.string().min(1, '开始日期不能为空'),
  endDate: z.string().nullable(),
  description: z.string(),
});

export const SocialLinkSchema = z.object({
  platform: z.string().min(1),
  icon: z.string(),
  url: z.string().refine(val => val === '' || z.string().url().safeParse(val).success, {
    message: '必须是有效 URL 或空字符串',
  }),
});

export const SocialLinksSchema = z.array(SocialLinkSchema);

// ===== TypeScript interfaces (兼容现有代码) =====

export interface About {
  name: string;
  motto: string;
  headline: string;
  avatarUrl: string;
  bio: string;
  skills: string[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  liveUrl: string;
  githubUrl: string;
  contributors: string[];
}

export interface TimelineEntry {
  id: string;
  title: string;
  organization: string;
  startDate: string;
  endDate: string | null;
  description: string;
}

export interface SocialLink {
  platform: string;
  icon: string;
  url: string;
}

export const MessageInputSchema = z.object({
  name: z.string().min(1, '姓名不能为空'),
  contact: z.string().min(1, '联系方式不能为空'),
  message: z.string().min(1, '消息不能为空'),
});

export interface Message {
  id: string;
  name: string;
  contact: string;
  content: string;
  timestamp: string;
}

export interface Session {
  isLoggedIn: boolean;
  loginAt?: number; // 登录时间戳
}

export const WallpaperSchema = z.object({
  title: z.string().min(1, '标题不能为空'),
  description: z.string().optional(),
  url: z.string().refine(
    val => val === '' || val.startsWith('/') || z.string().url().safeParse(val).success,
    {
      message: '必须是有效 URL、相对路径或空字符串',
    }
  ),
  thumbnail: z.string().optional(),
  category: z.string().optional(),
  isActive: z.boolean().default(true),
});

export interface Wallpaper {
  id: string;
  title: string;
  description: string;
  url: string;
  thumbnail: string;
  category: string;
  isActive: boolean;
  createdAt: string;
}

export const BlogInputSchema = z.object({
  title: z.string().min(1, '标题不能为空'),
  content: z.string().min(1, '内容不能为空'),
  summary: z.string().optional(),
  tags: z.array(z.string()).optional(),
  coverImage: z.string().optional(),
  isPublished: z.boolean().default(true),
});

export interface Blog {
  id: string;
  title: string;
  content: string;
  summary: string;
  tags: string[];
  coverImage: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}
