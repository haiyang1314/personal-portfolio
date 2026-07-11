"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { BlogFilter } from "@/components/ui/blog-filter";
import { Calendar, Tag } from "lucide-react";
import { Blog } from "@/types";

interface BlogListProps {
  blogs: Blog[];
}

export function BlogList({ blogs }: BlogListProps) {
  const [activeTag, setActiveTag] = useState("all");

  const allTags = Array.from(new Set(blogs.flatMap((b) => b.tags)));
  const filteredBlogs =
    activeTag === "all"
      ? blogs
      : blogs.filter((b) => b.tags.includes(activeTag));

  return (
    <section className="container py-8 sm:py-12 md:py-20 pb-24 md:pb-12">
      <div className="px-4">
        <ScrollReveal>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-2 text-gray-900 dark:text-white text-shadow-strong">博客</h1>
          <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mb-6 sm:mb-8 text-shadow">记录技术思考与实践</p>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <BlogFilter tags={allTags} activeTag={activeTag} onTagChange={setActiveTag} />
        </ScrollReveal>

        {filteredBlogs.length === 0 ? (
          <ScrollReveal delay={0.1}>
            <div className="text-center py-16 text-foreground/60">
              <p className="text-lg">暂无博客文章</p>
              <p className="text-sm mt-2">请尝试选择其他标签</p>
            </div>
          </ScrollReveal>
        ) : (
          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBlogs.map((blog, index) => (
              <ScrollReveal key={blog.id} delay={index * 0.1}>
                <Link href={`/blog/${blog.id}`}>
                  <article className="group h-full glass rounded-xl border border-white/20 dark:border-white/10 p-5 sm:p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden">
                    {blog.coverImage && (
                      <div className="aspect-video rounded-lg overflow-hidden mb-4 sm:mb-5">
                        <img
                          src={blog.coverImage}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}

                    <h2 className="text-lg sm:text-xl md:text-2xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2 text-shadow">
                      {blog.title}
                    </h2>

                    <p className="text-sm sm:text-base text-foreground/60 dark:text-muted-foreground mb-4 sm:mb-5 line-clamp-3 text-shadow">
                      {blog.summary}
                    </p>

                    <div className="mt-auto">
                      <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                        {blog.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs sm:text-sm text-shadow">
                            <Tag className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1" />
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      <div className="flex items-center text-xs sm:text-sm text-foreground/50 dark:text-muted-foreground text-shadow">
                        <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1.5" />
                        {new Date(blog.createdAt).toLocaleDateString("zh-CN", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </div>
                    </div>
                  </article>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
