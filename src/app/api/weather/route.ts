import { NextResponse } from 'next/server';
import { logger } from '@/lib/logger';

const APIHZ_ID = process.env.NEXT_PUBLIC_APIHZ_ID || '10018228';
const APIHZ_KEY = process.env.NEXT_PUBLIC_APIHZ_KEY || '4223dc6fdd570f64605befe6b0f62c89';
const BASE_URL = 'https://cn.apihz.cn/api';

async function getIpLocation(clientIp?: string) {
  const params = new URLSearchParams({ id: APIHZ_ID, key: APIHZ_KEY });
  if (clientIp) params.set('ip', clientIp);

  const res = await fetch(`${BASE_URL}/ip/chaapi.php?${params.toString()}`);
  const data = await res.json();

  if (data.code === 200) {
    return { sheng: data.sheng, shi: data.shi };
  }
  return null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  let sheng = searchParams.get('sheng');
  let place = searchParams.get('place');

  try {
    // 如果没有指定省市，通过 IP 定位
    if (!sheng || !place) {
      const forwarded = request.headers.get('x-forwarded-for');
      const clientIp = forwarded?.split(',')[0]?.trim();

      logger.info('API:Weather', `IP 定位中${clientIp ? `，客户端 IP: ${clientIp}` : ''}`);
      const location = await getIpLocation(clientIp);

      if (location) {
        sheng = location.sheng;
        place = location.shi;
        logger.info('API:Weather', `IP 定位结果: ${sheng} ${place}`);
      } else {
        // 兜底
        sheng = '广东';
        place = '韶关';
        logger.warn('API:Weather', 'IP 定位失败，使用默认城市');
      }
    }

    const params = new URLSearchParams({
      id: APIHZ_ID,
      key: APIHZ_KEY,
      sheng: sheng!,
      place: place!,
      day: '1',
    });

    const response = await fetch(`${BASE_URL}/tianqi/tqyb.php?${params.toString()}`);
    const data = await response.json();

    if (data.code === 200) {
      logger.info('API:Weather', `天气获取成功: ${data.shi} ${data.weather1} ${data.wd1}°`);
      return NextResponse.json({
        success: true,
        weather: {
          city: data.shi || place,
          weather1: data.weather1,
          weather2: data.weather2,
          wd1: data.wd1,
          wd2: data.wd2,
          winddirection1: data.winddirection1,
          windleve1: data.windleve1,
          weather1img: data.weather1img,
          nowinfo: data.nowinfo,
        },
      });
    }

    logger.warn('API:Weather', `天气查询失败: ${data.msg}`);
    return NextResponse.json({ success: false, error: data.msg });
  } catch (error) {
    logger.error('API:Weather', '天气请求异常', error);
    return NextResponse.json({ success: false, error: '获取天气失败' });
  }
}
