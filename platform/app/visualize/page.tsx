import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VISUALIZERS } from "@/lib/viz/registry";
import { getModules } from "@/lib/content/load";
import { VizDoneMark } from "@/components/content/ClientBits";
import { DifficultyBadge } from "@/components/ui/badges";
import { IconTile } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Visualizers" };

export default function VisualizePage() {
  const modules = getModules();
  const groups = modules
    .map((m) => ({ module: m, viz: VISUALIZERS.filter((v) => v.module === m.slug) }))
    .filter((g) => g.viz.length > 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <PageHeader kicker="Attract mode" title="Watch algorithms" accent="think">
        {VISUALIZERS.length} step-through animations. Type your own input, press play, scrub the timeline and follow the highlighted line
        of code. Space plays and pauses, arrow keys step.
      </PageHeader>

      <div className="mt-14 space-y-14">
        {groups.map(({ module, viz }) => (
          <section key={module.slug}>
            <Link href={`/learn/${module.slug}/`} className="group inline-flex items-center gap-3">
              <IconTile name={module.icon} color={module.color} size={34} />
              <span className="font-display text-sm uppercase tracking-[0.14em]">{module.title}</span>
              <ArrowRight size={16} className="opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
            </Link>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {viz.map((v) => (
                <Link
                  key={v.slug}
                  href={`/visualize/${v.slug}/`}
                  data-reveal
                  className="card card-hover group relative overflow-hidden p-5 hover:-translate-y-1"
                >
                  <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br ${module.gradient} opacity-15 blur-2xl transition group-hover:opacity-40`} />
                  <div className="relative flex items-start justify-between">
                    <IconTile name={v.icon} color={module.color} size={48} className="transition duration-300 group-hover:scale-110" />
                    <VizDoneMark slug={v.slug} />
                  </div>
                  <h2 className="relative mt-4 text-base">{v.title}</h2>
                  <p className="relative mt-1.5 text-sm text-muted">{v.description}</p>
                  <div className="relative mt-4 flex flex-wrap items-center gap-1.5">
                    <DifficultyBadge difficulty={v.difficulty} />
                    {v.tags.slice(0, 3).map((t) => (
                      <span key={t} className="rounded border border-line px-2 py-0.5 font-mono text-[10px] text-muted">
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
