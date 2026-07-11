"use client";

import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { About as AboutType } from "@/types";

interface AboutProps {
  about: AboutType;
}

export function About({ about }: AboutProps) {
  return (
    <section className="container py-8 sm:py-12 md:py-20 pb-16 md:pb-12">
      <div className="max-w-3xl mx-auto px-4">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2 text-gray-900 dark:text-white text-shadow-strong">关于我</h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mb-4 sm:mb-6 md:mb-8 font-medium tracking-wide uppercase text-shadow">About Me</p>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <p className="text-sm sm:text-base md:text-lg text-gray-800 dark:text-gray-200 leading-relaxed mb-4 sm:mb-6 text-shadow">
            {about.bio}
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
