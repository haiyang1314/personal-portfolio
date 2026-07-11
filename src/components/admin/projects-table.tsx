"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Project } from "@/types";

export function ProjectsTable() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const loadProjects = async () => {
    const res = await fetch("/api/projects");
    const data = await res.json();
    setProjects(data);
    setLoading(false);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleSave = async (project: Omit<Project, "id">) => {
    if (editingProject) {
      await fetch(`/api/projects/${editingProject.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(project),
      });
    } else {
      await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(project),
      });
    }
    setIsDialogOpen(false);
    setEditingProject(null);
    loadProjects();
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm("确定要删除这个项目吗？")) {
      await fetch(`/api/projects/${id}`, { method: "DELETE" });
      loadProjects();
      router.refresh();
    }
  };

  return (
    <Card className="glass border-white/20 dark:border-white/10">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-foreground text-shadow">项目管理</CardTitle>
          <CardDescription className="text-foreground/70 dark:text-foreground/80 text-shadow">管理你的项目展示</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingProject(null)}>
              <Plus className="h-4 w-4 mr-2" />
              添加项目
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingProject ? "编辑项目" : "添加项目"}</DialogTitle>
            </DialogHeader>
            <ProjectForm
              project={editingProject}
              onSave={handleSave}
              onCancel={() => {
                setIsDialogOpen(false);
                setEditingProject(null);
              }}
            />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div>加载中...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">标题</TableHead>
                <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">描述</TableHead>
                <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">技术栈</TableHead>
                <TableHead className="text-right text-gray-700 dark:text-gray-200 font-semibold">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((project) => (
                <TableRow key={project.id}>
                  <TableCell className="font-medium">{project.title}</TableCell>
                  <TableCell className="max-w-[200px] truncate">{project.description}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {project.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {project.tags.length > 3 && (
                        <Badge variant="secondary" className="text-xs">
                          +{project.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditingProject(project);
                        setIsDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(project.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

function ProjectForm({
  project,
  onSave,
  onCancel,
}: {
  project: Project | null;
  onSave: (project: Omit<Project, "id">) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(project?.title || "");
  const [description, setDescription] = useState(project?.description || "");
  const [tags, setTags] = useState(project?.tags.join(", ") || "");
  const [imageUrl, setImageUrl] = useState(project?.imageUrl || "");
  const [liveUrl, setLiveUrl] = useState(project?.liveUrl || "");
  const [githubUrl, setGithubUrl] = useState(project?.githubUrl || "");
  const [contributors, setContributors] = useState(project?.contributors?.join(", ") || "");
  const [newContributor, setNewContributor] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      description,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      imageUrl,
      liveUrl,
      githubUrl,
      contributors: contributors.split(",").map((c) => c.trim()).filter(Boolean),
    });
  };

  const addContributor = () => {
    if (newContributor.trim()) {
      const currentContributors = contributors ? contributors.split(",").map(c => c.trim()).filter(Boolean) : [];
      if (!currentContributors.includes(newContributor.trim())) {
        setContributors([...currentContributors, newContributor.trim()].join(", "));
      }
      setNewContributor("");
    }
  };

  const removeContributor = (contributor: string) => {
    const currentContributors = contributors.split(",").map(c => c.trim()).filter(Boolean);
    setContributors(currentContributors.filter(c => c !== contributor).join(", "));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">标题</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tags">技术栈（逗号分隔）</Label>
          <Input
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="React, TypeScript, Next.js"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">描述</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="imageUrl">图片 URL</Label>
        <Input
          id="imageUrl"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="liveUrl">预览链接</Label>
          <Input
            id="liveUrl"
            value={liveUrl}
            onChange={(e) => setLiveUrl(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="githubUrl">GitHub 链接</Label>
          <Input
            id="githubUrl"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
          />
        </div>
      </div>

      {/* 贡献者 */}
      <div className="space-y-2">
        <Label>贡献者</Label>
        {contributors && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {contributors.split(",").map((c) => c.trim()).filter(Boolean).map((contributor, i) => (
              <Badge key={i} variant="secondary" className="gap-1 text-xs">
                @{contributor}
                <button
                  type="button"
                  onClick={() => removeContributor(contributor)}
                  className="ml-1 hover:text-destructive"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        )}
        <div className="flex gap-2">
          <Input
            value={newContributor}
            onChange={(e) => setNewContributor(e.target.value)}
            placeholder="添加贡献者（输入用户名）"
            onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addContributor())}
          />
          <Button type="button" variant="outline" onClick={addContributor}>
            添加
          </Button>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          取消
        </Button>
        <Button type="submit">保存</Button>
      </div>
    </form>
  );
}
