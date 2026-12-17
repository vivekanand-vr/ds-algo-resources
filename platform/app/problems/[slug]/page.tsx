import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Clock, ExternalLink, HardDrive, Sparkles } from "lucide-react";
import { getAllProblems, getProblem, problemNeighbours } from "@/lib/content/load";
import type { Approach } from "@/lib/content/parse-cpp";
import { buildQuiz } from "@/lib/content/quiz";
import { vizForProblem } from "@/lib/viz/registry";
import { githubBlobUrl } from "@/lib/site";
import { Code } from "@/components/code/Code";
import { InlineText, Prose } from "@/components/content/Prose";
import { TrackVisit } from "@/components/content/ClientBits";
import { Workspace } from "@/components/problems/Workspace";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProblems().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/problems/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProblem(slug);
  return { title: p?.title ?? "Problem", description: p?.parsed.statementText.slice(0, 160) };
}

const LESSON_STARTER = `#include <bits/stdc++.h>
using namespace std;

int main() {
    // Experiment here: copy a function from the lesson and play with it.

    return 0;
}
`;

function ComplexityChips({ approach }: { approach: Approach }) {
  if (!approach.time && !approach.space) return null;
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {approach.time && (
        <div className="rounded-xl border border-line bg-bg/60 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-subtle">
            <Clock size={12} /> Time
          </div>
          <div className="mt-1 font-mono text-base font-bold text-accent">{approach.time.bigO}</div>
          {approach.time.reason && <p className="mt-1 text-xs text-muted">{approach.time.reason}</p>}
        </div>
      )}
      {approach.space && (
        <div className="rounded-xl border border-line bg-bg/60 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-subtle">
            <HardDrive size={12} /> Space
          </div>
          <div className="mt-1 font-mono text-base font-bold text-accent-2">{approach.space.bigO}</div>
          {approach.space.reason && <p className="mt-1 text-xs text-muted">{approach.space.reason}</p>}
        </div>
      )}
    </div>
  );
}

function ApproachCard({ approach, index, total }: { approach: Approach; index: number; total: number }) {
  return (
    <section className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
          {total > 1 ? `${approach.label} · ${index + 1} of ${total}` : approach.label}
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-tight">{approach.title}</h2>
      </div>
      {approach.intuition.length > 0 && <Prose items={approach.intuition} />}
      {approach.steps.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-subtle">Algorithm steps</h3>
          <Prose items={approach.steps} numbered />
        </div>
      )}
      <ComplexityChips approach={approach} />
      {approach.extra.length > 0 && <Prose items={approach.extra} className="text-muted" />}
      {approach.code && <Code code={approach.code} numbered />}
    </section>
  );
}

