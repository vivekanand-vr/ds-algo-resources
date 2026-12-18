import type { Metadata } from "next";
import { ReviewDeck } from "@/components/review/ReviewDeck";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Review deck" };

export default function ReviewPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <PageHeader kicker="Spaced repetition" title="Review deck">
        Every problem you solve becomes a flashcard. Read the problem, recall the approach in your head, then flip the card and be honest.
        Cards you find easy come back in weeks, cards you forgot come back tomorrow.
      </PageHeader>
      <ReviewDeck />
    </div>
  );
}
