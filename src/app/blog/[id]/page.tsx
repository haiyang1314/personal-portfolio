import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { dataService } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import { MarkdownContent } from "@/components/sections/markdown-content";

export const dynamic = 'force-dynamic';

interface BlogPostProps {
  params: { id: string };
}

export async function generateMetadata({ params }: BlogPostProps): Promise<Metadata> {
  const blog = await dataService.getBlogById(params.id);
  if (!blog) {
    return { title: "博客不存在" };
  }
  return {
    title: `${blog.title} - 紫阳作品集`,
    description: blog.summary,
  };
}

export default async function BlogPost({ params }: BlogPostProps) {
  const blog = await dataService.getBlogById(params.id);

  if (!blog || !blog.isPublished) {
    notFound();
  }

  return (
    <section className="container py-8 sm:py-12 md:py-20 pb-24 md:pb-12">
      <div className="max-w-3xl mx-auto px-4">
        {/* 返回按钮 */}
        <Link href="/blog">
          <Button variant="ghost" className="mb-6 -ml-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回博客列表
          </Button>
        </Link>

        {/* 文章头部 */}
        <header className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-3 sm:mb-4 text-foreground text-shadow-strong">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-foreground/60 dark:text-muted-foreground text-shadow">
            <div className="flex items-center">
              <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1" />
              {new Date(blog.createdAt).toLocaleDateString("zh-CN", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>

            {blog.tags.length > 0 && (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Tag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <div className="flex flex-wrap gap-1">
                  {blog.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-[10px] sm:text-xs text-shadow">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* 封面图片 */}
        {blog.coverImage && (
          <div className="aspect-video rounded-xl overflow-hidden mb-6 sm:mb-8 glass border border-white/20 dark:border-white/10">
            <img
              src={blog.coverImage}
              alt={blog.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* 文章内容 */}
        <article className="glass rounded-xl border border-white/20 dark:border-white/10 p-5 sm:p-6 md:p-8 overflow-hidden">
          <MarkdownContent content={blog.content} />
        </article>

        {/* 底部导航 */}
        <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-white/20 dark:border-white/10">
          <Link href="/blog">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回博客列表
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
