import { NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

const APIHZ_ID = process.env.NEXT_PUBLIC_APIHZ_ID || '10018228';
const APIHZ_KEY = process.env.NEXT_PUBLIC_APIHZ_KEY || '4223dc6fdd570f64605befe6b0f62c89';

const FALLBACK_QUOTES = [
  { content: '学而不思则罔，思而不学则殆。', source: '孔子' },
  { content: '生活不止眼前的苟且，还有诗和远方。', source: '高晓松' },
  { content: '路漫漫其修远兮，吾将上下而求索。', source: '屈原' },
  { content: '三人行，必有我师焉。', source: '孔子' },
  { content: '天行健，君子以自强不息。', source: '周易' },
  { content: '采菊东篱下，悠然见南山。', source: '陶渊明' },
  { content: '海内存知己，天涯若比邻。', source: '王勃' },
  { content: '会当凌绝顶，一览众山小。', source: '杜甫' },
  { content: '人生自古谁无死，留取丹心照汗青。', source: '文天祥' },
  { content: '落红不是无情物，化作春泥更护花。', source: '龚自珍' },
];

// 过滤非真正一言的占位文本
const INVALID_CONTENT = ['加载成功', 'success', 'ok', ''];

function cleanSource(raw: string): string {
  // 清理来源中的多余符号，如 "-迪士尼-" → "迪士尼"
  return raw.replace(/^[-—\s]+|[-—\s]+$/g, '').trim() || '佚名';
}

async function fetchFromApihz(): Promise<{ content: string; source: string } | null> {
  try {
    const params = new URLSearchParams({
      id: APIHZ_ID,
      key: APIHZ_KEY,
      words: '人生',
    });
    const res = await fetch(
      `https://cn.apihz.cn/api/yiyan/ssapi.php?${params.toString()}`,
      { cache: 'no-store' }
    );
    const data = await res.json();
    if (data.code === 200 && data.msg && !INVALID_CONTENT.includes(data.msg.trim())) {
      return {
        content: data.msg,
        source: data.ly ? cleanSource(data.ly) : '佚名',
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchFromItab(): Promise<{ content: string; source: string } | null> {
  try {
    const res = await fetch('https://base.itab.link/yiyan/random?lang=cn', {
      cache: 'no-store',
    });
    const data = await res.json();
    // itab 返回格式: { code, data: { hitokoto, from }, msg }
    const inner = data.data || data;
    const content = inner.hitokoto || inner.content || data.msg || '';
    const source = inner.from || inner.source || '';
    if (content && !INVALID_CONTENT.includes(content.trim())) {
      return { content, source: cleanSource(source) };
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchFromWoodenLetter(): Promise<{ content: string; source: string } | null> {
  try {
    const res = await fetch('https://uapi.woobx.cn/misc/verse', {
      cache: 'no-store',
    });
    const data = await res.json();
    if (data.code === 200 && data.data) {
      const content = data.data.verse || '';
      const source = data.data.author || '佚名';
      if (content && !INVALID_CONTENT.includes(content.trim())) {
        return { content, source: cleanSource(source) };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function GET() {
  // 随机打乱三个来源的顺序
  const allSources = [fetchFromApihz, fetchFromItab, fetchFromWoodenLetter];
  const sources = allSources.sort(() => Math.random() - 0.5);

  for (const fetchFn of sources) {
    const result = await fetchFn();
    if (result) {
      logger.info('API:Quote', `一言获取成功 [${fetchFn.name}]: "${result.content}" — ${result.source}`);
      return NextResponse.json({ success: true, quote: result });
    }
  }

  const fallback = FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
  logger.warn('API:Quote', '三个一言来源均失败，使用兜底数据');
  return NextResponse.json({ success: true, quote: fallback });
}
