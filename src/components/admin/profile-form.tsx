"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Upload, ExternalLink } from "lucide-react";
import { About } from "@/types";

export function ProfileForm() {
  const [about, setAbout] = useState<About | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [avatarUploadMode, setAvatarUploadMode] = useState<"url" | "upload">(
    about?.avatarUrl?.startsWith("/uploads/") ? "upload" : "url"
  );
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/about")
      .then((res) => res.json())
      .then((data) => {
        setAbout(data);
        setAvatarUploadMode(data.avatarUrl?.startsWith("/uploads/") ? "upload" : "url");
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    if (!about) return;
    setSaving(true);
    try {
      const res = await fetch("/api/about", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(about),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.error || errorData.details ? "保存失败: " + JSON.stringify(errorData.details || errorData.error) : "保存失败，请重试");
        return;
      }

      alert("保存成功！");
      router.refresh();
    } catch (error) {
      console.error("保存个人信息错误:", error);
      alert("保存失败，网络错误");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        setAbout({ ...about!, avatarUrl: data.url });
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

  const addSkill = () => {
    if (newSkill && about) {
      setAbout({
        ...about,
        skills: [...about.skills, newSkill],
      });
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    if (about) {
      setAbout({
        ...about,
        skills: about.skills.filter((s) => s !== skill),
      });
    }
  };

  if (loading) {
    return <div>加载中...</div>;
  }

  return (
    <Card className="glass border-white/20 dark:border-white/10">
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="text-lg sm:text-xl text-foreground text-shadow">个人信息</CardTitle>
        <CardDescription className="text-xs sm:text-sm text-foreground/70 dark:text-foreground/80 text-shadow">编辑你的个人信息和技能标签</CardDescription>
      </CardHeader>
      <CardContent className="p-4 sm:p-6 pt-0 sm:pt-0 space-y-4 sm:space-y-6">
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2">
          <div className="space-y-1.5 sm:space-y-2">
            <Label htmlFor="name" className="text-xs sm:text-sm">姓名</Label>
            <Input
              id="name"
              value={about?.name || ""}
              onChange={(e) => setAbout({ ...about!, name: e.target.value })}
            />
          </div>
          <div className="space-y-1.5 sm:space-y-2">
            <Label htmlFor="motto" className="text-xs sm:text-sm">座右铭</Label>
            <Input
              id="motto"
              value={about?.motto || ""}
              onChange={(e) => setAbout({ ...about!, motto: e.target.value })}
              placeholder="一句激励自己的话"
            />
          </div>
        </div>
        <div className="space-y-1.5 sm:space-y-2">
          <Label htmlFor="headline" className="text-xs sm:text-sm">对座右铭的理解</Label>
          <Input
            id="headline"
            value={about?.headline || ""}
            onChange={(e) => setAbout({ ...about!, headline: e.target.value })}
            placeholder="对座右铭的理解和诠释"
          />
        </div>

        {/* 头像设置 */}
        <div className="space-y-1.5 sm:space-y-2">
          <Label className="text-xs sm:text-sm">头像</Label>
          <div className="flex gap-2 mb-2">
            <Button
              type="button"
              variant={avatarUploadMode === "url" ? "default" : "outline"}
              size="sm"
              onClick={() => setAvatarUploadMode("url")}
              className="text-xs sm:text-sm"
            >
              <ExternalLink className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
              URL链接
            </Button>
            <Button
              type="button"
              variant={avatarUploadMode === "upload" ? "default" : "outline"}
              size="sm"
              onClick={() => setAvatarUploadMode("upload")}
              className="text-xs sm:text-sm"
            >
              <Upload className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
              上传文件
            </Button>
          </div>

          {avatarUploadMode === "url" ? (
            <Input
              id="avatarUrl"
              value={about?.avatarUrl || ""}
              onChange={(e) => setAbout({ ...about!, avatarUrl: e.target.value })}
              placeholder="https://example.com/avatar.jpg"
            />
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="text-xs sm:text-sm"
                >
                  <Upload className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                  {uploading ? "上传中..." : "选择文件"}
                </Button>
                {about?.avatarUrl && (
                  <span className="text-xs sm:text-sm text-foreground/60 truncate max-w-[200px]">
                    {about.avatarUrl}
                  </span>
                )}
              </div>
              <p className="text-[10px] sm:text-xs text-foreground/60">支持 JPG、PNG、GIF、WebP 格式，最大 10MB</p>
            </div>
          )}

          {/* 头像预览 */}
          {about?.avatarUrl && (
            <div className="mt-2">
              <Label className="text-xs sm:text-sm">预览</Label>
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border border-white/20 dark:border-white/10 mt-1">
                <img
                  src={about.avatarUrl}
                  alt="头像预览"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23374151' width='100' height='100'/%3E%3Ctext fill='%239CA3AF' x='50' y='50' text-anchor='middle' dy='.3em'%3E无图片%3C/text%3E%3C/svg%3E";
                  }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          <Label htmlFor="bio" className="text-xs sm:text-sm">关于我</Label>
          <Textarea
            id="bio"
            value={about?.bio || ""}
            onChange={(e) => setAbout({ ...about!, bio: e.target.value })}
            rows={4}
          />
        </div>
        <div className="space-y-1.5 sm:space-y-2">
          <Label className="text-xs sm:text-sm">技能标签</Label>
          <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-2">
            {about?.skills.map((skill) => (
              <Badge key={skill} variant="secondary" className="gap-1 text-[10px] sm:text-xs">
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="ml-1 hover:text-destructive"
                >
                  <X className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="添加新技能"
              onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
              className="text-xs sm:text-sm"
            />
            <Button type="button" variant="outline" onClick={addSkill} className="text-xs sm:text-sm">
              添加
            </Button>
          </div>
        </div>
        <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
          {saving ? "保存中..." : "保存更改"}
        </Button>
      </CardContent>
    </Card>
  );
}
