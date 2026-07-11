import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { VisitorProvider } from "@/contexts/visitor-context";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { WallpaperBackground } from "@/components/layout/wallpaper-background";
import { BackToTop } from "@/components/ui/back-to-top";
import { VisitorGuard } from "@/components/visitor-guard";
import { Tracker } from "@/components/tracker";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "个人作品集",
  description: "全栈开发工程师的个人作品集网站",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <VisitorProvider>
            <VisitorGuard>
              <Tracker />
              <WallpaperBackground />
              <div className="relative z-10 flex min-h-screen flex-col">
                <Navbar />
                <main className="flex-1">{children}</main>
                <Footer />
                <BackToTop />
              </div>
            </VisitorGuard>
          </VisitorProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
