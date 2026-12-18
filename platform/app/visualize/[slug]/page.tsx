import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Keyboard } from "lucide-react";
import { VISUALIZERS, getViz } from "@/lib/viz/registry";
import { getAllProblems, getCollection, getNote, noteHref } from "@/lib/content/load";
import { VizLoader } from "@/components/viz/VizLoader";
import { TrackVisit, VizDoneMark } from "@/components/content/ClientBits";
import { ProblemRows } from "@/components/content/ProblemRows";
import { Icon, IconTile } from "@/components/ui/Icon";

export const dynamicParams = false;

export function generateStaticParams() {
  return VISUALIZERS.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/visualize/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const v = getViz(slug);
  return { title: v ? `${v.title} visualizer` : "Visualizer", description: v?.description };
}

export default async function VizPage({ params }: PageProps<"/visualize/[slug]">) {
  const { slug } = await params;
  const viz = getViz(slug);
  if (!viz) notFound();
  const mod = getCollection(viz.module);
  const pattern = viz.relatedProblems ? new RegExp(viz.relatedProblems) : null;
  const related = pattern
    ? getAllProblems()
        .filter((p) => p.kind !== "lesson" && p.module === viz.module && pattern.test(p.slug))
        .slice(0, 8)
    : [];
  const notes = (viz.relatedNotes ?? []).map((id) => getNote(id.split("/")[0], id.split("/")[1])).filter((n) => n !== null);
  const idx = VISUALIZERS.findIndex((v) => v.slug === slug);
  const prev = VISUALIZERS[idx - 1];
  const next = VISUALIZERS[idx + 1];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-6">
      <TrackVisit href={`/visualize/${viz.slug}/`} title={viz.title} kind="viz" />
      <div className="flex flex-wrap items-center gap-4">
        <Link href="/visualize/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
          <ArrowLeft size={14} /> Visualizers
        </Link>
        <span className="label-retro hidden items-center gap-1.5 text-subtle sm:inline-flex">
          <Keyboard size={13} /> Space play/pause · ← → step · Home/End
        </span>
        <div className="ml-auto flex gap-2">
          {prev && (
            <Link href={`/visualize/${prev.slug}/`} className="btn-ghost px-3 py-1.5 text-xs font-semibold">
              ← {prev.title}
            </Link>
          )}
          {next && (
            <Link href={`/visualize/${next.slug}/`} className="btn-ghost px-3 py-1.5 text-xs font-semibold">
              {next.title} →
            </Link>
          )}
        </div>
      </div>

      <header className="mt-4 flex flex-wrap items-center gap-4">
        <IconTile name={viz.icon} color={mod?.color} size={64} className="animate-float" />
        <div className="min-w-0 flex-1">
          <h1 className="flex flex-wrap items-center gap-3 text-3xl drop-shadow-[0_0_18px_color-mix(in_oklab,var(--accent)_45%,transparent)]">
            {viz.title} <VizDoneMark slug={viz.slug} />
          </h1>
          <p className="mt-1 max-w-3xl text-muted">{viz.description}</p>
        </div>
        {mod && (
          <Link href={`/learn/${mod.slug}/`} className="btn-ghost px-3 py-2 text-sm font-semibold">
            <Icon name={mod.icon} size={15} style={{ color: mod.color }} /> {mod.title}
          </Link>
        )}
      </header>

      <div className="mt-6">
        <VizLoader slug={viz.slug} />
      </div>

      {(related.length > 0 || notes.length > 0) && (
        <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {related.length > 0 && (
            <section>
              <h2 className="text-xl">Now try it yourself</h2>
              <p className="mt-1 text-sm text-muted">Problems that use exactly this idea.</p>
              <div className="mt-4">
                <ProblemRows problems={related} />
              </div>
            </section>
          )}
          {notes.length > 0 && (
            <section>
              <h2 className="text-xl">Read the theory</h2>
              <div className="mt-4 space-y-2">
                {notes.map((n) => (
                  <Link key={n.id} href={noteHref(n)} className="card card-hover group flex items-center gap-3 p-4">
                    <BookOpen size={18} className="text-accent" />
                    <span className="flex-1 font-semibold">{n.title}</span>
                    <ArrowRight size={16} className="text-subtle transition group-hover:translate-x-1" />
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
