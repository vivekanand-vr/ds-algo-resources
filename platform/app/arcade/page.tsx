import type { Metadata } from "next";
import { Arcade } from "@/components/arcade/Arcade";

export const metadata: Metadata = { title: "Complexity Arcade" };

export default function ArcadePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Arcade />
    </div>
  );
}
