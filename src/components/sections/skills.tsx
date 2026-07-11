"use client";

import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { motion } from "framer-motion";
import { About } from "@/types";

interface SkillsProps {
  about: About;
}

export function Skills({ about }: SkillsProps) {
  return (
    <section className="container py-8 sm:py-12 md:py-20 pb-24 md:pb-12">
      <div className="max-w-4xl mx-auto px-4">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4 sm:mb-6 md:mb-8 text-gray-900 dark:text-white text-shadow">技能专长</h2>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="flex flex-wrap gap-1.5 sm:gap-2 md:gap-3">
            {about.skills.map((skill, index) => (
              <motion.div
                key={skill}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
              >
                <Badge
                  variant="secondary"
                  className="text-xs sm:text-sm md:text-base px-2 sm:px-3 md:px-4 py-1 sm:py-1.5 md:py-2 cursor-default bg-white/20 dark:bg-white/10 border border-white/30 dark:border-white/20 text-gray-800 dark:text-gray-100 text-shadow"
                >
                  {skill}
                </Badge>
              </motion.div>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
