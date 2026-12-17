import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Clock, Sparkles, Swords } from "lucide-react";
import { getCollection, getCollections, getModules, noteHref } from "@/lib/content/load";
import { vizForModule } from "@/lib/viz/registry";
import { ModuleRing, NoteReadMark, NotesReadCount, SolvedCount, VizDoneMark } from "@/components/content/ClientBits";
import { ProblemRows } from "@/components/content/ProblemRows";
import { DifficultyBadge } from "@/components/ui/badges";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCollections().map((c) => ({ collection: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[collection]">): Promise<Metadata> {
  const { collection } = await params;
  const c = getCollection(collection);
  return { title: c?.title ?? "Learn", description: c?.blurb };
}

export default async function CollectionPage({ params }: PageProps<"/learn/[collection]">) {
  const { collection: slug } = await params;
  const c = getCollection(slug);
  if (!c) notFound();

  const allProblems = c.sections.flatMap((s) => s.problems);
  const judged = allProblems.filter((p) => p.kind !== "lesson").map((p) => p.slug);
  const viz = vizForModule(c.slug);
  const modules = getModules();
  const idx = modules.findIndex((m) => m.slug === c.slug);
  const prev = idx > 0 ? modules[idx - 1] : null;
  const next = idx >= 0 && idx < modules.length - 1 ? modules[idx + 1] : null;
  const firstNote = c.notes.find((n) => !n.isOverview) ?? c.notes[0];
  const firstProblem = allProblems.find((p) => p.kind !== "lesson") ?? allProblems[0];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/learn/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-fg">
        <ArrowLeft size={14} /> All modules
      </Link>

      {/* Banner */}
      <header className="card relative mt-4 overflow-hidden p-6 sm:p-8">
        <div className={`absolute inset-0 bg-gradient-to-br ${c.gradient} opacity-[0.12]`} />
        <div className={`absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gradient-to-br ${c.gradient} opacity-25 blur-3xl`} />
        <div className="relative flex flex-wrap items-center gap-6">
          <span className="animate-float text-6xl drop-shadow-lg sm:text-7xl">{c.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-subtle">
              {c.kind === "module" ? `Module ${String(c.number).padStart(2, "0")}` : "Reference"}
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">{c.title}</h1>
            <p className="mt-2 max-w-2xl text-muted">{c.blurb}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {firstNote && (
                <Link href={noteHref(firstNote)} className="inline-flex items-center gap-1.5 rounded-xl bg-fg px-4 py-2 text-sm font-semibold text-bg transition hover:opacity-90">
                  <BookOpen size={15} /> Start reading
                </Link>
              )}
              {firstProblem && (
                <Link href={`/problems/${firstProblem.slug}/`} className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-4 py-2 text-sm font-semibold transition hover:border-line-strong">
                  <Swords size={15} /> {firstProblem.kind === "lesson" ? "Open first lesson" : "First problem"}
                </Link>
              )}
              {viz[0] && (
                <Link href={`/visualize/${viz[0].slug}/`} className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card px-4 py-2 text-sm font-semibold transition hover:border-line-strong">
                  <Sparkles size={15} /> Watch it animate
                </Link>
              )}
            </div>
          </div>
          {judged.length > 0 && (
            <div className="flex flex-col items-center gap-1">
              <ModuleRing slugs={judged} color={c.color} size={96} />
              <span className="text-xs text-subtle">
                <SolvedCount slugs={judged} /> solved
              </span>
            </div>
          )}
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-10">
          {/* Notes */}
          {c.notes.length > 0 && (
            <section>
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-bold tracking-tight">{c.kind === "module" ? "Concept notes" : "Chapters"}</h2>
                <span className="text-sm text-subtle">
                  <NotesReadCount ids={c.notes.map((n) => n.id)} /> read
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {c.notes.map((n, i) => (
                  <Link key={n.id} href={noteHref(n)} className="card group flex gap-3 p-4 transition hover:-translate-y-0.5 hover:border-line-strong">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-soft font-mono text-sm font-bold text-accent">
                      {n.isOverview ? "★" : String(i + (c.notes[0]?.isOverview ? 0 : 1)).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="font-semibold leading-snug group-hover:text-accent">{n.isOverview ? "Overview & technique guide" : n.title}</span>
                        <NoteReadMark id={n.id} />
                      </span>
                      <span className="mt-1 line-clamp-2 text-xs text-muted">{n.description}</span>
                      <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-subtle">
                        <Clock size={11} /> {n.minutes} min
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Problems */}
          {c.sections.map((s) => (
            <section key={s.slug} id={s.slug} className="scroll-mt-20">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight">
                  {s.title}
                  {s.problems.some((p) => p.kind !== "lesson") && <DifficultyBadge difficulty={s.difficulty} />}
                </h2>
                {s.problems.some((p) => p.kind !== "lesson") && (
                  <span className="text-sm text-subtle">
                    <SolvedCount slugs={s.problems.filter((p) => p.kind !== "lesson").map((p) => p.slug)} /> solved
                  </span>
                )}
              </div>
              <div className="mt-4">
                <ProblemRows problems={s.problems} />
              </div>
            </section>
          ))}
        </div>

        <aside className="space-y-6">
          {viz.length > 0 && (
            <div className="card p-5">
              <h3 className="flex items-center gap-2 font-bold">
                <Sparkles size={16} className="text-accent" /> Visualizers
              </h3>
              <div className="mt-3 space-y-2">
                {viz.map((v) => (
                  <Link key={v.slug} href={`/visualize/${v.slug}/`} className="group flex items-center gap-3 rounded-xl border border-line p-3 transition hover:border-accent/50 hover:bg-accent-soft">
                    <span className="text-2xl transition group-hover:scale-110">{v.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{v.title}</span>
                      <VizDoneMark slug={v.slug} />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
          {c.kind === "module" && (
            <div className="card p-5 text-sm">
              <h3 className="font-bold">How to work through this module</h3>
              <ol className="mt-3 space-y-2 text-muted">
                <li>1. Read the overview to see which technique fits which problem.</li>
                <li>2. Watch the visualizer until the pointer moves feel obvious.</li>
                <li>3. Solve problems in order. Use hints before the full solution.</li>
                <li>4. Step through the dry run, then mark it solved for XP and a review slot.</li>
              </ol>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            {prev ? (
              <Link href={`/learn/${prev.slug}/`} className="card p-3 text-sm transition hover:border-line-strong">
                <span className="flex items-center gap-1 text-xs text-subtle">
                  <ArrowLeft size={12} /> Previous
                </span>
                <span className="mt-1 block truncate font-semibold">
                  {prev.emoji} {prev.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={`/learn/${next.slug}/`} className="card p-3 text-right text-sm transition hover:border-line-strong">
                <span className="flex items-center justify-end gap-1 text-xs text-subtle">
                  Next <ArrowRight size={12} />
                </span>
                <span className="mt-1 block truncate font-semibold">
                  {next.emoji} {next.title}
                </span>
              </Link>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
