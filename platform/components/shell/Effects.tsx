"use client";

import { useEffect, useRef, useState } from "react";
import { onAppEvent, getState, applySettingsToDocument } from "@/lib/store";
import { useCatalog } from "@/lib/catalog-client";
import { IconTile } from "@/components/ui/Icon";

interface Toast {
  id: number;
  kind: "xp" | "achievement" | "info";
  title: string;
  body?: string;
  icon?: string;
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
      if (event.type === "xp") push({ kind: "xp", title: `+${event.amount} XP`, body: event.reason, icon: "zap" });
      else if (event.type === "achievement") {
        push({ kind: "achievement", title: event.achievement.title, body: event.achievement.description, icon: event.achievement.icon }, 5500);
        burst(canvasRef.current);
      } else if (event.type === "confetti") burst(canvasRef.current);
      else if (event.type === "toast") push({ kind: "info", title: event.message, icon: event.icon ?? "circle-check" });
    });
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[70] h-full w-full" />
      <div className="pointer-events-none fixed bottom-4 right-4 z-[65] flex w-[320px] max-w-[calc(100vw-2rem)] flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-pop pointer-events-auto flex items-center gap-3 rounded-lg border px-4 py-3 shadow-xl backdrop-blur-xl ${
              t.kind === "achievement" ? "border-accent-3/70 bg-elevated/95 shadow-[0_0_30px_-6px_var(--accent-3)]" : "border-accent/40 bg-elevated/95 shadow-[0_0_24px_-8px_var(--accent)]"
            }`}
          >
            <IconTile name={t.icon ?? "zap"} color={t.kind === "achievement" ? "var(--accent-3)" : t.kind === "xp" ? "var(--accent)" : "var(--accent-2)"} size={t.kind === "achievement" ? 44 : 36} />
            <div className="min-w-0">
              {t.kind === "achievement" && <div className="label-retro text-accent-3">Achievement unlocked</div>}
              <div className={`truncate font-display text-sm ${t.kind === "xp" ? "text-gradient" : ""}`}>{t.title}</div>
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

const COLORS = ["#ff2a6d", "#05d9e8", "#ffd319", "#b967ff", "#ff901f", "#2de2a6"];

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
