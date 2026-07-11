"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, Home, User, Briefcase, Clock, BookOpen, Mail } from "lucide-react";
import Link from "next/link";

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "首页", href: "/", icon: Home },
    { label: "关于", href: "/about", icon: User },
    { label: "项目", href: "/projects", icon: Briefcase },
    { label: "经历", href: "/experience", icon: Clock },
    { label: "博客", href: "/blog", icon: BookOpen },
    { label: "联系", href: "/contact", icon: Mail },
  ];

  // 移动端底部只显示主要导航项（不含管理后台）
  const mobileNavItems = [
    { label: "首页", href: "/", icon: Home },
    { label: "项目", href: "/projects", icon: Briefcase },
    { label: "博客", href: "/blog", icon: BookOpen },
    { label: "联系", href: "/contact", icon: Mail },
  ];

  return (
    <>
      {/* 桌面端顶部导航 */}
      <nav className="fixed top-4 inset-x-0 z-50 px-4 hidden md:block">
        <div className="mx-auto max-w-xl flex items-center justify-between px-5 py-2.5 rounded-full bg-white/15 dark:bg-white/10 backdrop-blur-xl border border-white/20 dark:border-white/15 shadow-lg shadow-black/5 dark:shadow-black/20">
          <Link href="/" className="font-bold text-lg hover:opacity-80 transition-opacity text-shadow">
            紫阳
          </Link>

          <div className="flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={`px-3 py-1.5 text-sm transition-colors rounded-full text-shadow ${
                  pathname === item.href
                    ? "text-foreground font-medium bg-white/10"
                    : "text-foreground/80 hover:text-foreground hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/admin"
              className={`px-3 py-1.5 text-sm transition-colors rounded-full text-shadow ${
                pathname.startsWith("/admin")
                  ? "text-foreground font-medium bg-white/10"
                  : "text-foreground/80 hover:text-foreground hover:bg-white/10"
              }`}
            >
              管理后台
            </Link>
          </div>
        </div>
      </nav>

      {/* 移动端固定底部导航 */}
      <div className="fixed bottom-4 inset-x-0 z-50 px-4 md:hidden">
        <div className="mx-auto max-w-sm flex items-center justify-around px-3 py-2 rounded-full bg-white/15 dark:bg-white/10 backdrop-blur-xl border border-white/20 dark:border-white/15 shadow-lg shadow-black/5">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-colors text-shadow ${
                  pathname === item.href
                    ? "text-foreground font-medium bg-white/10"
                    : "text-foreground/80 hover:text-foreground hover:bg-white/10"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-xs">{item.label}</span>
              </Link>
            );
          })}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl text-foreground/80 hover:text-foreground hover:bg-white/10 transition-colors text-shadow"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            <span className="text-[10px]">更多</span>
          </button>
        </div>
      </div>

      {/* 移动端展开菜单 */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute bottom-20 left-4 right-4 bg-white/20 dark:bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 dark:border-white/15 shadow-xl p-4">
            <div className="grid grid-cols-2 gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl transition-colors ${
                      pathname === item.href
                        ? "text-foreground font-medium bg-white/15"
                        : "text-foreground/70 hover:text-foreground hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-base">{item.label}</span>
                  </Link>
                );
              })}
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl transition-colors ${
                  pathname.startsWith("/admin")
                    ? "text-foreground font-medium bg-white/15"
                    : "text-foreground/70 hover:text-foreground hover:bg-white/10"
                }`}
              >
                <Briefcase className="h-4 w-4" />
                <span className="text-sm">管理后台</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
