"use client";

import { useEffect, useState } from "react";
import { marked } from "marked";

interface MarkdownContentProps {
  content: string;
}

// 配置marked
marked.setOptions({
  gfm: true,
  breaks: true,
});

export function MarkdownContent({ content }: MarkdownContentProps) {
  const [html, setHtml] = useState("");

  useEffect(() => {
    const rendered = marked.parse(content) as string;
    setHtml(rendered);
  }, [content]);

  return (
    <div
      className="prose prose-sm sm:prose-base max-w-none dark:prose-invert
        prose-headings:text-foreground prose-headings:text-shadow prose-p:text-foreground/80 dark:prose-p:text-foreground/70 prose-p:text-shadow
        prose-a:text-primary hover:prose-a:text-primary/80
        prose-strong:text-foreground prose-strong:text-shadow
        prose-code:text-primary prose-code:bg-foreground/5 dark:prose-code:bg-foreground/10 prose-code:px-1 prose-code:py-0.5 prose-code:rounded
        prose-pre:bg-foreground/5 dark:prose-pre:bg-foreground/10 prose-pre:border prose-pre:border-white/20 dark:prose-pre:border-white/10
        prose-blockquote:border-primary/30 prose-blockquote:text-foreground/60 dark:prose-blockquote:text-foreground/50 prose-blockquote:text-shadow
        prose-img:rounded-lg prose-img:border prose-img:border-white/20 dark:prose-img:border-white/10
        prose-hr:border-white/20 dark:prose-hr:border-white/10"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
