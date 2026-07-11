import { sealData, unsealData } from 'iron-session';
import { cookies } from 'next/headers';
import { Session } from '@/types';

const SESSION_PASSWORD = process.env.SESSION_SECRET || '至少32位的随机字符串用于加密会话';
const COOKIE_NAME = 'portfolio-session';
const SESSION_EXPIRY_MS = 60 * 60 * 1000; // 1小时

export async function getSession(): Promise<Session | null> {
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get(COOKIE_NAME);
  
  if (!sessionCookie) {
    return null;
  }

  try {
    const session = await unsealData<Session>(sessionCookie.value, {
      password: SESSION_PASSWORD,
    });

    // 检查会话是否过期
    if (session.loginAt && Date.now() - session.loginAt > SESSION_EXPIRY_MS) {
      return null; // 会话已过期
    }

    return session;
  } catch {
    return null;
  }
}

export async function createSession(isLoggedIn: boolean): Promise<string> {
  const session: Session = { 
    isLoggedIn,
    loginAt: Date.now(),
  };
  const sealed = await sealData(session, {
    password: SESSION_PASSWORD,
    ttl: 60 * 60 * 24 * 7, // 7 天（iron-session 的 TTL，实际由 loginAt 控制）
  });
  return sealed;
}

export async function destroySession(): Promise<string> {
  const session: Session = { isLoggedIn: false };
  const sealed = await sealData(session, {
    password: SESSION_PASSWORD,
    ttl: 0, // 立即过期
  });
  return sealed;
}

export function isAdmin(session: Session | null): boolean {
  return session?.isLoggedIn === true;
}
