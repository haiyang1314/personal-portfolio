"use client";

import { Button } from "@/components/ui/button";
import { User, FolderOpen, Clock, Share2, BarChart3, MessageSquare, Image, FileText, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    router.push("/admin");
  };

  const menuItems = [
    { id: "profile", label: "个人信息", icon: User },
    { id: "projects", label: "项目管理", icon: FolderOpen },
    { id: "timeline", label: "时间线管理", icon: Clock },
    { id: "wallpapers", label: "壁纸管理", icon: Image },
    { id: "blogs", label: "博客管理", icon: FileText },
    { id: "social", label: "社交链接", icon: Share2 },
    { id: "messages", label: "留言管理", icon: MessageSquare },
    { id: "stats", label: "访问统计", icon: BarChart3 },
  ];

  return (
    <div className="w-full md:w-56 lg:w-64 flex-shrink-0">
      <div className="glass rounded-xl border border-white/20 dark:border-white/10 p-2.5 sm:p-4">
        <h2 className="font-semibold mb-3 sm:mb-4 text-sm sm:text-base text-foreground text-shadow">管理后台</h2>
        <nav className="grid grid-cols-4 md:grid-cols-1 gap-1 sm:gap-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Button
                key={item.id}
                variant={activeTab === item.id ? "glass" : "ghost"}
                className="w-full justify-start text-[10px] sm:text-xs md:text-sm px-1.5 sm:px-3 py-1.5 sm:py-2 h-auto"
                onClick={() => onTabChange(item.id)}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 sm:mr-2" />
                <span className="hidden sm:inline md:inline">{item.label}</span>
                <span className="sm:hidden text-[9px] mt-0.5 leading-tight">{item.label.slice(0, 2)}</span>
              </Button>
            );
          })}
          <Button
            variant="ghost"
            className="w-full justify-start text-destructive text-[10px] sm:text-xs md:text-sm px-1.5 sm:px-3 py-1.5 sm:py-2 h-auto"
            onClick={handleLogout}
          >
            <LogOut className="h-3.5 w-3.5 sm:h-4 sm:w-4 sm:mr-2" />
            <span className="hidden sm:inline md:inline">退出登录</span>
            <span className="sm:hidden text-[9px] mt-0.5 leading-tight">退出</span>
          </Button>
        </nav>
      </div>
    </div>
  );
}
