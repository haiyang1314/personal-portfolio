"use client";

import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { motion } from "framer-motion";
import { TimelineEntry } from "@/types";

interface TimelineProps {
  timeline: TimelineEntry[];
}

export function Timeline({ timeline }: TimelineProps) {
  return (
    <section className="container py-12 sm:py-16 md:py-20">
      <ScrollReveal>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6 sm:mb-8 px-4 text-foreground">个人经历</h2>
      </ScrollReveal>

      <div className="relative px-4">
        {/* 移动端：左侧线条 */}
        <div className="absolute left-6 sm:left-8 md:left-1/2 top-0 bottom-0 w-px bg-foreground/20 dark:bg-border" />
        <div className="space-y-8 sm:space-y-12">
          {timeline.map((entry, index) => (
            <ScrollReveal
              key={entry.id}
              delay={index * 0.15}
            >
              <div
                className={`relative flex flex-col sm:flex-row ${
                  index % 2 === 0 ? "md:flex-row-reverse" : ""
                }`}
              >
                {/* 移动端圆点 */}
                <motion.div
                  className={`absolute left-6 sm:left-8 md:left-1/2 w-3 h-3 rounded-full -translate-x-1.5 mt-1.5 sm:mt-1.5 ${
                    !entry.endDate ? "bg-accent-brand ring-2 ring-accent-brand/30" : "bg-primary"
                  }`}
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 + 0.3, type: "spring" }}
                />

                {/* 移动端：左侧留出空间，桌面端：一半宽度 */}
                <div className={`pl-12 sm:pl-16 md:pl-0 md:w-1/2 ${index % 2 === 0 ? "md:pl-12" : "md:pr-12"}`}>
                  <div className={`p-5 sm:p-6 rounded-xl glass backdrop-blur-xl border shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden ${
                    !entry.endDate
                      ? "border-accent-brand/30 dark:border-accent-brand/30"
                      : "border-white/20 dark:border-white/10"
                  }`}>
                    <h3 className="text-xl sm:text-2xl font-semibold text-foreground text-shadow">{entry.title}</h3>
                    <p className="text-base sm:text-lg text-foreground/70 dark:text-muted-foreground mb-2 text-shadow">{entry.organization}</p>
                    <p className="text-sm sm:text-base text-foreground/60 dark:text-muted-foreground mb-3 sm:mb-4 text-shadow">
                      {entry.startDate} - {!entry.endDate ? (
                        <span className="text-accent-brand font-medium">至今</span>
                      ) : entry.endDate}
                    </p>
                    <p className="text-sm sm:text-base text-foreground/80 dark:text-foreground text-shadow">{entry.description}</p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
