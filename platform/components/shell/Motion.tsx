"use client";

// Smooth (inertia) scrolling with Lenis and scroll-reveal animations.
// Both switch off when the user turns on "Reduce motion" in Settings or the
// OS asks for reduced motion.

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { getState } from "@/lib/store";

function motionAllowed() {
  return !getState().settings.reduceMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Motion() {
  const pathname = usePathname();

  // ---- smooth scrolling ------------------------------------------------------
  useEffect(() => {
    let lenis: Lenis | null = null;
    const start = () => {
      if (lenis || !motionAllowed()) return;
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.11,
        wheelMultiplier: 0.95,
        anchors: { offset: -80 },
        allowNestedScroll: true,
        prevent: (node) => node.classList?.contains("cm-scroller") || node.hasAttribute?.("data-lenis-prevent"),
      });
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    };
    const stop = () => {
      lenis?.destroy();
      lenis = null;
      (window as unknown as { __lenis?: Lenis }).__lenis = undefined;
    };
    const sync = () => (motionAllowed() ? start() : stop());
    sync();
    window.addEventListener("algoquest:settings", sync);
    return () => {
      window.removeEventListener("algoquest:settings", sync);
      stop();
    };
  }, []);

  // New page: jump to the top without a long smooth glide.
  useEffect(() => {
    if (window.location.hash) return;
    (window as unknown as { __lenis?: Lenis }).__lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  // ---- scroll reveal -------------------------------------------------------------
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("reveal-on");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 },
    );
    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]:not(.revealed)").forEach((el, i) => {
        if (!el.style.getPropertyValue("--reveal-delay")) el.style.setProperty("--reveal-delay", `${Math.min(i % 8, 7) * 55}ms`);
        observer.observe(el);
      });
    };
    scan();
    // pages render client components after navigation; pick up new elements
    const mutations = new MutationObserver(scan);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname]);

  return null;
}

/** The fixed synthwave backdrop: sky gradient, stars, scrolling grid, scanlines. */
export function SynthBackdrop() {
  return (
    <>
      <div className="synth-sky" aria-hidden />
      <div className="synth-stars" aria-hidden />
      <div className="synth-grid" aria-hidden />
      <div className="synth-scanlines" aria-hidden />
    </>
  );
}
