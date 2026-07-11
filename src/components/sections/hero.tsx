"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin, Twitter } from "lucide-react";
import { About } from "@/types";
import { useVisitor } from "@/contexts/visitor-context";

interface HeroProps {
  about: About;
}

export function Hero({ about }: HeroProps) {
  const { visitorName } = useVisitor();
  const displayName = visitorName || about.name;
  const [displayedMotto, setDisplayedMotto] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!about.motto) return;

    let index = 0;
    const text = about.motto;
    setDisplayedMotto("");
    setIsTyping(true);

    const typeChar = () => {
      if (index < text.length) {
        setDisplayedMotto(text.slice(0, index + 1));
        index++;
        setTimeout(typeChar, 100);
      } else {
        setIsTyping(false);
      }
    };

    // 延迟开始打字，等待名字动画完成
    const timer = setTimeout(typeChar, 800);

    return () => clearTimeout(timer);
  }, [about.motto]);

  return (
    <section className="relative min-h-[40vh] sm:min-h-[50vh] md:min-h-[60vh] flex items-center justify-center overflow-hidden py-6 sm:py-8 md:py-12">
      {/* 渐变背景 */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-background to-secondary/8" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(var(--hero-glow)/0.15),transparent_70%)]" />

      {/* 毛玻璃内容卡片 */}
      <motion.div
        className="relative z-10 flex flex-col sm:flex-row items-center sm:items-center justify-center sm:justify-between gap-4 sm:gap-6 md:gap-10 text-center sm:text-left px-5 sm:px-8 md:px-12 py-6 sm:py-8 md:py-10 rounded-2xl sm:rounded-3xl glass-strong mx-4 max-w-5xl w-full"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {/* 左侧：头像 + 名字 + 介绍 */}
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 md:gap-6">
          {about.avatarUrl ? (
            <motion.img
              src={about.avatarUrl}
              alt={displayName}
              className="w-16 h-16 sm:w-18 sm:h-18 md:w-24 md:h-24 rounded-full object-cover ring-2 ring-white/20 flex-shrink-0"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          ) : (
            <motion.div
              className="w-16 h-16 sm:w-18 sm:h-18 md:w-24 md:h-24 rounded-full bg-white/10 backdrop-blur flex items-center justify-center ring-2 ring-white/20 flex-shrink-0"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <span className="text-2xl sm:text-3xl font-bold text-foreground">
                {displayName.charAt(0)}
              </span>
            </motion.div>
          )}

          <div className="flex flex-col items-center sm:items-start">
            <div className="flex items-center gap-3 sm:gap-4 md:gap-5 flex-wrap justify-center sm:justify-start">
              <motion.h1
                className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-gray-900 dark:text-white text-shadow-strong"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
              >
                {displayName}
              </motion.h1>
              {about.motto && (
                <motion.span
                  className="text-sm sm:text-base md:text-lg text-gray-700 dark:text-gray-200 italic text-shadow"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.8 }}
                >
                  {displayedMotto}
                  {isTyping && <span className="animate-pulse">|</span>}
                </motion.span>
              )}
            </div>

            <motion.p
              className="text-sm sm:text-base md:text-lg text-gray-800 dark:text-gray-100 mt-2 sm:mt-3 md:mt-4 text-shadow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
            >
              {about.headline}
            </motion.p>
          </div>
        </div>

        {/* 右侧：社交链接 */}
        <motion.div
          className="flex gap-2 sm:gap-3 md:gap-4 flex-shrink-0"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
        >
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub主页" className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <Github className="h-4 w-4 sm:h-5 sm:w-5 text-foreground/70 hover:text-foreground transition-colors" />
          </a>
          <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn主页" className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <Linkedin className="h-4 w-4 sm:h-5 sm:w-5 text-foreground/70 hover:text-foreground transition-colors" />
          </a>
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter主页" className="p-2 sm:p-2.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
            <Twitter className="h-4 w-4 sm:h-5 sm:w-5 text-foreground/70 hover:text-foreground transition-colors" />
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}
