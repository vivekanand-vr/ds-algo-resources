import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, ExternalLink, Sparkles } from "lucide-react";
import { getAllProblems, getCollection, getCollections, getNote, getProblem, noteHref, readNoteMarkdown } from "@/lib/content/load";
import { renderMarkdown } from "@/lib/content/markdown";
import { vizForModule, vizForNote } from "@/lib/viz/registry";
import { githubBlobUrl } from "@/lib/site";
import { NoteReadMark, ReadingProgress, TrackVisit } from "@/components/content/ClientBits";
import { MarkReadButton, Toc } from "@/components/content/NoteClient";
import { Icon, IconTile } from "@/components/ui/Icon";
import { ProblemRows } from "@/components/content/ProblemRows";

export const dynamicParams = false;

export function generateStaticParams() {
  return getCollections().flatMap((c) => c.notes.map((n) => ({ collection: c.slug, note: n.slug })));
}

export async function generateMetadata({ params }: PageProps<"/learn/[collection]/[note]">): Promise<Metadata> {
  const { collection, note } = await params;
  const n = getNote(collection, note);
  return { title: n?.title ?? "Note", description: n?.description };
}

export default async function NotePage({ params }: PageProps<"/learn/[collection]/[note]">) {
  const { collection: collectionSlug, note: noteSlug } = await params;
  const collection = getCollection(collectionSlug);
  const note = getNote(collectionSlug, noteSlug);
  if (!collection || !note) notFound();

  const { content, toc } = await renderMarkdown(readNoteMarkdown(note), note.path);
  const idx = collection.notes.findIndex((n) => n.id === note.id);
  const prev = idx > 0 ? collection.notes[idx - 1] : null;
  const next = idx < collection.notes.length - 1 ? collection.notes[idx + 1] : null;

  const related = getAllProblems().filter((p) => getProblem(p.slug)!.relatedNotes.some((r) => r.id === note.id));
  const viz = vizForNote(note.id);
  const moduleViz = viz.length ? viz : note.isOverview ? vizForModule(collection.slug) : [];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8">
      <ReadingProgress />
      <TrackVisit href={noteHref(note)} title={note.title} kind="note" />
      <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_240px]">
        {/* Left: notes in this collection */}
        <aside className="hidden lg:block">
          <div data-lenis-prevent className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pb-6">
            <Link href={`/learn/${collection.slug}/`} className="flex items-center gap-2 text-sm font-semibold text-muted hover:text-fg">
              <IconTile name={collection.icon} color={collection.color} size={30} /> <span className="font-display text-xs uppercase tracking-wider">{collection.title}</span>
            </Link>
            <ul className="mt-4 space-y-0.5">
              {collection.notes.map((n) => (
                <li key={n.id}>
                  <Link
                    href={noteHref(n)}
                    className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm leading-snug transition ${
                      n.id === note.id ? "border-l-2 border-accent bg-accent-soft font-semibold text-fg shadow-[inset_8px_0_14px_-10px_var(--accent)]" : "border-l-2 border-transparent text-muted hover:bg-card-hover hover:text-fg"
                    }`}
                  >
                    <span className="flex-1">{n.isOverview ? "Overview" : n.title}</span>
                    <NoteReadMark id={n.id} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Article */}
        <article className="min-w-0 max-w-3xl">
          <nav className="label-retro flex items-center gap-1.5 text-subtle">
            <Link href="/learn/" className="hover:text-fg">
              Learn
            </Link>
            <span>/</span>
            <Link href={`/learn/${collection.slug}/`} className="hover:text-fg">
              {collection.title}
            </Link>
          </nav>
          <h1 className="mt-3 text-3xl leading-tight sm:text-4xl" style={{ textShadow: `0 0 24px ${collection.color}55` }}>{note.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-subtle">
            <span className="inline-flex items-center gap-1">
              <Clock size={14} /> {note.minutes} min read
            </span>
            <a href={githubBlobUrl(note.path)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-fg">
              <ExternalLink size={13} /> Source
            </a>
            <NoteReadMark id={note.id} />
          </div>

          {moduleViz.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {moduleViz.map((v) => (
                <Link
                  key={v.slug}
                  href={`/visualize/${v.slug}/`}
                  className="group inline-flex items-center gap-2 rounded-md border border-accent/40 bg-accent-soft px-3 py-2 text-sm font-semibold transition hover:border-accent hover:shadow-[0_0_18px_-4px_var(--accent)]"
                >
                  <Sparkles size={14} className="text-accent" />
                  See it animated: <Icon name={v.icon} size={14} /> {v.title}
                  <ArrowRight size={14} className="transition group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          )}

          <div className="prose-notes mt-8">{content}</div>

          <div className="mt-12 space-y-8">
            <MarkReadButton id={note.id} title={note.title} />

            {related.length > 0 && (
              <section>
                <h2 className="text-xl">Practice what you just read</h2>
                <p className="mt-1 text-sm text-muted">Problems this note links to or uses as examples.</p>
                <div className="mt-4">
                  <ProblemRows problems={related} showModule={related.some((p) => p.module !== collection.slug)} />
                </div>
              </section>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {prev ? (
                <Link href={noteHref(prev)} className="card p-4 transition hover:border-line-strong">
                  <span className="flex items-center gap-1 text-xs text-subtle">
                    <ArrowLeft size={12} /> Previous
                  </span>
                  <span className="mt-1 block font-semibold">{prev.isOverview ? "Overview" : prev.title}</span>
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link href={noteHref(next)} className="card p-4 text-right transition hover:border-line-strong">
                  <span className="flex items-center justify-end gap-1 text-xs text-subtle">
                    Next <ArrowRight size={12} />
                  </span>
                  <span className="mt-1 block font-semibold">{next.title}</span>
                </Link>
              )}
            </div>
          </div>
        </article>

        {/* Right: table of contents */}
        <aside className="hidden xl:block">
          <div data-lenis-prevent className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pb-6">
            <Toc items={toc} />
          </div>
        </aside>
      </div>
    </div>
  );
}
