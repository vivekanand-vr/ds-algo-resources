import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VISUALIZERS } from "@/lib/viz/registry";
import { getModules } from "@/lib/content/load";
import { VizDoneMark } from "@/components/content/ClientBits";
import { DifficultyBadge } from "@/components/ui/badges";

export const metadata: Metadata = { title: "Visualizers" };

export default function VisualizePage() {
  const modules = getModules();
  const groups = modules
    .map((m) => ({ module: m, viz: VISUALIZERS.filter((v) => v.module === m.slug) }))
    .filter((g) => g.viz.length > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="animate-fade-up max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">Visualizers</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
          Watch algorithms <span className="text-gradient">think</span>.
        </h1>
        <p className="mt-4 text-lg text-muted">
          {VISUALIZERS.length} step-through animations. Type your own input, press play, scrub the timeline and follow the highlighted
          line of code. Space plays and pauses, arrow keys step.
        </p>
      </header>

      <div className="mt-12 space-y-12">
        {groups.map(({ module, viz }) => (
          <section key={module.slug}>
            <Link href={`/learn/${module.slug}/`} className="group inline-flex items-center gap-2 text-lg font-bold">
              <span className="text-2xl">{module.emoji}</span> {module.title}
              <ArrowRight size={16} className="opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
            </Link>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {viz.map((v) => (
                <Link
                  key={v.slug}
                  href={`/visualize/${v.slug}/`}
                  className="card group relative overflow-hidden p-5 transition hover:-translate-y-1 hover:border-line-strong hover:shadow-xl hover:shadow-black/5"
                >
                  <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${module.gradient} opacity-15 blur-2xl transition group-hover:opacity-35`} />
                  <div className="relative flex items-start justify-between">
                    <span className="text-4xl transition duration-300 group-hover:-rotate-6 group-hover:scale-110">{v.emoji}</span>
                    <VizDoneMark slug={v.slug} />
                  </div>
                  <h2 className="relative mt-4 text-lg font-bold">{v.title}</h2>
                  <p className="relative mt-1 text-sm text-muted">{v.description}</p>
                  <div className="relative mt-4 flex flex-wrap items-center gap-1.5">
                    <DifficultyBadge difficulty={v.difficulty} />
                    {v.tags.slice(0, 3).map((t) => (
                      <span key={t} className="rounded-full bg-card-hover px-2 py-0.5 text-[11px] text-muted">
                        {t}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
