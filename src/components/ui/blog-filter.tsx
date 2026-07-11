"use client";

import { Badge } from "@/components/ui/badge";

interface BlogFilterProps {
  tags: string[];
  activeTag: string;
  onTagChange: (tag: string) => void;
}

export function BlogFilter({ tags, activeTag, onTagChange }: BlogFilterProps) {
  return (
    <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-6">
      <Badge
        variant={activeTag === "all" ? "glass" : "secondary"}
        className="cursor-pointer hover:scale-105 active:scale-95 transition-transform border-white/20 dark:border-white/10 px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm text-shadow"
        role="button"
        aria-pressed={activeTag === "all"}
        onClick={() => onTagChange("all")}
      >
        全部
      </Badge>
      {tags.map((tag) => (
        <Badge
          key={tag}
          variant={activeTag === tag ? "glass" : "secondary"}
          className="cursor-pointer hover:scale-105 active:scale-95 transition-transform border-white/20 dark:border-white/10 px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs sm:text-sm text-shadow"
          role="button"
          aria-pressed={activeTag === tag}
          onClick={() => onTagChange(tag)}
        >
          {tag}
        </Badge>
      ))}
    </div>
  );
}
