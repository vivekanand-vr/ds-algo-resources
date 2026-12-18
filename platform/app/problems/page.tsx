import type { Metadata } from "next";
import { getAllProblems, getModules } from "@/lib/content/load";
import { ProblemBrowser } from "@/components/problems/ProblemBrowser";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Problems" };

export default function ProblemsPage() {
  const problems = getAllProblems();
  const modules = getModules().map((m) => ({ slug: m.slug, title: m.title, icon: m.icon, color: m.color }));
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <PageHeader kicker="Practice mode" title="The problem set">
        {problems.filter((p) => p.kind !== "lesson").length} problems, each with a full explanation, hints, a step-by-step dry run and a
        reference solution. Write yours in the editor; it is saved on this device.
      </PageHeader>
      <ProblemBrowser problems={problems} modules={modules} />
    </div>
  );
}
