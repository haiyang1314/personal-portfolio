"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, FileText, Upload } from "lucide-react";
import { Blog } from "@/types";

export function BlogsTable() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [previewContent, setPreviewContent] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const router = useRouter();

  const loadBlogs = async () => {
    const res = await fetch("/api/blogs");
    const data = await res.json();
    setBlogs(data);
    setLoading(false);
  };

  useEffect(() => {
    loadBlogs();
  }, []);

  const handleSave = async (blog: Omit<Blog, "id" | "createdAt" | "updatedAt">) => {
    if (editingBlog) {
      await fetch(`/api/blogs/${editingBlog.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(blog),
      });
    } else {
      await fetch("/api/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(blog),
      });
    }
    setIsDialogOpen(false);
    setEditingBlog(null);
    loadBlogs();
    router.refresh(); // 清除客户端路由缓存
  };

  const handleDelete = async (id: string) => {
    if (confirm("确定要删除这篇博客吗？")) {
      await fetch(`/api/blogs/${id}`, { method: "DELETE" });
      loadBlogs();
      router.refresh(); // 清除客户端路由缓存
    }
  };

  return (
    <Card className="glass border-white/20 dark:border-white/10">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-foreground text-shadow">博客管理</CardTitle>
          <CardDescription className="text-foreground/70 dark:text-foreground/80 text-shadow">管理你的博客文章，支持Markdown格式</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="glass" onClick={() => setEditingBlog(null)}>
              <Plus className="h-4 w-4 mr-2" />
              添加博客
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBlog ? "编辑博客" : "添加博客"}</DialogTitle>
            </DialogHeader>
            <BlogForm
              blog={editingBlog}
              onSave={handleSave}
              onCancel={() => {
                setIsDialogOpen(false);
                setEditingBlog(null);
              }}
              onPreview={(content) => {
                setPreviewContent(content);
                setShowPreview(true);
              }}
            />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-foreground/60">加载中...</div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-8 text-foreground/60">
            <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>暂无博客文章，点击上方按钮添加</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/20 dark:border-white/10">
                <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">标题</TableHead>
                <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">标签</TableHead>
                <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">状态</TableHead>
                <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">创建时间</TableHead>
                <TableHead className="text-right text-gray-700 dark:text-gray-200 font-semibold">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {blogs.map((blog) => (
                <TableRow key={blog.id} className="border-white/20 dark:border-white/10">
                  <TableCell className="font-medium text-foreground">{blog.title}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {blog.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={blog.isPublished ? "default" : "secondary"}>
                      {blog.isPublished ? "已发布" : "草稿"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-foreground/60">
                    {new Date(blog.createdAt).toLocaleDateString("zh-CN")}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditingBlog(blog);
                        setIsDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(blog.id)}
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

      {/* Markdown预览对话框 */}
      {showPreview && (
        <Dialog open={showPreview} onOpenChange={setShowPreview}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Markdown 预览</DialogTitle>
            </DialogHeader>
            <div
              className="prose prose-sm max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: previewContent }}
            />
          </DialogContent>
        </Dialog>
      )}
    </Card>
  );
}

function BlogForm({
  blog,
  onSave,
  onCancel,
  onPreview,
}: {
  blog: Blog | null;
  onSave: (blog: Omit<Blog, "id" | "createdAt" | "updatedAt">) => void;
  onCancel: () => void;
  onPreview: (content: string) => void;
}) {
  const [title, setTitle] = useState(blog?.title || "");
  const [content, setContent] = useState(blog?.content || "");
  const [summary, setSummary] = useState(blog?.summary || "");
  const [tags, setTags] = useState(blog?.tags.join(", ") || "");
  const [coverImage, setCoverImage] = useState(blog?.coverImage || "");
  const [isPublished, setIsPublished] = useState(blog?.isPublished ?? true);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".md") && !file.name.endsWith(".markdown")) {
      alert("请选择 Markdown 文件（.md 或 .markdown）");
      return;
    }

    setImporting(true);
    try {
      const text = await file.text();
      // 尝试从文件名提取标题
      const filename = file.name.replace(/\.(md|markdown)$/, "");
      if (!title) {
        setTitle(filename);
      }
      setContent(text);
      // 自动生成摘要
      if (!summary) {
        const plainText = text.replace(/[#*\[\]()`]/g, "").replace(/\n+/g, " ").trim();
        setSummary(plainText.slice(0, 200));
      }
    } catch {
      alert("文件读取失败");
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      content,
      summary: summary || content.slice(0, 200).replace(/[#*\n]/g, " ").trim(),
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      coverImage,
      isPublished,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Input
          ref={fileInputRef}
          type="file"
          accept=".md,.markdown"
          onChange={handleFileImport}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileInputRef.current?.click()}
          disabled={importing}
        >
          <Upload className="h-4 w-4 mr-2" />
          {importing ? "导入中..." : "导入 Markdown 文件"}
        </Button>
        <span className="text-xs text-foreground/60">支持 .md 和 .markdown 格式</span>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title" className="text-foreground">标题</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="博客标题"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content" className="text-foreground">内容（Markdown 格式）</Label>
        <Textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="# 标题&#10;&#10;正文内容..."
          rows={15}
          required
          className="font-mono text-sm"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary" className="text-foreground">摘要（可选，不填则自动生成）</Label>
        <Textarea
          id="summary"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="文章摘要..."
          rows={2}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="tags" className="text-foreground">标签（逗号分隔）</Label>
          <Input
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="前端, React, Next.js"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="coverImage" className="text-foreground">封面图片 URL（可选）</Label>
          <Input
            id="coverImage"
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isPublished"
          checked={isPublished}
          onChange={(e) => setIsPublished(e.target.checked)}
          className="rounded"
        />
        <Label htmlFor="isPublished" className="cursor-pointer text-foreground">发布文章</Label>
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
