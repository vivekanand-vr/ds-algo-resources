"use client";

import { useEffect, useRef, useState } from "react";
import { onAppEvent, getState, applySettingsToDocument } from "@/lib/store";
import { useCatalog } from "@/lib/catalog-client";

interface Toast {
  id: number;
  kind: "xp" | "achievement" | "info";
  title: string;
  body?: string;
  emoji?: string;
}

/** Toasts, confetti, settings bootstrap and catalog warm-up. */
export function Effects() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useCatalog(); // load the catalog early so achievements can be evaluated

  useEffect(() => {
    applySettingsToDocument(getState().settings);
    let id = 0;
    const push = (toast: Omit<Toast, "id">, ms = 3200) => {
      const t = { ...toast, id: ++id };
      setToasts((list) => [...list.slice(-3), t]);
      window.setTimeout(() => setToasts((list) => list.filter((x) => x.id !== t.id)), ms);
    };
    return onAppEvent((event) => {
      if (event.type === "xp") push({ kind: "xp", title: `+${event.amount} XP`, body: event.reason, emoji: "⚡" });
      else if (event.type === "achievement") {
        push({ kind: "achievement", title: event.achievement.title, body: event.achievement.description, emoji: event.achievement.emoji }, 5500);
        burst(canvasRef.current);
      } else if (event.type === "confetti") burst(canvasRef.current);
      else if (event.type === "toast") push({ kind: "info", title: event.message, emoji: event.emoji });
    });
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[70] h-full w-full" />
      <div className="pointer-events-none fixed bottom-4 right-4 z-[65] flex w-[320px] max-w-[calc(100vw-2rem)] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-pop pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 shadow-xl backdrop-blur-xl ${
              t.kind === "achievement" ? "border-amber-400/50 bg-gradient-to-r from-amber-400/20 to-pink-500/20" : "border-line bg-elevated/95"
            }`}
          >
            <span className={`grid shrink-0 place-items-center rounded-xl ${t.kind === "achievement" ? "h-11 w-11 bg-amber-400/25 text-2xl" : "h-9 w-9 bg-accent-soft text-lg"}`}>
              {t.emoji}
            </span>
            <div className="min-w-0">
              {t.kind === "achievement" && <div className="text-[10px] font-bold uppercase tracking-widest text-amber-500">Achievement unlocked</div>}
              <div className={`truncate font-bold ${t.kind === "xp" ? "text-gradient" : ""}`}>{t.title}</div>
              {t.body && <div className="truncate text-xs text-muted">{t.body}</div>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Confetti: a tiny canvas particle burst (no dependency)
// ---------------------------------------------------------------------------

const COLORS = ["#a78bfa", "#f472b6", "#fbbf24", "#34d399", "#60a5fa", "#fb7185"];

function burst(canvas: HTMLCanvasElement | null) {
  const { settings } = getState();
  if (!canvas || !settings.confetti || settings.reduceMotion) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);

  const particles = Array.from({ length: 140 }, (_, i) => {
    const fromLeft = i % 2 === 0;
    return {
      x: fromLeft ? 0 : window.innerWidth,
      y: window.innerHeight * 0.75,
      vx: (fromLeft ? 1 : -1) * (4 + Math.random() * 9),
      vy: -(9 + Math.random() * 10),
      size: 5 + Math.random() * 6,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      color: COLORS[i % COLORS.length],
      shape: Math.random() > 0.5 ? "rect" : "circle",
    };
  });

  const start = performance.now();
  function frame(now: number) {
    const elapsed = now - start;
    ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of particles) {
      p.vy += 0.32;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;
      ctx!.save();
      ctx!.globalAlpha = Math.max(0, 1 - elapsed / 2600);
      ctx!.translate(p.x, p.y);
      ctx!.rotate(p.rotation);
      ctx!.fillStyle = p.color;
      if (p.shape === "rect") ctx!.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else {
        ctx!.beginPath();
        ctx!.arc(0, 0, p.size / 2.5, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.restore();
    }
    if (elapsed < 2600) requestAnimationFrame(frame);
    else ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
  requestAnimationFrame(frame);
}
