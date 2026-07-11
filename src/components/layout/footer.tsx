import { Github, Linkedin, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/20 dark:border-border py-4 sm:py-6 md:py-8 hidden md:block">
      <div className="container flex flex-col items-center justify-between gap-4 px-4 md:flex-row">
        <p className="text-center text-sm sm:text-base text-foreground/60 dark:text-muted-foreground">
          © {new Date().getFullYear()} 紫阳. 保留所有权利。
        </p>
        <div className="flex gap-4">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" aria-label="GitHub主页">
            <Github className="h-4 w-4 sm:h-5 sm:w-5 text-foreground/60 dark:text-muted-foreground hover:text-foreground transition-colors" />
          </a>
          <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn主页">
            <Linkedin className="h-4 w-4 sm:h-5 sm:w-5 text-foreground/60 dark:text-muted-foreground hover:text-foreground transition-colors" />
          </a>
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" aria-label="Twitter主页">
            <Twitter className="h-4 w-4 sm:h-5 sm:w-5 text-foreground/60 dark:text-muted-foreground hover:text-foreground transition-colors" />
          </a>
        </div>
      </div>
    </footer>
  );
}
