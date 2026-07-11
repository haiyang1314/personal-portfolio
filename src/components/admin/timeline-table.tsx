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
import { Plus, Pencil, Trash2 } from "lucide-react";
import { TimelineEntry } from "@/types";

export function TimelineTable() {
  const router = useRouter();
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingEntry, setEditingEntry] = useState<TimelineEntry | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const loadTimeline = async () => {
    const res = await fetch("/api/timeline");
    const data = await res.json();
    setTimeline(data);
    setLoading(false);
  };

  useEffect(() => {
    loadTimeline();
  }, []);

  const handleSave = async (entry: Omit<TimelineEntry, "id">) => {
    if (editingEntry) {
      await fetch(`/api/timeline/${editingEntry.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
    } else {
      await fetch("/api/timeline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry),
      });
    }
    setIsDialogOpen(false);
    setEditingEntry(null);
    loadTimeline();
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (confirm("确定要删除这个时间线条目吗？")) {
      await fetch(`/api/timeline/${id}`, { method: "DELETE" });
      loadTimeline();
      router.refresh();
    }
  };

  return (
    <Card className="glass border-white/20 dark:border-white/10">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-foreground text-shadow">时间线管理</CardTitle>
          <CardDescription className="text-foreground/70 dark:text-foreground/80 text-shadow">管理你的工作和教育经历</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingEntry(null)}>
              <Plus className="h-4 w-4 mr-2" />
              添加条目
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingEntry ? "编辑条目" : "添加条目"}</DialogTitle>
            </DialogHeader>
            <TimelineForm
              entry={editingEntry}
              onSave={handleSave}
              onCancel={() => {
                setIsDialogOpen(false);
                setEditingEntry(null);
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
                <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">组织</TableHead>
                <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">时间</TableHead>
                <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">描述</TableHead>
                <TableHead className="text-right text-gray-700 dark:text-gray-200 font-semibold">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {timeline.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">{entry.title}</TableCell>
                  <TableCell>{entry.organization}</TableCell>
                  <TableCell>
                    {entry.startDate} - {entry.endDate || "至今"}
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate">{entry.description}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setEditingEntry(entry);
                        setIsDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(entry.id)}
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

function TimelineForm({
  entry,
  onSave,
  onCancel,
}: {
  entry: TimelineEntry | null;
  onSave: (entry: Omit<TimelineEntry, "id">) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(entry?.title || "");
  const [organization, setOrganization] = useState(entry?.organization || "");
  const [startDate, setStartDate] = useState(entry?.startDate || "");
  const [endDate, setEndDate] = useState(entry?.endDate || "");
  const [description, setDescription] = useState(entry?.description || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      organization,
      startDate,
      endDate: endDate || null,
      description,
    });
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
          <Label htmlFor="organization">组织</Label>
          <Input
            id="organization"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            required
          />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startDate">开始日期</Label>
          <Input
            id="startDate"
            type="month"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate">结束日期（留空表示至今）</Label>
          <Input
            id="endDate"
            type="month"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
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
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          取消
        </Button>
        <Button type="submit">保存</Button>
      </div>
    </form>
  );
}
