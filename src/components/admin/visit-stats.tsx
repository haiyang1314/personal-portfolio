"use client";

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { Users, TrendingUp, Globe, Trash2, RefreshCw, Search, ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { Visit } from "@/lib/visits";

interface Stats {
  totalVisits: number;
  todayVisits: number;
  uniqueIps: number;
  recentVisits: Visit[];
}

interface UniqueVisitor {
  ip: string;
  location: string;
  visitCount: number;
  lastVisit: string;
}

type TimeRange = 'today' | 'week' | 'month' | 'all';

export function VisitStats() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [uniqueVisitors, setUniqueVisitors] = useState<UniqueVisitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [showVisitors, setShowVisitors] = useState(false);
  const [jumpToPage, setJumpToPage] = useState("");

  const [showClearMenu, setShowClearMenu] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      // 静默失败
    }
  };

  const fetchVisits = async (p: number) => {
    try {
      const params = new URLSearchParams({
        page: p.toString(),
        limit: "10",
        timeRange,
      });
      if (search) params.set("search", search);

      const res = await fetch(`/api/visits?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setVisits(data.visits);
        setTotalPages(data.totalPages);
        setTotal(data.total);
      }
    } catch {
      // 静默失败
    }
  };

  const fetchUniqueVisitors = async () => {
    try {
      const res = await fetch("/api/stats?type=visitors");
      if (res.ok) {
        const data = await res.json();
        setUniqueVisitors(data);
      }
    } catch {
      // 静默失败
    }
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchVisits(page)]);
      setLoading(false);
    };
    load();
  }, [page, timeRange]);

  useEffect(() => {
    if (showVisitors) {
      fetchUniqueVisitors();
    }
  }, [showVisitors]);

  const handleSearch = () => {
    setPage(1);
    fetchVisits(1);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleTimeRangeChange = (range: TimeRange) => {
    setTimeRange(range);
    setPage(1);
  };

  const handleJumpToPage = () => {
    const pageNum = parseInt(jumpToPage);
    if (pageNum >= 1 && pageNum <= totalPages) {
      setPage(pageNum);
      setJumpToPage("");
    }
  };

  const handleJumpKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleJumpToPage();
    }
  };

  const handleClear = async (timeRange: string) => {
    const labels: Record<string, string> = {
      '1month': '一个月前', '3months': '三个月前', '6months': '半年前', '1year': '一年前', 'all': '全部'
    };
    if (confirm(`确定要清空${labels[timeRange]}的访问记录吗？`)) {
      let url = '/api/visits?clearBefore=';
      const now = new Date();
      if (timeRange === '1month') {
        now.setMonth(now.getMonth() - 1);
      } else if (timeRange === '3months') {
        now.setMonth(now.getMonth() - 3);
      } else if (timeRange === '6months') {
        now.setMonth(now.getMonth() - 6);
      } else if (timeRange === '1year') {
        now.setFullYear(now.getFullYear() - 1);
      } else {
        url = '/api/visits?clearAll=true';
      }
      if (timeRange !== 'all') {
        url += now.toISOString();
      }
      await fetch(url, { method: "DELETE" });
      await Promise.all([fetchStats(), fetchVisits(1)]);
      setPage(1);
      setShowClearMenu(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    await Promise.all([fetchStats(), fetchVisits(page)]);
    setLoading(false);
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString("zh-CN", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const parseUserAgent = (ua: string) => {
    if (ua.includes("Mobile") || ua.includes("Android")) return "移动端";
    if (ua.includes("Windows")) return "Windows";
    if (ua.includes("Mac")) return "Mac";
    if (ua.includes("Linux")) return "Linux";
    return "其他";
  };

  // 生成页码数组
  const pageNumbers = useMemo(() => {
    const pages: (number | string)[] = [];
    const maxVisible = 7;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
        pages.push(i);
      }
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }

    return pages;
  }, [page, totalPages]);

  const timeRangeOptions: { value: TimeRange; label: string }[] = [
    { value: "today", label: "今日" },
    { value: "week", label: "本周" },
    { value: "month", label: "本月" },
    { value: "all", label: "全部" },
  ];

  if (loading && !stats) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-muted rounded-lg" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <ScrollReveal delay={0}>
          <Card className="glass border-white/20 dark:border-white/10">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground/80 dark:text-foreground/90 text-shadow">总访问量</p>
                  <p className="text-2xl font-bold text-foreground text-shadow-strong">{stats?.totalVisits || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <Card className="glass border-white/20 dark:border-white/10">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground/80 dark:text-foreground/90 text-shadow">今日访问</p>
                  <p className="text-2xl font-bold text-foreground text-shadow-strong">{stats?.todayVisits || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>

        <ScrollReveal delay={0.2}>
          <Card className="glass border-white/20 dark:border-white/10">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Globe className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground/80 dark:text-foreground/90 text-shadow">独立访客</p>
                  <p className="text-2xl font-bold text-foreground text-shadow-strong">{stats?.uniqueIps || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </ScrollReveal>
      </div>

      {/* 访问记录表格 */}
      <Card className="glass border-white/20 dark:border-white/10">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-gray-900 dark:text-white text-shadow">访问记录</CardTitle>
              <CardDescription className="text-gray-700 dark:text-gray-200 text-shadow">共 {total} 条记录</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={showVisitors ? "default" : "outline"}
                size="sm"
                onClick={() => setShowVisitors(!showVisitors)}
              >
                <Users className="h-4 w-4 mr-1" />
                独立访客
              </Button>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className="h-4 w-4 mr-1" />
                刷新
              </Button>
              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowClearMenu(!showClearMenu)}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  清空
                  <ChevronDown className="h-3 w-3 ml-1" />
                </Button>
                {showClearMenu && (
                  <div className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
                    <button
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg"
                      onClick={() => handleClear("1month")}
                    >
                      清空一个月前
                    </button>
                    <button
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => handleClear("3months")}
                    >
                      清空三个月前
                    </button>
                    <button
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => handleClear("6months")}
                    >
                      清空半年前
                    </button>
                    <button
                      className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                      onClick={() => handleClear("1year")}
                    >
                      清空一年前
                    </button>
                    <button
                      className="w-full px-3 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-b-lg border-t border-gray-200 dark:border-gray-700"
                      onClick={() => handleClear("all")}
                    >
                      清空全部
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 搜索和时间筛选 */}
          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder="搜索 IP、路径、归属地..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="flex-1 bg-white/70 dark:bg-white/15 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-600 dark:placeholder-gray-300 font-medium"
              />
              <Button variant="outline" size="icon" onClick={handleSearch}>
                <Search className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex gap-1">
              {timeRangeOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={timeRange === option.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTimeRangeChange(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {showVisitors ? (
            /* 独立访客列表 */
            uniqueVisitors.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">暂无访客数据</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">IP 地址</TableHead>
                      <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">归属地</TableHead>
                      <TableHead className="text-right text-gray-700 dark:text-gray-200 font-semibold">访问次数</TableHead>
                      <TableHead className="hidden sm:table-cell text-gray-700 dark:text-gray-200 font-semibold">最近访问</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {uniqueVisitors.map((visitor) => (
                      <TableRow key={visitor.ip}>
                        <TableCell className="font-mono text-sm">{visitor.ip}</TableCell>
                        <TableCell className="text-sm">{visitor.location || "未知"}</TableCell>
                        <TableCell className="text-right font-bold">{visitor.visitCount}</TableCell>
                        <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">
                          {formatDate(visitor.lastVisit)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )
          ) : (
            /* 访问记录列表 */
            visits.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">暂无访问记录</p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">时间</TableHead>
                        <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">IP</TableHead>
                        <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">归属地</TableHead>
                        <TableHead className="hidden sm:table-cell text-gray-700 dark:text-gray-200 font-semibold">设备</TableHead>
                        <TableHead className="text-gray-700 dark:text-gray-200 font-semibold">路径</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visits.map((visit) => (
                        <TableRow key={visit.id}>
                          <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                            {formatDate(visit.timestamp)}
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm font-mono">
                            {visit.ip}
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm max-w-[150px] truncate">
                            {visit.location || "未知"}
                          </TableCell>
                          <TableCell className="hidden sm:table-cell text-xs sm:text-sm">
                            {parseUserAgent(visit.userAgent)}
                          </TableCell>
                          <TableCell className="text-xs sm:text-sm max-w-[100px] truncate">
                            {visit.path}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* 分页 */}
                {totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>跳转到</span>
                      <Input
                        type="number"
                        min={1}
                        max={totalPages}
                        value={jumpToPage}
                        onChange={(e) => setJumpToPage(e.target.value)}
                        onKeyDown={handleJumpKeyDown}
                        className="w-16 h-8 text-center"
                        placeholder="#"
                      />
                      <span>页</span>
                      <Button variant="outline" size="sm" onClick={handleJumpToPage} disabled={!jumpToPage}>
                        跳转
                      </Button>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        disabled={page === 1}
                        onClick={() => setPage(1)}
                      >
                        <ChevronLeft className="h-4 w-4" />
                        <ChevronLeft className="h-4 w-4 -ml-2" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>

                      {pageNumbers.map((num, index) =>
                        typeof num === "string" ? (
                          <span key={`ellipsis-${index}`} className="px-1 text-muted-foreground">
                            ...
                          </span>
                        ) : (
                          <Button
                            key={num}
                            variant={page === num ? "default" : "outline"}
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setPage(num)}
                          >
                            {num}
                          </Button>
                        )
                      )}

                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        disabled={page === totalPages}
                        onClick={() => setPage(page + 1)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        disabled={page === totalPages}
                        onClick={() => setPage(totalPages)}
                      >
                        <ChevronRight className="h-4 w-4" />
                        <ChevronRight className="h-4 w-4 -ml-2" />
                      </Button>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      第 {page}/{totalPages} 页
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}
