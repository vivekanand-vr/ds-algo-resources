"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AlarmClock, Gamepad2, Heart, Timer, Trophy, Zap } from "lucide-react";
import { IconTile } from "@/components/ui/Icon";
import type { Card } from "@/lib/content/catalog";
import { useCards, useCatalog } from "@/lib/catalog-client";
import { buildQuiz, normalizeBigO } from "@/lib/content/quiz";
import { actions, emit, useAppState, useHydrated } from "@/lib/store";
import { DifficultyBadge } from "@/components/ui/badges";

type GameMode = "bigo" | "technique";

interface Question {
  card: Card;
  prompt: string;
  options: string[];
  answer: string;
}

const ROUND_SECONDS = 15;
const LIVES = 3;

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function Arcade() {
  const cards = useCards();
  const catalog = useCatalog();
  const state = useAppState();
  const hydrated = useHydrated();
  const [mode, setMode] = useState<GameMode>("bigo");
  const [phase, setPhase] = useState<"menu" | "playing" | "over">("menu");
  const [question, setQuestion] = useState<Question | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [lives, setLives] = useState(LIVES);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [newBest, setNewBest] = useState(false);
  const asked = useRef(new Set<string>());

  const techniqueOf = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of catalog?.problems ?? []) if (p.x && p.k !== "lesson") map.set(p.s, p.x);
    return map;
  }, [catalog]);

  const makeQuestion = useCallback((): Question | null => {
    if (!cards) return null;
    const pool = shuffle(cards).filter((c) => !asked.current.has(c.slug));
    for (const card of pool) {
      if (mode === "bigo") {
        const quiz = buildQuiz(card.time, `${card.slug}-${Math.random()}`);
        if (!quiz) continue;
        asked.current.add(card.slug);
        return { card, prompt: `Time complexity of the "${card.approach}" approach?`, options: quiz.options, answer: quiz.answer };
      }
      const technique = techniqueOf.get(card.slug);
      if (!technique || technique.length > 70) continue;
      const others = shuffle([...new Set([...techniqueOf.values()])].filter((t) => t !== technique && t.length <= 70)).slice(0, 3);
      if (others.length < 3) continue;
      asked.current.add(card.slug);
      return { card, prompt: "Which technique solves this?", options: shuffle([technique, ...others]), answer: technique };
    }
    return null;
  }, [cards, mode, techniqueOf]);

  const finish = useCallback(
    (finalScore: number, finalCorrect: number) => {
      setPhase("over");
      setNewBest(finalScore > state.arcade.quizBest);
      actions.recordArcade(finalScore, finalCorrect);
      if (finalScore > state.arcade.quizBest && finalScore > 0) emit({ type: "confetti" });
    },
    [state.arcade.quizBest],
  );

  const answer = useCallback(
    (option: string | null) => {
      if (!question || picked !== null) return;
      const right = option !== null && (mode === "bigo" ? normalizeBigO(option) === normalizeBigO(question.answer) : option === question.answer);
      setPicked(option ?? "__timeout__");
      if (right) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setCorrect((c) => c + 1);
        setScore((s) => s + 1);
      } else {
        setCombo(0);
        setLives((l) => l - 1);
      }
      window.setTimeout(() => {
        const livesLeft = right ? lives : lives - 1;
        if (livesLeft <= 0) {
          finish(right ? score + 1 : score, right ? correct + 1 : correct);
          return;
        }
        const next = makeQuestion();
        if (!next) {
          finish(right ? score + 1 : score, right ? correct + 1 : correct);
          return;
        }
        setQuestion(next);
        setPicked(null);
        setTimeLeft(ROUND_SECONDS);
      }, right ? 700 : 1600);
    },
    [question, picked, mode, combo, lives, score, correct, makeQuestion, finish],
  );

  // countdown
  useEffect(() => {
    if (phase !== "playing" || picked !== null) return;
    const id = window.setTimeout(() => {
      if (timeLeft <= 0.1) answer(null);
      else setTimeLeft(+(timeLeft - 0.1).toFixed(1));
    }, 100);
    return () => window.clearTimeout(id);
  }, [phase, picked, timeLeft, answer]);

  // keyboard 1-4
  useEffect(() => {
    if (phase !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4 && question) answer(question.options[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, question, answer]);

  function startGame() {
    asked.current = new Set();
    setLives(LIVES);
    setScore(0);
    setCorrect(0);
    setCombo(0);
    setPicked(null);
    setTimeLeft(ROUND_SECONDS);
    const q = makeQuestion();
    if (!q) return;
    setQuestion(q);
    setPhase("playing");
  }

  if (!hydrated || !cards || !catalog) return <div className="shimmer card h-96" />;

  if (phase === "menu" || phase === "over") {
    return (
      <div className="card relative overflow-hidden p-8 text-center sm:p-12">
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-[var(--tone-window)] opacity-15 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-[var(--tone-active)] opacity-15 blur-3xl" />
        <div className="relative">
          {phase === "over" ? (
            <>
              <IconTile name={newBest ? "trophy" : score >= 5 ? "flame" : "zap"} color={newBest ? "var(--accent-3)" : "var(--accent)"} size={88} className="mx-auto" />
              <h1 className="mt-4 text-4xl">{newBest ? "New high score!" : "Game over"}</h1>
              <p className="mt-2 text-muted">
                You scored <b className="text-fg">{score}</b>. Best: <b className="text-fg">{state.arcade.quizBest}</b>
              </p>
            </>
          ) : (
            <>
              <Gamepad2 size={56} className="mx-auto text-accent" />
              <h1 className="mt-4 text-4xl sm:text-5xl">
                Complexity <span className="text-gradient">Arcade</span>
              </h1>
              <p className="mx-auto mt-3 max-w-md text-muted">
                Real problems from the library. {ROUND_SECONDS} seconds per question, {LIVES} lives. Every correct answer in a row
                builds your combo. Keys 1–4 answer.
              </p>
            </>
          )}
          <div className="mx-auto mt-8 inline-flex rounded-2xl border border-line bg-bg p-1">
            {(
              [
                ["bigo", "Guess the Big-O"],
                ["technique", "Name the technique"],
              ] as [GameMode, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setMode(id)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${mode === id ? "bg-gradient-brand text-white" : "text-muted hover:text-fg"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-6">
            <button onClick={startGame} className="rounded-2xl bg-gradient-brand px-10 py-4 text-lg text-white shadow-xl shadow-accent/30 transition hover:scale-105">
              {phase === "over" ? "Play again" : "Start"}
            </button>
          </div>
          <div className="mt-8 flex justify-center gap-8 text-sm text-muted">
            <span className="flex items-center gap-1.5">
              <Trophy size={15} className="text-[var(--tone-compare)]" /> Best {state.arcade.quizBest}
            </span>
            <span className="flex items-center gap-1.5">
              <Gamepad2 size={15} /> {state.arcade.quizGames} games
            </span>
            <span className="flex items-center gap-1.5">
              <Zap size={15} className="text-accent" /> {state.arcade.quizCorrect} correct
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (!question) return null;
  const urgent = timeLeft < 5;
  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="flex gap-1">
          {Array.from({ length: LIVES }, (_, i) => (
            <Heart key={i} size={22} className={i < lives ? "fill-[var(--tone-bad)] text-[var(--tone-bad)]" : "text-line-strong"} />
          ))}
        </div>
        <div className="ml-auto flex items-center gap-4">
          {combo >= 2 && (
            <span key={combo} className="animate-pop rounded-full bg-gradient-to-r from-[var(--accent-3)] to-[var(--tone-swap)] px-3 py-1 text-sm text-white">
              {combo}× combo
            </span>
          )}
          <span className="text-2xl">{score}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Timer size={16} className={urgent ? "text-[var(--tone-bad)]" : "text-subtle"} />
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
          <div
            className={`h-full rounded-full transition-[width] duration-100 ${urgent ? "bg-[var(--tone-bad)]" : "bg-gradient-brand"}`}
            style={{ width: `${(timeLeft / ROUND_SECONDS) * 100}%` }}
          />
        </div>
        <span className={`w-8 text-right font-mono text-sm ${urgent ? "text-[var(--tone-bad)]" : "text-subtle"}`}>{Math.ceil(timeLeft)}</span>
      </div>

      <div key={question.card.slug} className="card animate-fade-up mt-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl">{question.card.title}</h2>
          <DifficultyBadge difficulty={question.card.difficulty} />
        </div>
        <p className="mt-3 line-clamp-5 text-sm leading-relaxed text-muted">{question.card.statement}</p>
        <p className="mt-5 font-semibold">{question.prompt}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {question.options.map((o, i) => {
            const isAnswer = mode === "bigo" ? normalizeBigO(o) === normalizeBigO(question.answer) : o === question.answer;
            const reveal = picked !== null;
            return (
              <button
                key={o}
                onClick={() => answer(o)}
                disabled={reveal}
                className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3 text-left font-semibold transition ${
                  reveal && isAnswer
                    ? "animate-pop border-[var(--tone-done)] bg-[var(--tone-done)]/15"
                    : reveal && o === picked
                      ? "animate-wiggle border-[var(--tone-bad)] bg-[var(--tone-bad)]/15"
                      : "border-line hover:-translate-y-0.5 hover:border-accent"
                } ${mode === "bigo" ? "font-mono" : "text-sm"}`}
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-card-hover font-mono text-xs text-subtle">{i + 1}</span>
                {o}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <p className="mt-4 text-sm text-muted">
            {picked === "__timeout__" ? <><AlarmClock size={14} className="mr-1 inline text-accent" />Time&apos;s up! </> : ""}
            Answer: <b className="text-fg">{question.answer}</b> ·{" "}
            <Link href={`/problems/${question.card.slug}/`} target="_blank" className="text-accent underline">
              see why
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
