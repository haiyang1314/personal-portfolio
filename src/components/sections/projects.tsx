"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { ProjectFilter } from "@/components/ui/project-filter";
import { ExternalLink, Github, Users } from "lucide-react";
import { Project } from "@/types";

interface ProjectsProps {
  projects: Project[];
}

export function Projects({ projects }: ProjectsProps) {
  const [activeTag, setActiveTag] = useState("all");

  const allTags = Array.from(new Set(projects.flatMap((p) => p.tags)));
  const filteredProjects =
    activeTag === "all"
      ? projects
      : projects.filter((p) => p.tags.includes(activeTag));

  return (
    <section className="container py-8 sm:py-12 md:py-20 pb-24 md:pb-12">
      <div className="px-4">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4 text-foreground">项目展示</h2>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <ProjectFilter tags={allTags} activeTag={activeTag} onTagChange={setActiveTag} />
        </ScrollReveal>
      </div>

      <div className="grid gap-3 sm:gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 px-4">
        {filteredProjects.length === 0 ? (
          <div className="col-span-full py-12 text-center text-foreground/60 dark:text-muted-foreground">
            <p className="text-lg mb-2">暂无此类项目</p>
            <p className="text-sm">请尝试选择其他标签</p>
          </div>
        ) : (
          filteredProjects.map((project, index) => (
            <ScrollReveal key={project.id} delay={index * 0.1}>
              <Card className="flex flex-col h-full glass hover:shadow-lg transition-shadow duration-300 border-white/20 dark:border-white/10 overflow-hidden">
                {project.imageUrl && (
                  <div className="aspect-video overflow-hidden rounded-t-lg">
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <CardHeader className="p-4 sm:p-5 md:p-6">
                  <CardTitle className="text-base sm:text-lg md:text-xl text-gray-900 dark:text-white text-shadow">{project.title}</CardTitle>
                  <CardDescription className="text-xs sm:text-sm md:text-base line-clamp-2 text-gray-700 dark:text-gray-200 text-shadow">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col p-4 sm:p-5 md:p-6 pt-0 sm:pt-0">
                  <div className="flex flex-wrap gap-1.5 sm:gap-2 md:gap-2.5 mb-3 sm:mb-4">
                    {project.tags.map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px] sm:text-xs md:text-sm border-white/20 dark:border-white/10 text-foreground/80 dark:text-foreground">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  {/* 贡献者 */}
                  {project.contributors && project.contributors.length > 0 && (
                    <div className="mb-3 sm:mb-4">
                      <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-foreground/70 dark:text-muted-foreground text-shadow">
                        <Users className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        <span className="font-medium">贡献者:</span>
                      </div>
                      <div className="flex flex-wrap gap-1 sm:gap-1.5 mt-1">
                        {project.contributors.map((contributor, i) => (
                          <Badge key={i} variant="secondary" className="text-[10px] sm:text-xs text-shadow">
                            @{contributor}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap gap-2 sm:gap-2.5">
                    {project.liveUrl && (
                      <Button variant="glass" size="sm" asChild className="text-xs sm:text-sm md:text-base">
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 mr-1.5 sm:mr-2" />
                          预览
                        </a>
                      </Button>
                    )}
                    {project.githubUrl && (
                      <Button variant="glass" size="sm" asChild className="text-xs sm:text-sm md:text-base">
                        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                          <Github className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 mr-1.5 sm:mr-2" />
                          源码
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </ScrollReveal>
          ))
        )}
      </div>
    </section>
  );
}
