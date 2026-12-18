import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Sparkles, Swords } from "lucide-react";
import { getModules, getReferences } from "@/lib/content/load";
import { vizForModule } from "@/lib/viz/registry";
import { ModuleBar, ModuleRing, NotesReadCount } from "@/components/content/ClientBits";
import { Icon, IconTile } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  const modules = getModules();
  const references = getReferences();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <PageHeader kicker="Stage select" title="The roadmap" accent="from for-loops to graphs">
        {modules.length} modules, in the order they build on each other. Each one has concept notes, interactive visualizers and a
        problem set with full explanations and dry runs.
      </PageHeader>

      {/* Winding roadmap */}
      <ol className="relative mt-16">
        <div className="absolute bottom-6 left-[27px] top-6 w-0.5 bg-gradient-to-b from-accent via-accent-4 to-accent-2 shadow-[0_0_12px_var(--accent)] md:left-1/2 md:-translate-x-1/2" />
        {modules.map((m, i) => {
          const problems = m.sections.flatMap((s) => s.problems.filter((p) => p.kind !== "lesson").map((p) => p.slug));
          const lessons = m.sections.reduce((n, s) => n + s.problems.filter((p) => p.kind === "lesson").length, 0);
          const viz = vizForModule(m.slug);
          const left = i % 2 === 0;
          return (
            <li key={m.slug} className="relative mb-6 md:mb-10" data-reveal>
              <div className={`flex items-start gap-4 md:w-1/2 ${left ? "md:flex-row-reverse md:pr-10 md:text-right" : "md:ml-auto md:pl-10"}`}>
                <div className={`relative z-10 shrink-0 rounded-full bg-bg md:absolute md:top-3 ${left ? "md:-right-[26px]" : "md:-left-[26px]"}`}>
                  <ModuleRing slugs={problems} color={m.color} icon={m.icon} />
                </div>
                <Link href={`/learn/${m.slug}/`} className="card card-hover group relative flex-1 overflow-hidden p-5 hover:-translate-y-0.5">
                  <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${m.gradient}`} style={{ boxShadow: `0 0 14px ${m.color}` }} />
                  <div className={`label-retro flex items-center gap-2 ${left ? "md:justify-end" : ""}`} style={{ color: m.color }}>
                    Stage {String(m.number).padStart(2, "0")}
                  </div>
                  <h2 className="mt-1.5 text-lg">
                    {m.title}
                    <ArrowRight size={16} className="ml-1 inline opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
                  </h2>
                  <p className="mt-1.5 text-sm text-muted">{m.blurb}</p>
                  <div className={`mt-3 flex flex-wrap gap-3 font-mono text-[11px] text-subtle ${left ? "md:justify-end" : ""}`}>
                    {problems.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Swords size={12} /> {problems.length} problems
                      </span>
                    )}
                    {lessons > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <BookOpen size={12} /> {lessons} lessons
                      </span>
                    )}
                    {m.notes.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <BookOpen size={12} /> <NotesReadCount ids={m.notes.map((n) => n.id)} /> notes read
                      </span>
                    )}
                    {viz.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Sparkles size={12} /> {viz.length} visualizer{viz.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  {problems.length > 0 && (
                    <div className="mt-3">
                      <ModuleBar slugs={problems} color={m.color} />
                    </div>
                  )}
                </Link>
              </div>
            </li>
          );
        })}
      </ol>

      <section className="mt-20">
        <p className="label-retro text-accent-2">Bonus levels</p>
        <h2 className="mt-2 text-2xl">Reference shelves</h2>
        <p className="mt-1 text-muted">The theory and the language, for when you want to go deeper.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {references.map((r) => (
            <Link key={r.slug} href={`/learn/${r.slug}/`} className="card card-hover group relative overflow-hidden p-6 hover:-translate-y-0.5" data-reveal>
              <div className={`absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${r.gradient} opacity-20 blur-2xl transition group-hover:opacity-40`} />
              <IconTile name={r.icon} color={r.color} size={52} />
              <h3 className="mt-4 text-xl">{r.title}</h3>
              <p className="mt-1 text-sm text-muted">{r.blurb}</p>
              <p className="label-retro mt-4 flex items-center gap-1.5 text-subtle">
                <Icon name="book-open" size={12} /> <NotesReadCount ids={r.notes.map((n) => n.id)} /> chapters read
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
