import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { Header } from "@/components/shell/Header";
import { CommandPalette } from "@/components/shell/CommandPalette";
import { Effects } from "@/components/shell/Effects";
import { SITE } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${SITE.name}: learn DSA by playing`, template: `%s · ${SITE.name}` },
  description: SITE.tagline,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b14" },
    { media: "(prefers-color-scheme: light)", color: "#f7f7fb" },
  ],
};

// Applied before first paint so there is no light/dark flash.
const THEME_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("algoquest:v1:state")||"{}").settings||{};var c=document.documentElement.classList;if(s.theme==="light")c.remove("dark");if(s.reduceMotion)c.add("reduce-motion")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="mt-16 border-t border-line">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-subtle">
            <p>
              <span className="font-semibold text-muted">{SITE.name}</span> runs entirely in your browser. Progress and code are saved
              on this device only. <Link href="/settings/" className="underline hover:text-fg">Back them up</Link>.
            </p>
            <p>
              Content from{" "}
              <a href={SITE.repoUrl} className="underline hover:text-fg" target="_blank" rel="noreferrer">
                ds-algo-resources
              </a>
            </p>
          </div>
        </footer>
        <CommandPalette />
        <Effects />
      </body>
    </html>
  );
}
