"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  Footprints,
  Lightbulb,
  Lock,
  Minus,
  NotebookPen,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import type { DryRun } from "@/lib/content/parse-cpp";
import type { Quiz } from "@/lib/content/quiz";
import type { Difficulty, ProblemStatus } from "@/lib/game";
import { dayKey } from "@/lib/game";
import { actions, deleteCode, getState, loadCode, loadMemo, saveCode, saveMemo, useAppState, useHydrated } from "@/lib/store";
import { dailyProblem, useCatalog } from "@/lib/catalog-client";
import { DifficultyBadge } from "@/components/ui/badges";
import { DryRunPlayer } from "./DryRunPlayer";
import { Icon, IconTile } from "@/components/ui/Icon";

const CppEditor = dynamic(() => import("./CppEditor"), {
  ssr: false,
  loading: () => <div className="shimmer h-full" />,
});

export interface WorkspaceProblem {
  slug: string;
  title: string;
  difficulty: Difficulty;
  module: string;
  moduleTitle: string;
  moduleIcon: string;
  sectionTitle: string;
  kind: "problem" | "design" | "lesson";
  source: string | null;
  sourceUrl: string;
  approachTitle: string | null;
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
}

interface WorkspaceProps {
  problem: WorkspaceProblem;
  starterCode: string;
  referenceText: string;
  quiz: Quiz | null;
  description: ReactNode;
  hints: { label: string; node: ReactNode }[];
  solution: ReactNode;
  dryRuns: DryRun[];
}

type Tab = "description" | "hints" | "solution" | "dryrun" | "notes";

