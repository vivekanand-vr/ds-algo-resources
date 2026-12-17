import type { Metadata } from "next";
import { getAllProblems, getModules } from "@/lib/content/load";
import { ProblemBrowser } from "@/components/problems/ProblemBrowser";

export const metadata: Metadata = { title: "Problems" };

export default function ProblemsPage() {
  const problems = getAllProblems();
  const modules = getModules().map((m) => ({ slug: m.slug, title: m.title, emoji: m.emoji, color: m.color }));
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="animate-fade-up">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">Practice</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight">The problem set</h1>
        <p className="mt-2 max-w-2xl text-muted">
          {problems.filter((p) => p.kind !== "lesson").length} problems, each with a full explanation, hints, a step-by-step dry run
          and a reference solution. Write yours in the editor; it is saved on this device.
        </p>
      </header>
      <ProblemBrowser problems={problems} modules={modules} />
    </div>
  );
}
