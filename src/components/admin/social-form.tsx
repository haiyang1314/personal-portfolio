"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { SocialLink } from "@/types";

export function SocialForm() {
  const router = useRouter();
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/social")
      .then((res) => res.json())
      .then((data) => {
        setSocialLinks(data);
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await fetch("/api/social", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(socialLinks),
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const addLink = () => {
    setSocialLinks([
      ...socialLinks,
      { platform: "", icon: "", url: "" },
    ]);
  };

  const removeLink = (index: number) => {
    setSocialLinks(socialLinks.filter((_, i) => i !== index));
  };

  const updateLink = (index: number, field: keyof SocialLink, value: string) => {
    const updated = [...socialLinks];
    updated[index] = { ...updated[index], [field]: value };
    setSocialLinks(updated);
  };

  if (loading) {
    return <div>加载中...</div>;
  }

  return (
    <Card className="glass border-white/20 dark:border-white/10">
      <CardHeader>
        <CardTitle className="text-foreground text-shadow">社交链接</CardTitle>
        <CardDescription className="text-foreground/70 dark:text-foreground/80 text-shadow">管理你的社交媒体链接</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {socialLinks.map((link, index) => (
          <div key={index} className="flex gap-2 items-end">
            <div className="flex-1 space-y-2">
              <Label>平台名称</Label>
              <Input
                value={link.platform}
                onChange={(e) => updateLink(index, "platform", e.target.value)}
                placeholder="GitHub"
              />
            </div>
            <div className="flex-1 space-y-2">
              <Label>图标名（lucide-react）</Label>
              <Input
                value={link.icon}
                onChange={(e) => updateLink(index, "icon", e.target.value)}
                placeholder="github"
              />
            </div>
            <div className="flex-1 space-y-2">
              <Label>URL</Label>
              <Input
                value={link.url}
                onChange={(e) => updateLink(index, "url", e.target.value)}
                placeholder="https://github.com/username"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => removeLink(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={addLink}>
            <Plus className="h-4 w-4 mr-2" />
            添加链接
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "保存中..." : "保存更改"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
