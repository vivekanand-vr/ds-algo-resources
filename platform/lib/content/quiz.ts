// Multiple-choice "guess the complexity" questions, generated from the
// Time Complexity line of each problem's first approach.

const POOL = [
  "O(1)",
  "O(log n)",
  "O(sqrt(n))",
  "O(n)",
  "O(n log n)",
  "O(n^2)",
  "O(n^3)",
  "O(2^n)",
  "O(n * 2^n)",
  "O(n!)",
  "O(n + m)",
  "O(n * m)",
  "O(V + E)",
  "O(h)",
  "O(log^2 n)",
  "O(n log k)",
];

export function normalizeBigO(text: string) {
  return text
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/²/g, "^2")
    .replace(/\*\*/g, "^")
    .replace(/√\(?([a-z])\)?/g, "sqrt($1)")
    .replace(/[θΘ]/g, "o")
    .replace(/m\*n/g, "n*m")
    .replace(/m\+n/g, "n+m")
    .replace(/rows\*cols/g, "n*m");
}

function seeded(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export interface Quiz {
  answer: string;
  options: string[];
}

export function buildQuiz(answer: string | null, seed: string): Quiz | null {
  if (!answer || !/^O\(/.test(answer) || answer.length > 30) return null;
  const rand = seeded(seed);
  const norm = normalizeBigO(answer);
  const distractors = POOL.filter((o) => normalizeBigO(o) !== norm);
  // Prefer plausible neighbours: the complexities right around the answer.
  const anchor = POOL.findIndex((o) => normalizeBigO(o) === norm);
  const scored = distractors
    .map((o) => ({ o, s: (anchor >= 0 ? Math.abs(POOL.indexOf(o) - anchor) : 4) + rand() * 3 }))
    .sort((a, b) => a.s - b.s)
    .slice(0, 3)
    .map((x) => x.o);
  const options = [...scored, answer];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { answer, options };
}