export default async function ProblemPage({ params }: PageProps<"/problems/[slug]">) {
  const { slug } = await params;
  const p = getProblem(slug);
  if (!p) notFound();
  const parsed = p.parsed;
  const isLesson = p.kind === "lesson";
  const { prev, next } = problemNeighbours(slug);
  const viz = vizForProblem(p.slug, p.module);
  const first = parsed.approaches[0];

  // ---- Description -------------------------------------------------------------
  const description = (
    <div className="space-y-6">
      {isLesson ? (
        <div className="space-y-4">
          <p className="text-[15px] leading-relaxed text-muted">
            A hands-on lesson from <b className="text-fg">{p.moduleTitle}</b>. Read through the functions below, then open the{" "}
            <b className="text-fg">Code</b> tab for the full program and experiment in the sandbox on the right.
          </p>
          {parsed.functions.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-subtle">Functions in this lesson</h3>
              <div className="flex flex-wrap gap-1.5">
                {parsed.functions.map((f, i) => (
                  <span key={`${f}-${i}`} className="rounded-lg border border-line bg-bg px-2 py-1 font-mono text-xs">
                    {f}()
                  </span>
                ))}
              </div>
            </div>
          )}
          {parsed.approaches.map((a, i) => (
            <div key={i} className="space-y-3">
              <h3 className="text-lg font-bold">{a.title}</h3>
              <Prose items={a.intuition} />
              {a.steps.length > 0 && <Prose items={a.steps} numbered />}
              <ComplexityChips approach={a} />
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="text-[15px]">
            <Prose items={parsed.statement} />
          </div>
          {parsed.examples && (
            <div>
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-subtle">Examples</h3>
              <pre className="overflow-x-auto rounded-xl border border-line bg-code p-4 font-mono text-[13px] leading-relaxed">{parsed.examples}</pre>
            </div>
          )}
          {p.kind === "design" && (
            <p className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-sm">
              <b>Design problem:</b> implement the class. The starter code has every public method stubbed out for you.
            </p>
          )}
        </>
      )}

      {(p.relatedNotes.length > 0 || viz.length > 0) && (
        <div className="space-y-3 border-t border-line pt-5">
          {viz.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-subtle">See it move</span>
              {viz.map((v) => (
                <Link key={v.slug} href={`/visualize/${v.slug}/`} className="inline-flex items-center gap-1.5 rounded-lg border border-accent/30 bg-accent-soft px-2.5 py-1 text-xs font-semibold hover:border-accent">
                  <Sparkles size={12} className="text-accent" /> {v.emoji} {v.title}
                </Link>
              ))}
            </div>
          )}
          {p.relatedNotes.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-subtle">Learn the technique</span>
              {p.relatedNotes.map((n) => (
                <Link key={n.id} href={n.href} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs font-semibold hover:border-line-strong">
                  <BookOpen size={12} /> {n.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
      <a href={githubBlobUrl(p.path)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-subtle hover:text-fg">
        <ExternalLink size={12} /> {p.path}
      </a>
    </div>
  );

  // ---- Hints (progressive) ----------------------------------------------------
  const hints: { label: string; node: ReactNode }[] = [];
  if (!isLesson && first) {
    hints.push({
      label: "What kind of problem is this?",
      node: (
        <p className="text-[15px]">
          Think <b className="text-accent">{p.technique ?? first.title}</b>.
        </p>
      ),
    });
    if (first.time || first.space) {
      hints.push({
        label: "What should you aim for?",
        node: (
          <p className="text-[15px]">
            A target of <b className="font-mono text-accent">{first.time?.bigO ?? "?"}</b> time and{" "}
            <b className="font-mono text-accent-2">{first.space?.bigO ?? "?"}</b> extra space is achievable.
          </p>
        ),
      });
    }
    if (first.intuition.length > 0) {
      hints.push({ label: "The key insight", node: <Prose items={first.intuition.slice(0, 1)} /> });
    }
    if (first.intuition.length > 1) {
      hints.push({ label: "The rest of the idea", node: <Prose items={first.intuition.slice(1)} /> });
    }
    if (first.steps.length > 0) {
      hints.push({ label: "Step by step", node: <Prose items={first.steps} numbered /> });
    }
  }

  // ---- Solution ---------------------------------------------------------------
  const solution = isLesson ? (
    <div className="space-y-4">
      <Code code={parsed.cleanFile} numbered title={p.path.split("/").pop()} />
    </div>
  ) : (
    <div className="space-y-10">
      {parsed.approaches.length === 0 && <Code code={parsed.solutionCode} numbered />}
      {parsed.approaches.map((a, i) => (
        <ApproachCard key={i} approach={a} index={i} total={parsed.approaches.length} />
      ))}
      {parsed.mainCode && (
        <div>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-subtle">Driver: main()</h3>
          <Code code={parsed.mainCode} numbered collapseAfter={14} />
        </div>
      )}
    </div>
  );


  return (
    <>
      <TrackVisit href={`/problems/${p.slug}/`} title={p.title} kind="problem" />
      <Workspace
        problem={{
          slug: p.slug,
          title: p.title,
          difficulty: p.difficulty,
          module: p.module,
          moduleTitle: p.moduleTitle,
          moduleEmoji: p.moduleEmoji,
          sectionTitle: p.sectionTitle,
          kind: p.kind,
          source: p.source,
          sourceUrl: githubBlobUrl(p.path),
          approachTitle: first?.title ?? null,
          prev: prev ? { slug: prev.slug, title: prev.title } : null,
          next: next ? { slug: next.slug, title: next.title } : null,
        }}
        starterCode={isLesson ? LESSON_STARTER : parsed.starterCode}
        referenceText={parsed.solutionCode || parsed.cleanFile}
        quiz={isLesson ? null : buildQuiz(p.time, p.slug)}
        description={description}
        hints={hints}
        solution={solution}
        dryRuns={parsed.dryRuns}
      />
      <noscript>
        <div className="p-6">
          <InlineText text="This page needs JavaScript for the editor and progress tracking." />
        </div>
      </noscript>
    </>
  );
}
