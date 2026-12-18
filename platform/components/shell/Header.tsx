"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BookOpen, Brain, Flame, Gamepad2, Home, Menu, Moon, Search, Settings, Sparkles, Sun, Swords, X } from "lucide-react";
import { actions, useAppState, useHydrated } from "@/lib/store";
import { currentStreak, dayKey, levelInfo, totalXp } from "@/lib/game";
import { SITE } from "@/lib/site";
import { openCommandPalette } from "./CommandPalette";

const NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/learn/", label: "Learn", icon: BookOpen },
  { href: "/problems/", label: "Problems", icon: Swords },
  { href: "/visualize/", label: "Visualize", icon: Sparkles },
  { href: "/arcade/", label: "Arcade", icon: Gamepad2 },
  { href: "/review/", label: "Review", icon: Brain },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href.replace(/\/$/, ""));
}

export function Header() {
  const pathname = usePathname();
  const state = useAppState();
  const hydrated = useHydrated();
  const [menuOpen, setMenuOpen] = useState(false);
  const level = levelInfo(totalXp(state));
  const streak = currentStreak(state.activity);
  const activeToday = !!state.activity[dayKey()];
  const dark = state.settings.theme === "dark";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/70 backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-70" />
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-3 px-4">
        <Link href="/" className="group flex items-center gap-2.5" aria-label={`${SITE.name} home`}>
          <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-md border border-accent/60 bg-bg glow">
            <span className="synth-sun absolute -bottom-3 h-9 w-9" />
            <span className="absolute inset-x-0 bottom-0 h-2 bg-[linear-gradient(var(--grid-line)_1px,transparent_1px),linear-gradient(90deg,var(--grid-line)_1px,transparent_1px)] bg-[length:6px_6px]" />
          </span>
          <span className="animate-flicker hidden font-logo text-[1.3rem] leading-none tracking-[0.06em] text-chrome sm:inline">{SITE.name}</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-0.5 lg:flex">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3 py-1.5 font-display text-[11px] uppercase tracking-[0.16em] transition ${
                  active ? "neon" : "text-muted hover:text-accent-2"
                }`}
              >
                {item.label}
                {active && <span className="absolute inset-x-3 -bottom-[11px] h-0.5 bg-accent shadow-[0_0_10px_var(--accent)]" />}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={openCommandPalette}
            className="flex h-9 items-center gap-2 rounded-xl border border-line bg-card px-3 text-sm text-subtle transition hover:border-line-strong hover:text-fg"
            aria-label="Search"
          >
            <Search size={15} />
            <span className="hidden md:inline">Search</span>
            <kbd className="hidden rounded border border-line px-1.5 font-mono text-[10px] md:inline">Ctrl K</kbd>
          </button>

          <Link
            href="/progress/"
            title={hydrated ? `${streak}-day streak${activeToday ? "" : " — do something today to keep it!"}` : "Streak"}
            className={`flex h-9 items-center gap-1 rounded-xl border px-2.5 text-sm font-bold transition ${
              hydrated && streak > 0 && activeToday
                ? "border-[var(--accent-3)]/40 bg-[var(--accent-3)]/10 text-[var(--accent-3)]"
                : "border-line bg-card text-subtle"
            }`}
          >
            <Flame size={16} className={hydrated && streak > 0 && activeToday ? "animate-wiggle" : ""} />
            {hydrated ? streak : 0}
          </Link>

          <Link
            href="/progress/"
            className="group hidden h-9 items-center gap-2 rounded-xl border border-line bg-card pl-1.5 pr-3 transition hover:border-accent/50 sm:flex"
            title={`${level.title}: ${level.intoLevel}/${level.levelSize} XP to the next level`}
          >
            <span className="grid h-6 min-w-6 place-items-center rounded bg-gradient-brand px-1 font-display text-[10px] text-white">
              {hydrated ? level.level : 1}
            </span>
            <span className="flex flex-col">
              <span className="font-mono text-[10px] leading-none text-accent-3">{String(hydrated ? level.xp : 0).padStart(6, "0")} XP</span>
              <span className="mt-1 h-1 w-16 overflow-hidden rounded-full bg-line">
                <span className="block h-full bg-gradient-brand shadow-[0_0_8px_var(--accent)] transition-all" style={{ width: `${hydrated ? level.progress * 100 : 0}%` }} />
              </span>
            </span>
          </Link>

          <button
            onClick={() => actions.updateSettings({ theme: dark ? "light" : "dark" })}
            className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-card text-muted transition hover:text-fg"
            aria-label="Toggle theme"
          >
            {hydrated && !dark ? <Moon size={16} /> : <Sun size={16} />}
          </button>
          <Link href="/settings/" className="hidden h-9 w-9 place-items-center rounded-xl border border-line bg-card text-muted transition hover:text-fg sm:grid" aria-label="Settings">
            <Settings size={16} />
          </Link>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-card text-muted lg:hidden"
            aria-label="Menu"
          >
            {menuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="animate-fade-up border-t border-line bg-bg px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[...NAV, { href: "/progress/", label: "Progress", icon: Flame }, { href: "/settings/", label: "Settings", icon: Settings }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium ${
                  isActive(pathname, item.href) ? "border-accent/50 bg-accent-soft text-fg" : "border-line bg-card text-muted"
                }`}
              >
                <item.icon size={16} />
                {item.label}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs text-subtle">{SITE.tagline}</p>
        </nav>
      )}
    </header>
  );
}
