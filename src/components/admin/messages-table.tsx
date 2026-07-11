"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, Trash2, RefreshCw, User, Phone } from "lucide-react";
import { Message } from "@/types";

export function MessagesTable() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);


  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/messages");
      if (res.ok) {
        const data = await res.json();
        setMessages(Array.isArray(data) ? data : []);
      }
    } catch {
      // 静默失败
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除这条留言吗？")) return;
    await fetch(`/api/messages/${id}`, { method: "DELETE" });
    setMessages((prev) => prev.filter((m) => m.id !== id));

  };

  const handleClear = async () => {
    if (!confirm("确定要清空所有留言吗？")) return;
    await fetch("/api/messages", { method: "DELETE" });
    setMessages([]);
  };

  const formatDate = (timestamp: string) => {
    const d = new Date(timestamp);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    const time = d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
    if (isToday) return `今天 ${time}`;
    return d.toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit" }) + " " + time;
  };

  return (
    <Card className="glass border-white/20 dark:border-white/10">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white text-shadow">
            <MessageSquare className="h-5 w-5" />
            留言管理
          </CardTitle>
          <CardDescription className="text-gray-700 dark:text-gray-200 text-shadow">共 {messages.length} 条留言</CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => { setLoading(true); fetchMessages(); }}>
            <RefreshCw className="h-4 w-4 mr-1" />
            刷新
          </Button>
          {messages.length > 0 && (
            <Button variant="outline" size="sm" onClick={handleClear}>
              <Trash2 className="h-4 w-4 mr-1" />
              清空
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">暂无留言</p>
        ) : (
          <div className="space-y-3">
            {[...messages].reverse().map((msg) => {
              return (
                <div
                  key={msg.id}
                  className="border border-white/20 dark:border-white/10 rounded-lg p-4 transition-colors hover:bg-white/10 dark:hover:bg-white/5"
                >
                  {/* 头部：姓名 + 联系方式 + 时间 */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate text-gray-900 dark:text-white">{msg.name}</p>
                        <p className="text-xs text-gray-700 dark:text-gray-200 flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {msg.contact}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className="text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">
                        {formatDate(msg.timestamp)}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleDelete(msg.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-destructive" />
                      </Button>
                    </div>
                  </div>

                  {/* 消息内容 */}
                  <div className="ml-11">
                    <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words">
                      {msg.content}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