export function Workspace(props: WorkspaceProps) {
  const { problem, hints, dryRuns } = props;
  const isLesson = problem.kind === "lesson";
  const state = useAppState();
  const hydrated = useHydrated();
  const record = state.problems[problem.slug];
  const meta = { difficulty: problem.difficulty, module: problem.module, title: problem.title };

  const tabs: { id: Tab; label: string; icon: typeof FileText; show: boolean }[] = [
    { id: "description", label: isLesson ? "Lesson" : "Description", icon: FileText, show: true },
    { id: "hints", label: "Hints", icon: Lightbulb, show: !isLesson && hints.length > 0 },
    { id: "solution", label: isLesson ? "Code" : "Solution", icon: BookOpen, show: true },
    { id: "dryrun", label: "Dry run", icon: Footprints, show: dryRuns.length > 0 },
    { id: "notes", label: "My notes", icon: NotebookPen, show: true },
  ];
  const [tab, setTab] = useState<Tab>("description");

  // ---- daily challenge -------------------------------------------------------
  const catalog = useCatalog();
  const today = dayKey();
  const isDaily = useMemo(() => {
    if (!catalog || !hydrated || isLesson) return false;
    if (state.daily[today]) return state.daily[today] === problem.slug;
    const solved = new Set(Object.entries(state.problems).filter(([, r]) => r.status === "solved").map(([s]) => s));
    solved.delete(problem.slug);
    return dailyProblem(catalog, today, solved)?.s === problem.slug;
  }, [catalog, hydrated, isLesson, state.daily, state.problems, today, problem.slug]);

  function setStatus(status: ProblemStatus | undefined) {
    actions.setProblemStatus(problem.slug, status, meta);
    if (status === "solved" && isDaily) actions.completeDaily(problem.slug);
  }

  // ---- split pane --------------------------------------------------------------
  const [leftPct, setLeftPct] = useState(48);
  const dragging = useRef(false);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!dragging.current || !container.current) return;
      const rect = container.current.getBoundingClientRect();
      setLeftPct(Math.min(72, Math.max(28, ((e.clientX - rect.left) / rect.width) * 100)));
    };
    const up = () => {
      dragging.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  // ---- keyboard: Alt+← / Alt+→ to move between problems ------------------------
  const router = useRouter();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      if (e.key === "ArrowLeft" && problem.prev) router.push(`/problems/${problem.prev.slug}/`);
      if (e.key === "ArrowRight" && problem.next) router.push(`/problems/${problem.next.slug}/`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [problem.prev, problem.next, router]);

  return (
    <div className="flex flex-col lg:fixed lg:inset-x-0 lg:bottom-0 lg:top-14 lg:z-20 lg:bg-bg">
      {/* Title bar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-bg/60 px-4 py-2.5 backdrop-blur">
        <Link href={`/learn/${problem.module}/`} className="flex items-center gap-1.5 text-sm text-muted hover:text-fg">
          <Icon name={problem.moduleIcon} size={15} className="text-accent" />
          <span className="hidden sm:inline">{problem.moduleTitle}</span>
          <span className="text-subtle">/</span>
          <span className="hidden text-subtle md:inline">{problem.sectionTitle}</span>
        </Link>
        <h1 className="flex min-w-0 items-center gap-2 text-lg font-bold">
          <span className="truncate">{problem.title}</span>
          {hydrated && record?.status === "solved" && <Check size={18} className="shrink-0 text-[var(--tone-done)]" />}
        </h1>
        {!isLesson && <DifficultyBadge difficulty={problem.difficulty} />}
        {problem.kind === "design" && <span className="rounded-full bg-[var(--tone-window)]/15 px-2.5 py-0.5 text-xs font-semibold text-[var(--tone-window)]">Design</span>}
        {problem.source && <span className="text-xs text-subtle">{problem.source}</span>}
        {isDaily && (
          <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[var(--accent-3)] to-[var(--tone-swap)] px-2.5 py-0.5 text-xs font-bold text-white">
            <Target size={12} /> Daily challenge {state.daily[today] ? "cleared" : "+25 XP"}
          </span>
        )}
        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={() => actions.toggleBookmark(problem.slug, meta)}
            className={`grid h-8 w-8 place-items-center rounded-lg border transition ${record?.bookmarked ? "border-[var(--tone-compare)]/50 bg-[var(--tone-compare)]/10 text-[var(--tone-compare)]" : "border-line text-muted hover:text-fg"}`}
            title="Bookmark"
          >
            <Bookmark size={15} className={record?.bookmarked ? "fill-current" : ""} />
          </button>
          {problem.prev && (
            <Link href={`/problems/${problem.prev.slug}/`} title={`Previous: ${problem.prev.title} (Alt+←)`} className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:text-fg">
              <ArrowLeft size={15} />
            </Link>
          )}
          {problem.next && (
            <Link href={`/problems/${problem.next.slug}/`} title={`Next: ${problem.next.title} (Alt+→)`} className="grid h-8 w-8 place-items-center rounded-lg border border-line text-muted hover:text-fg">
              <ArrowRight size={15} />
            </Link>
          )}
        </div>
      </div>

      <div ref={container} className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Left: content tabs */}
        <section className="flex min-h-0 min-w-0 flex-col border-line lg:border-r" style={{ flexBasis: `${leftPct}%` }}>
          <div className="flex gap-1 overflow-x-auto border-b border-line px-2 pt-2">
            {tabs
              .filter((t) => t.show)
              .map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative flex shrink-0 items-center gap-1.5 rounded-t-lg px-3 py-2 text-sm font-medium transition ${
                    tab === t.id ? "bg-card text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  <t.icon size={15} />
                  {t.label}
                  {tab === t.id && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-gradient-brand" />}
                </button>
              ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto bg-card/40 p-5 sm:p-6">
            <div hidden={tab !== "description"}>{props.description}</div>
            <div hidden={tab !== "hints"}>
              <Hints hints={hints} slug={problem.slug} />
            </div>
            <div hidden={tab !== "solution"}>
              <SolutionGate slug={problem.slug} meta={meta} solved={record?.status === "solved" || isLesson} peeked={!!record?.peeked}>
                {props.solution}
              </SolutionGate>
            </div>
            <div hidden={tab !== "dryrun"}>
              <DryRunPlayer dryRuns={dryRuns} active={tab === "dryrun"} />
            </div>
            <div hidden={tab !== "notes"}>
              <Memo slug={problem.slug} />
            </div>
          </div>
        </section>

        {/* Divider */}
        <div
          onPointerDown={() => {
            dragging.current = true;
            document.body.style.cursor = "col-resize";
            document.body.style.userSelect = "none";
          }}
          className="group hidden w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-line/40 transition hover:bg-accent/40 lg:flex"
          title="Drag to resize"
        >
          <span className="h-10 w-0.5 rounded-full bg-line-strong group-hover:bg-accent" />
        </div>

        {/* Right: editor + self check */}
        <section className="flex min-h-[70vh] min-w-0 flex-1 flex-col lg:min-h-0">
          <EditorPanel {...props} isDaily={isDaily} setStatus={setStatus} />
        </section>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hints: progressive reveal
// ---------------------------------------------------------------------------

function Hints({ hints, slug }: { hints: { label: string; node: ReactNode }[]; slug: string }) {
  const [revealed, setRevealed] = useState(0);
  const [prevSlug, setPrevSlug] = useState(slug);
  if (prevSlug !== slug) {
    setPrevSlug(slug);
    setRevealed(0);
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">Stuck? Open one hint at a time, and try again after each one before opening the next.</p>
      {hints.map((hint, i) => {
        const open = i < revealed;
        const next = i === revealed;
        return (
          <div key={i} className={`card overflow-hidden transition ${open ? "border-[var(--tone-compare)]/40" : ""}`}>
            <button
              disabled={!next && !open}
              onClick={() => next && setRevealed(i + 1)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left ${!next && !open ? "opacity-50" : ""}`}
            >
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm ${open ? "bg-[var(--tone-compare)] text-black" : "bg-card-hover text-subtle"}`}>
                {open ? <Lightbulb size={14} /> : i + 1}
              </span>
              <span className="flex-1 font-semibold">{hint.label}</span>
              {!open && (next ? <span className="text-xs font-semibold text-accent">Reveal</span> : <Lock size={14} className="text-subtle" />)}
            </button>
            {open && <div className="animate-fade-up border-t border-line px-4 py-4">{hint.node}</div>}
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Solution gate: blur until the user decides to look
// ---------------------------------------------------------------------------

function SolutionGate({
  slug,
  meta,
  solved,
  peeked,
  children,
}: {
  slug: string;
  meta: { difficulty: Difficulty; module: string };
  solved: boolean;
  peeked: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  if (solved || peeked || open) return <>{children}</>;
  return (
    <div className="relative">
      <div className="pointer-events-none max-h-[480px] select-none overflow-hidden opacity-60 blur-md" aria-hidden>
        {children}
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <div className="card mx-4 max-w-sm p-6 text-center shadow-2xl">
          <IconTile name="eye-off" color="var(--accent-2)" size={56} className="mx-auto" />
          <h3 className="mt-2 text-lg font-bold">Try it yourself first?</h3>
          <p className="mt-1 text-sm text-muted">
            The full explanation and code are here when you need them. Solving without peeking counts toward the <b>No Peeking</b> badge.
          </p>
          <button
            onClick={() => {
              setOpen(true);
              actions.markPeeked(slug, meta);
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-fg px-4 py-2 text-sm font-semibold text-bg"
          >
            <Eye size={15} /> Show me the solution
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Personal notes
// ---------------------------------------------------------------------------

function Memo({ slug }: { slug: string }) {
  const hydrated = useHydrated();
  const [text, setText] = useState<string | null>(null);
  const [saved, setSaved] = useState(true);
  const value = text ?? (hydrated ? loadMemo(slug) : "");

  useEffect(() => {
    if (text === null) return;
    const id = window.setTimeout(() => {
      saveMemo(slug, text);
      setSaved(true);
    }, 500);
    return () => window.clearTimeout(id);
  }, [text, slug]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">Your own notes for this problem: the trick, the bug you hit, what to remember. Saved on this device.</p>
        <span className="text-xs text-subtle">{saved ? "Saved" : "Saving…"}</span>
      </div>
      <textarea
        value={value}
        onChange={(e) => {
          setText(e.target.value);
          setSaved(false);
        }}
        placeholder={"e.g.\n- The map stores indices of elements LEFT of i\n- Edge case: duplicates, k = 2 * arr[i]"}
        className="min-h-[320px] w-full resize-y rounded-xl border border-line bg-bg p-4 font-mono text-sm leading-relaxed outline-none focus:border-accent"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Editor + self check
// ---------------------------------------------------------------------------

function EditorPanel({
  problem,
  starterCode,
  referenceText,
  quiz,
  isDaily,
  setStatus,
}: WorkspaceProps & { isDaily: boolean; setStatus: (s: ProblemStatus | undefined) => void }) {
  const state = useAppState();
  const hydrated = useHydrated();
  const record = state.problems[problem.slug];
  const isLesson = problem.kind === "lesson";
  const [version, setVersion] = useState(0);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [compare, setCompare] = useState(false);
  const [checkOpen, setCheckOpen] = useState(true);
  const codeRef = useRef<string>("");
  const timer = useRef<number | undefined>(undefined);
  const autoAttempted = useRef(false);

  const initial = useMemo(() => {
    void version;
    if (!hydrated) return null;
    return loadCode(problem.slug)?.code ?? starterCode;
  }, [hydrated, problem.slug, starterCode, version]);

  useEffect(() => {
    if (initial !== null) codeRef.current = initial;
  }, [initial]);

  const flush = useCallback(() => {
    window.clearTimeout(timer.current);
    if (codeRef.current === starterCode) return;
    saveCode(problem.slug, codeRef.current);
    setSaveState("saved");
  }, [problem.slug, starterCode]);

  const onChange = useCallback(
    (code: string) => {
      codeRef.current = code;
      setSaveState("saving");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, 600);
      if (!autoAttempted.current && !isLesson && Math.abs(code.length - starterCode.length) > 40) {
        autoAttempted.current = true;
        if (!getState().problems[problem.slug]?.status) actions.setProblemStatus(problem.slug, "attempted", { difficulty: problem.difficulty, module: problem.module, title: problem.title });
      }
    },
    [flush, isLesson, starterCode, problem.slug, problem.difficulty, problem.module, problem.title],
  );

  useEffect(() => () => flush(), [flush]);

  const fontSize = state.settings.editorFontSize;
  const dark = state.settings.theme === "dark";

  function download() {
    const blob = new Blob([codeRef.current], { type: "text/x-c++src" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${problem.slug}.cpp`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const tool = "grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-card-hover hover:text-fg";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-1 border-b border-line px-3 py-1.5">
        <span className="mr-2 rounded-md bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-accent">C++17</span>
        <span className="label-retro inline-flex items-center gap-1 text-subtle">{saveState === "saving" ? "Saving…" : saveState === "saved" ? <><Check size={11} className="text-[var(--tone-done)]" /> Saved locally</> : isLesson ? "Sandbox" : "Your solution"}</span>
        <div className="ml-auto flex items-center">
          <button className={tool} title="Smaller font" onClick={() => actions.updateSettings({ editorFontSize: Math.max(11, fontSize - 1) })}>
            <Minus size={14} />
          </button>
          <span className="w-6 text-center font-mono text-[11px] text-subtle">{fontSize}</span>
          <button className={tool} title="Bigger font" onClick={() => actions.updateSettings({ editorFontSize: Math.min(22, fontSize + 1) })}>
            <Plus size={14} />
          </button>
          <span className="mx-1 h-4 w-px bg-line" />
          <button
            className={tool}
            title="Copy code"
            onClick={() => {
              void navigator.clipboard.writeText(codeRef.current);
            }}
          >
            <Copy size={14} />
          </button>
          <button className={tool} title="Download .cpp" onClick={download}>
            <Download size={14} />
          </button>
          <button
            className={tool}
            title="Reset to starter code"
            onClick={() => {
              if (!window.confirm("Replace your code with the starter template? Your saved code for this problem will be deleted.")) return;
              deleteCode(problem.slug);
              setSaveState("idle");
              setVersion((v) => v + 1);
            }}
          >
            <RotateCcw size={14} />
          </button>
          {!isLesson && (
            <button
              className={`ml-1 inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${compare ? "border-accent bg-accent-soft text-fg" : "border-line text-muted hover:text-fg"}`}
              onClick={() => {
                if (!compare && record?.status !== "solved") actions.markPeeked(problem.slug, { difficulty: problem.difficulty, module: problem.module });
                setCompare((c) => !c);
              }}
              title="Show the reference solution next to yours"
            >
              {compare ? <EyeOff size={14} /> : <Eye size={14} />} Compare
            </button>
          )}
        </div>
      </div>

      <div className={`grid min-h-0 flex-1 ${compare ? "grid-rows-2 xl:grid-cols-2 xl:grid-rows-1" : ""}`}>
        <div className="min-h-[320px] min-w-0 overflow-hidden bg-card/30">
          {initial !== null && (
            <CppEditor key={`${problem.slug}-${version}`} initialValue={initial} onChange={onChange} onSave={flush} dark={dark} fontSize={fontSize} />
          )}
        </div>
        {compare && (
          <div className="min-h-0 min-w-0 overflow-auto border-t border-line xl:border-l xl:border-t-0">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-elevated/95 px-3 py-1.5 text-xs font-semibold text-subtle backdrop-blur">
              Reference solution
              <button className="text-muted hover:text-fg" onClick={() => void navigator.clipboard.writeText(referenceText)}>
                Copy
              </button>
            </div>
            <div className="h-[calc(100%-2rem)] bg-card/30">
              <CppEditor initialValue={referenceText} dark={dark} fontSize={fontSize} readOnly />
            </div>
          </div>
        )}
      </div>

      {/* Self check */}
      {!isLesson && (
        <div className="border-t border-line bg-elevated/60">
          <button onClick={() => setCheckOpen((o) => !o)} className="flex w-full items-center gap-2 px-4 py-2 text-sm font-semibold">
            <Trophy size={15} className="text-accent-3" />
            Self-check
            <span className="text-xs font-normal text-subtle">no runner yet: trace the dry run, then grade yourself</span>
            <ChevronDown size={15} className={`ml-auto transition ${checkOpen ? "rotate-180" : ""}`} />
          </button>
          {checkOpen && (
            <div className="grid gap-4 px-4 pb-4 md:grid-cols-2">
              <div>
                <p className="mb-2 label-retro text-subtle">Status</p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      [undefined, "Not started"],
                      ["attempted", "Attempted"],
                      ["revisit", "Revisit later"],
                    ] as [ProblemStatus | undefined, string][]
                  ).map(([s, label]) => (
                    <button
                      key={label}
                      onClick={() => setStatus(s)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                        hydrated && record?.status === s ? "border-accent bg-accent-soft text-fg" : "border-line text-muted hover:text-fg"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setStatus(record?.status === "solved" ? "attempted" : "solved")}
                  className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                    hydrated && record?.status === "solved"
                      ? "border border-[var(--tone-done)]/40 bg-[var(--tone-done)]/10 text-[var(--tone-done)]"
                      : "bg-gradient-brand text-white shadow-lg shadow-accent/25 hover:scale-[1.01]"
                  }`}
                >
                  {hydrated && record?.status === "solved" ? (
                    <>
                      <Check size={16} /> Solved! (click to undo)
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} /> I solved it {isDaily ? "· +25 daily bonus" : ""}
                    </>
                  )}
                </button>
                {hydrated && record?.status === "solved" && record.nextReview && (
                  <p className="mt-2 flex items-center gap-1 text-xs text-subtle">
                    <Brain size={12} /> Added to your review deck: due {new Date(record.nextReview).toLocaleDateString()}
                  </p>
                )}
              </div>
              {quiz && <ComplexityQuiz quiz={quiz} problem={problem} />}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ComplexityQuiz({ quiz, problem }: { quiz: Quiz; problem: WorkspaceProblem }) {
  const state = useAppState();
  const record = state.problems[problem.slug];
  const [picked, setPicked] = useState<string | null>(null);
  const alreadyCorrect = record?.quiz === "correct";
  const answered = picked !== null || alreadyCorrect;

  return (
    <div>
      <p className="label-retro mb-2 flex items-center gap-1 text-accent-2">Complexity quiz {alreadyCorrect && <Check size={11} className="text-[var(--tone-done)]" />}</p>
      <p className="mb-2 text-sm">
        Time complexity of the <b>{problem.approachTitle ?? "reference"}</b> approach?
      </p>
      <div className="grid grid-cols-2 gap-1.5">
        {quiz.options.map((o) => {
          const isAnswer = o === quiz.answer;
          const show = answered && (isAnswer || o === picked);
          return (
            <button
              key={o}
              disabled={answered}
              onClick={() => {
                setPicked(o);
                actions.answerQuiz(problem.slug, isAnswer, { difficulty: problem.difficulty, module: problem.module });
              }}
              className={`rounded-lg border px-2 py-1.5 font-mono text-xs font-semibold transition ${
                show && isAnswer
                  ? "animate-pop border-[var(--tone-done)] bg-[var(--tone-done)]/15 text-[var(--tone-done)]"
                  : show
                    ? "animate-wiggle border-[var(--tone-bad)] bg-[var(--tone-bad)]/15 text-[var(--tone-bad)]"
                    : "border-line hover:border-accent hover:text-fg disabled:opacity-50"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {picked && picked !== quiz.answer && <p className="mt-2 text-xs text-muted">Not quite. Check the Solution tab to see why it is {quiz.answer}.</p>}
      {picked === quiz.answer && <p className="mt-2 text-xs text-[var(--tone-done)]">Correct! +5 XP</p>}
    </div>
  );
}
