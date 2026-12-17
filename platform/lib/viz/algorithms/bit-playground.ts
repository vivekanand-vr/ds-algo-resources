// Pure helpers for the bit playground. Values are kept as unsigned integers
// masked to the chosen width (8 or 16 bits); the signed view is derived with
// two's complement.

export type BitWidth = 8 | 16;

export function mask(width: BitWidth) {
  return width === 8 ? 0xff : 0xffff;
}

export function clamp(value: number, width: BitWidth) {
  return value & mask(width);
}

export function toSigned(value: number, width: BitWidth) {
  const top = 1 << (width - 1);
  return value & top ? value - (1 << width) : value;
}

/** bits most-significant first */
export function toBits(value: number, width: BitWidth) {
  return Array.from({ length: width }, (_, i) => (value >> (width - 1 - i)) & 1);
}

export function popcount(value: number) {
  let count = 0;
  let rest = value;
  while (rest) {
    rest &= rest - 1;
    count++;
  }
  return count;
}

export interface OperationRow {
  label: string;
  expression: string;
  value: number;
  explain: string;
}

export function operations(a: number, b: number, shift: number, width: BitWidth): OperationRow[] {
  return [
    { label: "AND", expression: "A & B", value: clamp(a & b, width), explain: "1 only where both bits are 1. Use it to test or clear bits." },
    { label: "OR", expression: "A | B", value: clamp(a | b, width), explain: "1 where either bit is 1. Use it to set bits." },
    { label: "XOR", expression: "A ^ B", value: clamp(a ^ b, width), explain: "1 where the bits differ. x ^ x = 0, so pairs cancel out." },
    { label: "NOT", expression: "~A", value: clamp(~a, width), explain: "Flip every bit. In two's complement ~A = -A - 1." },
    { label: "SHL", expression: `A << ${shift}`, value: clamp(a << shift, width), explain: `Shift left by ${shift}: multiply by 2^${shift} (bits that fall off the top are lost).` },
    { label: "SHR", expression: `A >> ${shift}`, value: clamp(a >>> shift, width), explain: `Shift right by ${shift}: divide by 2^${shift}, rounding down.` },
  ];
}

export interface TrickRow {
  name: string;
  expression: string;
  /** the result as a number to show as bits, or null for a yes/no trick */
  value: number | null;
  verdict?: string;
  /** bit positions (0 = least significant) to highlight in the result */
  highlight: number[];
  explain: string;
}

export function tricks(n: number, k: number, width: BitWidth): TrickRow[] {
  const lowest = n & -n;
  const lowestIndex = lowest ? Math.log2(lowest) : -1;
  const isPower = n > 0 && (n & (n - 1)) === 0;
  return [
    {
      name: "Clear the lowest set bit",
      expression: "n & (n - 1)",
      value: clamp(n & (n - 1), width),
      highlight: lowestIndex >= 0 ? [lowestIndex] : [],
      explain: "n - 1 flips the lowest 1 and every 0 below it, so the AND wipes exactly that bit. Repeat it to count set bits.",
    },
    {
      name: "Isolate the lowest set bit",
      expression: "n & -n",
      value: clamp(lowest, width),
      highlight: lowestIndex >= 0 ? [lowestIndex] : [],
      explain: "-n is ~n + 1 in two's complement, which matches n only at its lowest 1.",
    },
    {
      name: `Check bit ${k}`,
      expression: `(n >> ${k}) & 1`,
      value: null,
      verdict: (n >> k) & 1 ? `bit ${k} is ON` : `bit ${k} is OFF`,
      highlight: [k],
      explain: "Shift the bit you care about down to position 0, then mask everything else off.",
    },
    {
      name: `Toggle bit ${k}`,
      expression: `n ^ (1 << ${k})`,
      value: clamp(n ^ (1 << k), width),
      highlight: [k],
      explain: "XOR with a one-bit mask flips just that bit.",
    },
    {
      name: "Power of two?",
      expression: "n > 0 && (n & (n - 1)) == 0",
      value: null,
      verdict: isPower ? `yes, ${n} = 2^${Math.log2(n)}` : "no",
      highlight: isPower ? [Math.log2(n)] : [],
      explain: "A power of two has exactly one set bit, so clearing the lowest one leaves zero.",
    },
    {
      name: "Count set bits",
      expression: "__builtin_popcount(n)",
      value: null,
      verdict: `${popcount(n)} bit${popcount(n) === 1 ? "" : "s"} set`,
      highlight: toBits(n, width)
        .map((bit, i) => (bit ? width - 1 - i : -1))
        .filter((i) => i >= 0),
      explain: "Brian Kernighan's loop: keep doing n &= n - 1 until n is 0, counting the iterations.",
    },
  ];
}
