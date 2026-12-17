import { getModules } from "@/lib/content/load";
import { VISUALIZERS } from "@/lib/viz/registry";
import { Dashboard, type DashboardModule } from "@/components/dashboard/Dashboard";

export default function HomePage() {
  const modules: DashboardModule[] = getModules().map((m) => ({
    slug: m.slug,
    number: m.number ?? 0,
    title: m.title,
    emoji: m.emoji,
    color: m.color,
    gradient: m.gradient,
    blurb: m.blurb,
    problems: m.sections.flatMap((s) => s.problems.filter((p) => p.kind !== "lesson").map((p) => p.slug)),
    notes: m.notes.map((n) => n.id),
  }));
  const viz = VISUALIZERS.map((v) => ({ slug: v.slug, title: v.title, emoji: v.emoji, description: v.description }));
  return <Dashboard modules={modules} viz={viz} />;
}
