import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Sparkles, Swords } from "lucide-react";
import { getModules, getReferences } from "@/lib/content/load";
import { vizForModule } from "@/lib/viz/registry";
import { ModuleBar, ModuleRing, NotesReadCount } from "@/components/content/ClientBits";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  const modules = getModules();
  const references = getReferences();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="animate-fade-up max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">The roadmap</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
          From <span className="text-gradient">for-loops</span> to graphs.
        </h1>
        <p className="mt-4 text-lg text-muted">
          {modules.length} modules, in the order they build on each other. Each one has concept notes, interactive visualizers and a
          problem set with full explanations and dry runs.
        </p>
      </header>

      {/* Winding roadmap */}
      <ol className="relative mt-14">
        <div className="absolute bottom-6 left-[27px] top-6 w-0.5 bg-gradient-to-b from-accent via-accent-2 to-accent-3 opacity-40 md:left-1/2 md:-translate-x-1/2" />
        {modules.map((m, i) => {
          const problems = m.sections.flatMap((s) => s.problems.filter((p) => p.kind !== "lesson").map((p) => p.slug));
          const lessons = m.sections.reduce((n, s) => n + s.problems.filter((p) => p.kind === "lesson").length, 0);
          const viz = vizForModule(m.slug);
          const left = i % 2 === 0;
          return (
            <li key={m.slug} className="relative mb-6 md:mb-10">
              <div className={`flex items-start gap-4 md:w-1/2 ${left ? "md:flex-row-reverse md:pr-10 md:text-right" : "md:ml-auto md:pl-10"}`}>
                <div className={`relative z-10 shrink-0 rounded-full bg-bg md:absolute md:top-3 ${left ? "md:-right-[26px]" : "md:-left-[26px]"}`}>
                  <ModuleRing slugs={problems} color={m.color} emoji={m.emoji} />
                </div>
                <Link
                  href={`/learn/${m.slug}/`}
                  className="card group relative flex-1 overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-line-strong hover:shadow-xl hover:shadow-black/5"
                >
                  <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${m.gradient}`} />
                  <div className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-subtle ${left ? "md:justify-end" : ""}`}>
                    Module {String(m.number).padStart(2, "0")}
                  </div>
                  <h2 className="mt-1 text-xl font-bold tracking-tight">
                    {m.title}
                    <ArrowRight size={16} className="ml-1 inline opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
                  </h2>
                  <p className="mt-1.5 text-sm text-muted">{m.blurb}</p>
                  <div className={`mt-3 flex flex-wrap gap-3 text-xs text-subtle ${left ? "md:justify-end" : ""}`}>
                    {problems.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Swords size={13} /> {problems.length} problems
                      </span>
                    )}
                    {lessons > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <BookOpen size={13} /> {lessons} lessons
                      </span>
                    )}
                    {m.notes.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <BookOpen size={13} /> <NotesReadCount ids={m.notes.map((n) => n.id)} /> notes read
                      </span>
                    )}
                    {viz.length > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Sparkles size={13} /> {viz.length} visualizer{viz.length > 1 ? "s" : ""}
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

      <section className="mt-16">
        <h2 className="text-2xl font-bold tracking-tight">Reference shelves</h2>
        <p className="mt-1 text-muted">The theory and the language, for when you want to go deeper.</p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {references.map((r) => (
            <Link key={r.slug} href={`/learn/${r.slug}/`} className="card group relative overflow-hidden p-6 transition hover:-translate-y-0.5 hover:border-line-strong">
              <div className={`absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${r.gradient} opacity-20 blur-2xl transition group-hover:opacity-40`} />
              <span className="text-4xl">{r.emoji}</span>
              <h3 className="mt-3 text-xl font-bold">{r.title}</h3>
              <p className="mt-1 text-sm text-muted">{r.blurb}</p>
              <p className="mt-4 text-xs font-semibold text-subtle">
                <NotesReadCount ids={r.notes.map((n) => n.id)} /> chapters read
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
