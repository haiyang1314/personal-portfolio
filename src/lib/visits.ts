import { prisma } from './prisma';

export interface Visit {
  id: string;
  ip: string;
  location: string;
  userAgent: string;
  path: string;
  timestamp: string;
}

export interface VisitStats {
  totalVisits: number;
  todayVisits: number;
  uniqueIps: number;
  recentVisits: Visit[];
}

export interface UniqueVisitor {
  ip: string;
  location: string;
  visitCount: number;
  lastVisit: string;
}

export interface VisitFilters {
  search?: string;        // 搜索 IP、路径、归属地
  timeRange?: 'today' | 'week' | 'month' | 'all';
  page?: number;
  limit?: number;
}

function visitToType(row: any): Visit {
  return {
    id: row.id,
    ip: row.ip,
    location: row.location || '',
    userAgent: row.userAgent,
    path: row.path,
    timestamp: row.timestamp.toISOString(),
  };
}

function getDateRange(timeRange: string): Date | null {
  const now = new Date();
  switch (timeRange) {
    case 'today':
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      return today;
    case 'week':
      const week = new Date(now);
      week.setDate(week.getDate() - 7);
      return week;
    case 'month':
      const month = new Date(now);
      month.setMonth(month.getMonth() - 1);
      return month;
    default:
      return null;
  }
}

const recentTrackings = new Map<string, number>();

function shouldTrack(ip: string, trackPath: string): boolean {
  const key = `${ip}:${trackPath}`;
  const now = Date.now();
  const lastTime = recentTrackings.get(key);
  if (lastTime && now - lastTime < 30000) return false;
  recentTrackings.set(key, now);
  return true;
}

export const visitService = {
  async recordVisit(ip: string, userAgent: string, trackPath: string, location: string): Promise<Visit | null> {
    if (!shouldTrack(ip, trackPath)) return null;

    const row = await prisma.visit.create({
      data: { ip, location, userAgent, path: trackPath },
    });
    return visitToType(row);
  },

  async getVisits(filters: VisitFilters = {}): Promise<{
    visits: Visit[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const { search, timeRange = 'all', page = 1, limit = 20 } = filters;

    // 构建查询条件
    const where: any = {};

    // 时间范围筛选
    const dateFrom = getDateRange(timeRange);
    if (dateFrom) {
      where.timestamp = { gte: dateFrom };
    }

    // 搜索条件（IP、路径、归属地）
    if (search) {
      where.OR = [
        { ip: { contains: search } },
        { path: { contains: search } },
        { location: { contains: search } },
      ];
    }

    const total = await prisma.visit.count({ where });
    const totalPages = Math.ceil(total / limit);
    const rows = await prisma.visit.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { timestamp: 'desc' },
    });

    return {
      visits: rows.map(visitToType),
      total,
      page,
      totalPages,
    };
  },

  async getStats(): Promise<VisitStats> {
    const totalVisits = await prisma.visit.count();

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayVisits = await prisma.visit.count({
      where: { timestamp: { gte: today } },
    });

    const uniqueIpsResult = await prisma.visit.groupBy({
      by: ['ip'],
    });
    const uniqueIps = uniqueIpsResult.length;

    const recentRows = await prisma.visit.findMany({
      take: 10,
      orderBy: { timestamp: 'desc' },
    });

    return { totalVisits, todayVisits, uniqueIps, recentVisits: recentRows.map(visitToType) };
  },

  async getUniqueVisitors(): Promise<UniqueVisitor[]> {
    const result = await prisma.visit.groupBy({
      by: ['ip'],
      _count: { id: true },
      _max: { timestamp: true },
      orderBy: { _count: { id: 'desc' } },
    });

    // 获取每个 IP 的归属地（取最新的记录）
    const visitors: UniqueVisitor[] = [];
    for (const item of result) {
      const latestVisit = await prisma.visit.findFirst({
        where: { ip: item.ip },
        orderBy: { timestamp: 'desc' },
        select: { location: true, timestamp: true },
      });

      visitors.push({
        ip: item.ip,
        location: latestVisit?.location || '',
        visitCount: item._count.id,
        lastVisit: (item._max.timestamp || new Date()).toISOString(),
      });
    }

    return visitors;
  },

  async clearVisits(timeRange?: 'today' | 'week' | 'month' | 'all'): Promise<void> {
    if (!timeRange || timeRange === 'all') {
      await prisma.visit.deleteMany();
    } else {
      const dateFrom = getDateRange(timeRange);
      if (dateFrom) {
        await prisma.visit.deleteMany({
          where: { timestamp: { gte: dateFrom } },
        });
      }
    }
  },
};
