import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { logger } from "@/lib/logger";

const COOKIE_NAME = "portfolio-visitor";

export async function POST(req: NextRequest) {
  try {
    const { name } = await req.json();
    if (!name || typeof name !== "string") {
      logger.warn("API:Visitor", "POST 请求缺少有效 name 参数");
      return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const trimmed = name.trim();
    logger.info("API:Visitor", `设置访客 cookie: "${trimmed}"`);

    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, encodeURIComponent(trimmed), {
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 天
      sameSite: "lax",
    });

    return NextResponse.json({ success: true, name: trimmed });
  } catch (err) {
    logger.error("API:Visitor", "POST 请求处理失败", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME);

  if (!cookie) {
    return NextResponse.json({ name: null });
  }

  const name = decodeURIComponent(cookie.value);
  logger.debug("API:Visitor", `读取访客 cookie: "${name}"`);
  return NextResponse.json({ name });
}

export async function DELETE() {
  logger.info("API:Visitor", "清除访客 cookie");

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });

  return NextResponse.json({ success: true });
}
