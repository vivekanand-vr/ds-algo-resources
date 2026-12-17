import type { Metadata } from "next";
import { getAllProblems, getModules } from "@/lib/content/load";
import { ProgressView } from "@/components/progress/ProgressView";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  const modules = getModules().map((m) => ({
    slug: m.slug,
    title: m.title,
    emoji: m.emoji,
    color: m.color,
    problems: m.sections.flatMap((s) => s.problems.filter((p) => p.kind !== "lesson").map((p) => p.slug)),
  }));
  const titles = Object.fromEntries(getAllProblems().map((p) => [p.slug, p.title]));
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ProgressView modules={modules} titles={titles} />
    </div>
  );
}
