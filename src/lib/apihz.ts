/**
 * 接口盒子 API 服务
 * 官网：https://www.apihz.cn/
 */

const APIHZ_CONFIG = {
  id: process.env.NEXT_PUBLIC_APIHZ_ID || '10018228',
  key: process.env.NEXT_PUBLIC_APIHZ_KEY || '4223dc6fdd570f64605befe6b0f62c89',
  baseUrl: 'https://cn.apihz.cn/api',
};

interface HitokotoResult {
  content: string;
  source: string;
}

interface WeatherResult {
  city: string;
  weather1: string;
  weather2: string;
  wd1: string;
  wd2: string;
  winddirection1: string;
  windleve1: string;
  weather1img: string;
}

export const apihzApi = {
  /**
   * 获取随机一言
   */
  async getHitokoto(keyword?: string): Promise<HitokotoResult> {
    try {
      const params = new URLSearchParams({
        id: APIHZ_CONFIG.id,
        key: APIHZ_CONFIG.key,
        words: keyword || '人生',
      });

      const response = await fetch(
        `${APIHZ_CONFIG.baseUrl}/yiyan/ssapi.php?${params.toString()}`
      );
      const data = await response.json();

      if (data.code === 200) {
        return { content: data.msg, source: data.ly || '佚名' };
      }
      throw new Error(data.msg);
    } catch {
      return { content: '学而不思则罔，思而不学则殆。', source: '孔子' };
    }
  },

  /**
   * 获取天气预报（中国气象局）
   */
  async getWeather(sheng: string, place: string): Promise<WeatherResult | null> {
    try {
      const params = new URLSearchParams({
        id: APIHZ_CONFIG.id,
        key: APIHZ_CONFIG.key,
        sheng,
        place,
        day: '1',
      });

      const response = await fetch(
        `${APIHZ_CONFIG.baseUrl}/tianqi/tqyb.php?${params.toString()}`
      );
      const data = await response.json();

      if (data.code === 200) {
        return {
          city: data.shi || place,
          weather1: data.weather1,
          weather2: data.weather2,
          wd1: data.wd1,
          wd2: data.wd2,
          winddirection1: data.winddirection1,
          windleve1: data.windleve1,
          weather1img: data.weather1img,
        };
      }
      return null;
    } catch {
      return null;
    }
  },

  /**
   * 获取随机壁纸
   */
  async getWallpaper(imgtype: number = 0): Promise<string> {
    try {
      const params = new URLSearchParams({
        id: APIHZ_CONFIG.id,
        key: APIHZ_CONFIG.key,
        type: '1',
        imgtype: imgtype.toString(),
      });

      const response = await fetch(
        `${APIHZ_CONFIG.baseUrl}/img/apihzimgbz.php?${params.toString()}`
      );
      const data = await response.json();

      if (data.code === 200) {
        return data.msg;
      }
      throw new Error(data.msg);
    } catch {
      return '';
    }
  },

  /**
   * 查询IP归属地
   */
  async getIpLocation(ip?: string): Promise<string> {
    try {
      const params = new URLSearchParams({
        id: APIHZ_CONFIG.id,
        key: APIHZ_CONFIG.key,
      });
      if (ip) params.set('ip', ip);

      const response = await fetch(
        `${APIHZ_CONFIG.baseUrl}/ip/chaapi.php?${params.toString()}`
      );
      const data = await response.json();

      if (data.code === 200) {
        return `${data.guo} ${data.sheng} ${data.shi}`;
      }
      return '未知位置';
    } catch {
      return '未知位置';
    }
  },

  /**
   * 获取随机养生技巧
   */
  async getHealthTip(): Promise<{ title: string; content: string }> {
    try {
      const params = new URLSearchParams({
        id: APIHZ_CONFIG.id,
        key: APIHZ_CONFIG.key,
      });

      const response = await fetch(
        `${APIHZ_CONFIG.baseUrl}/jiankang/yangsheng.php?${params.toString()}`
      );
      const data = await response.json();

      if (data.code === 200) {
        return { title: data.title || '养生小贴士', content: data.content };
      }
      throw new Error(data.msg);
    } catch {
      return { title: '养生小贴士', content: '保持良好的作息习惯，早睡早起。' };
    }
  },

  /**
   * 获取随机个性签名
   */
  async getRandomQuote(): Promise<string> {
    try {
      const params = new URLSearchParams({
        id: APIHZ_CONFIG.id,
        key: APIHZ_CONFIG.key,
      });

      const response = await fetch(
        `${APIHZ_CONFIG.baseUrl}/zici/qianming.php?${params.toString()}`
      );
      const data = await response.json();

      if (data.code === 200) {
        return data.qm;
      }
      throw new Error(data.msg);
    } catch {
      return '生活不止眼前的苟且，还有诗和远方。';
    }
  },
};
