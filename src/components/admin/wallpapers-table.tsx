"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Upload, Image, ExternalLink } from "lucide-react";
import { Wallpaper } from "@/types";

export function WallpapersTable() {
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingWallpaper, setEditingWallpaper] = useState<Wallpaper | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();

  const loadWallpapers = async () => {
    const res = await fetch("/api/wallpapers");
    const data = await res.json();
    setWallpapers(data);
    setLoading(false);
  };

  useEffect(() => {
    loadWallpapers();
  }, []);

  const handleSave = async (wallpaper: Omit<Wallpaper, "id" | "createdAt">) => {
    try {
      let res;
      if (editingWallpaper) {
        res = await fetch(`/api/wallpapers/${editingWallpaper.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(wallpaper),
        });
      } else {
        res = await fetch("/api/wallpapers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(wallpaper),
        });
      }
      
      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.error || "保存壁纸失败");
        return;
      }
      
      setIsDialogOpen(false);
      setEditingWallpaper(null);
      loadWallpapers();
      window.dispatchEvent(new Event("wallpaper-changed"));
      router.refresh();
    } catch (error) {
      console.error("保存壁纸错误:", error);
      alert("保存壁纸失败");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("确定要删除这张壁纸吗？")) {
      await fetch(`/api/wallpapers/${id}`, { method: "DELETE" });
      loadWallpapers();
      window.dispatchEvent(new Event("wallpaper-changed"));
      router.refresh();
    }
  };

  const handleToggleActive = async (wallpaper: Wallpaper) => {
    const newIsActive = !wallpaper.isActive;
    
    // 本地即时更新状态
    setWallpapers(prev => prev.map(w => {
      if (w.id === wallpaper.id) {
        return { ...w, isActive: newIsActive };
      }
      // 如果要激活，禁用其他所有
      if (newIsActive) {
        return { ...w, isActive: false };
      }
      return w;
    }));

    try {
      const res = await fetch(`/api/wallpapers/${wallpaper.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newIsActive }),
      });
      
      if (!res.ok) {
        // 请求失败，恢复原状态
        loadWallpapers();
      } else {
        window.dispatchEvent(new Event("wallpaper-changed"));
        router.refresh();
      }
    } catch {
      // 网络错误，恢复原状态
      loadWallpapers();
    }
  };

  return (
    <Card className="glass border-white/20 dark:border-white/10">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-foreground text-shadow">壁纸管理</CardTitle>
          <CardDescription className="text-foreground/70 dark:text-foreground/80 text-shadow">管理网站背景壁纸</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingWallpaper(null)}>
              <Plus className="h-4 w-4 mr-2" />
              添加壁纸
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingWallpaper ? "编辑壁纸" : "添加壁纸"}</DialogTitle>
            </DialogHeader>
            <WallpaperForm
              wallpaper={editingWallpaper}
              onSave={handleSave}
              onCancel={() => {
                setIsDialogOpen(false);
                setEditingWallpaper(null);
              }}
            />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div>加载中...</div>
        ) : wallpapers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Image className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>暂无壁纸，点击上方按钮添加</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {wallpapers.map((wallpaper) => (
              <div
                key={wallpaper.id}
                className="relative group rounded-lg overflow-hidden border bg-muted/30"
              >
                <div className="aspect-video relative">
                  <img
                    src={wallpaper.url}
                    alt={wallpaper.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23374151' width='100' height='100'/%3E%3Ctext fill='%239CA3AF' x='50' y='50' text-anchor='middle' dy='.3em'%3E无图片%3C/text%3E%3C/svg%3E";
                    }}
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setEditingWallpaper(wallpaper);
                        setIsDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4 mr-1" />
                      编辑
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(wallpaper.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      删除
                    </Button>
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-sm truncate">{wallpaper.title}</h4>
                    <Button
                      size="sm"
                      variant={wallpaper.isActive ? "default" : "secondary"}
                      className="h-6 px-2 text-xs"
                      onClick={() => handleToggleActive(wallpaper)}
                    >
                      {wallpaper.isActive ? "启用中" : "已禁用"}
                    </Button>
                  </div>
                  {wallpaper.description && (
                    <p className="text-xs text-muted-foreground truncate">{wallpaper.description}</p>
                  )}
                  {wallpaper.category && (
                    <Badge variant="outline" className="mt-2 text-xs">
                      {wallpaper.category}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function WallpaperForm({
  wallpaper,
  onSave,
  onCancel,
}: {
  wallpaper: Wallpaper | null;
  onSave: (wallpaper: Omit<Wallpaper, "id" | "createdAt">) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(wallpaper?.title || "");
  const [description, setDescription] = useState(wallpaper?.description || "");
  const [url, setUrl] = useState(wallpaper?.url || "");
  const [category, setCategory] = useState(wallpaper?.category || "");
  const [isActive, setIsActive] = useState(wallpaper?.isActive ?? true);
  const [uploading, setUploading] = useState(false);
  const [uploadMode, setUploadMode] = useState<"url" | "upload">(wallpaper?.url?.startsWith("/uploads/") ? "upload" : "url");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.error || "上传失败");
        return;
      }
      
      const data = await res.json();
      if (data.url) {
        setUrl(data.url);
      } else {
        alert("上传失败：未返回URL");
      }
    } catch (error) {
      console.error("上传错误:", error);
      alert("上传失败");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      description,
      url,
      thumbnail: url,
      category,
      isActive,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>图片来源</Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant={uploadMode === "url" ? "default" : "outline"}
            size="sm"
            onClick={() => setUploadMode("url")}
          >
            <ExternalLink className="h-4 w-4 mr-1" />
            URL链接
          </Button>
          <Button
            type="button"
            variant={uploadMode === "upload" ? "default" : "outline"}
            size="sm"
            onClick={() => setUploadMode("upload")}
          >
            <Upload className="h-4 w-4 mr-1" />
            上传文件
          </Button>
        </div>
      </div>

      {uploadMode === "url" ? (
        <div className="space-y-2">
          <Label htmlFor="url">壁纸 URL</Label>
          <Input
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/wallpaper.jpg"
            required
          />
        </div>
      ) : (
        <div className="space-y-2">
          <Label>上传文件</Label>
          <div className="flex items-center gap-2">
            <Input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              <Upload className="h-4 w-4 mr-2" />
              {uploading ? "上传中..." : "选择文件"}
            </Button>
            {url && (
              <span className="text-sm text-muted-foreground truncate max-w-[200px]">
                {url}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">支持 JPG、PNG、GIF、WebP 格式，最大 10MB</p>
        </div>
      )}

      {url && (
        <div className="space-y-2">
          <Label>预览</Label>
          <div className="aspect-video rounded-lg overflow-hidden border">
            <img
              src={url}
              alt="预览"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23374151' width='100' height='100'/%3E%3Ctext fill='%239CA3AF' x='50' y='50' text-anchor='middle' dy='.3em'%3E加载失败%3C/text%3E%3C/svg%3E";
              }}
            />
          </div>
        </div>
      )}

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
          <Label htmlFor="category">分类</Label>
          <Input
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="自然、城市、抽象..."
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">描述（可选）</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isActive"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="rounded"
        />
        <Label htmlFor="isActive" className="cursor-pointer">启用此壁纸</Label>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          取消
        </Button>
        <Button type="submit" disabled={uploading || !url}>
          保存
        </Button>
      </div>
    </form>
  );
}
