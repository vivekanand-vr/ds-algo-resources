import type { Metadata } from "next";
import { ReviewDeck } from "@/components/review/ReviewDeck";

export const metadata: Metadata = { title: "Review deck" };

export default function ReviewPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <header className="animate-fade-up">
        <p className="text-sm font-semibold uppercase tracking-widest text-accent">Spaced repetition</p>
        <h1 className="mt-2 text-4xl font-black tracking-tight">Review deck</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Every problem you solve becomes a flashcard. Read the problem, recall the approach in your head, then flip the card and be
          honest. Cards you find easy come back in weeks, cards you forgot come back tomorrow.
        </p>
      </header>
      <ReviewDeck />
    </div>
  );
}
