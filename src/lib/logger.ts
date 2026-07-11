type LogLevel = "info" | "warn" | "error" | "debug";

const isBrowser = typeof window !== "undefined";

const SERVER_COLORS: Record<LogLevel, string> = {
  info: "\x1b[36m",
  warn: "\x1b[33m",
  error: "\x1b[31m",
  debug: "\x1b[90m",
};
const SERVER_RESET = "\x1b[0m";

function formatTime(): string {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}

function log(level: LogLevel, tag: string, message: string, data?: unknown) {
  const time = formatTime();
  const levelLabel = level.toUpperCase();

  // 浏览器控制台不支持 ANSI 转义序列，统一输出纯文本
  const prefix = isBrowser
    ? `[${time}] [${levelLabel}] [${tag}]`
    : `${SERVER_COLORS[level]}[${time}] [${levelLabel}] [${tag}]${SERVER_RESET}`;

  const args: unknown[] = [prefix, message];
  if (data !== undefined) args.push(data);

  if (level === "error") console.error(...args);
  else if (level === "warn") console.warn(...args);
  else console.log(...args);
}

export const logger = {
  info: (tag: string, message: string, data?: unknown) => log("info", tag, message, data),
  warn: (tag: string, message: string, data?: unknown) => log("warn", tag, message, data),
  error: (tag: string, message: string, data?: unknown) => log("error", tag, message, data),
  debug: (tag: string, message: string, data?: unknown) => log("debug", tag, message, data),
};
