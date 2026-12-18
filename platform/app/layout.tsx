import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Audiowide, Chakra_Petch, Monoton, Space_Mono } from "next/font/google";
import { Header } from "@/components/shell/Header";
import { CommandPalette } from "@/components/shell/CommandPalette";
import { Effects } from "@/components/shell/Effects";
import { Motion, SynthBackdrop } from "@/components/shell/Motion";
import { SITE } from "@/lib/site";
import "./globals.css";

// 80s synthwave type: neon logo, wide display headings, techno body, mono code.
const neon = Monoton({ variable: "--font-neon-face", weight: "400", subsets: ["latin"] });
const heading = Audiowide({ variable: "--font-heading", weight: "400", subsets: ["latin"] });
const body = Chakra_Petch({ variable: "--font-body", weight: ["400", "500", "600", "700"], subsets: ["latin"] });
const code = Space_Mono({ variable: "--font-code", weight: ["400", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${SITE.name}: learn DSA by playing`, template: `%s · ${SITE.name}` },
  description: SITE.tagline,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0220" },
    { media: "(prefers-color-scheme: light)", color: "#fff3fb" },
  ],
};

// Applied before first paint so there is no theme flash.
const THEME_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("algoquest:v1:state")||"{}").settings||{};var c=document.documentElement.classList;if(s.theme==="light")c.remove("dark");if(s.reduceMotion)c.add("reduce-motion");if(s.scanlines===false)c.add("no-scanlines")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${neon.variable} ${heading.variable} ${body.variable} ${code.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <SynthBackdrop />
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="mt-20 border-t border-line bg-bg/70 backdrop-blur">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-6 text-xs text-subtle">
            <p>
              <span className="font-logo text-sm text-chrome">{SITE.name}</span>
              <span className="ml-3">Runs entirely in your browser. Progress and code are saved on this device only.</span>{" "}
              <Link href="/settings/" className="text-accent-2 underline-offset-2 hover:underline">
                Back them up
              </Link>
            </p>
            <p className="label-retro">
              Content from{" "}
              <a href={SITE.repoUrl} className="text-accent-2 hover:underline" target="_blank" rel="noreferrer">
                ds-algo-resources
              </a>
            </p>
          </div>
        </footer>
        <CommandPalette />
        <Effects />
        <Motion />
      </body>
    </html>
  );
}
