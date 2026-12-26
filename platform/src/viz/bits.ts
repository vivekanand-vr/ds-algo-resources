// Bit Manipulation module. Counting set bits lives in linear.ts and the prime sieve in graphs.ts.
import { type Args, binary, cells, type Example, type Input, ones, out, plural, Rec, row, span, type Tones, type TreeNode, type Val, type View, type Viz, where, width } from './core.ts';

const E = 'Module 08-Bit Manipulation/01-Easy/';
const M = 'Module 08-Bit Manipulation/02-Medium/';
const X = 'Module 08-Bit Manipulation/03-Advanced Math/';
const int = (key: string, label: string, value: string, min: number, max: number): Input => ({ key, label, kind: 'int', value, min, max });
const list = (value: string, over: Partial<Input> = {}): Input => ({ key: 'arr', label: 'Array', kind: 'ints', value, min: 1, max: 10, range: [0, 63], ...over });
/** Examples for one or more number inputs: a label, then the values in order. */
const ex = (keys: string[], ...rows: string[][]): Example[] => rows.map(([label, ...v]) => ({ label, set: Object.fromEntries(keys.map((k, i) => [k, v[i]])) }));
const times = (v: number[]) => v.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map<number, number>());
/** The row position of the bit worth 2^k. */
const pos = (w: number, k: number) => w - 1 - k;

/** XOR over an array. The arrays module starts from the first value, the bits module from 0. */
export const xorFold = (kind: 'first' | 'zero') => ({ arr }: Args) => {
  const r = new Rec();
  const w = width(...arr);
  const [start, step, end] = kind === 'first' ? ['int answer = nums[0]', 'answer ^= nums[i]', 'return answer'] : ['int result = 0', 'for (int x : nums) result ^= x', 'return result'];
  const name = kind === 'first' ? 'answer' : 'result';
  let acc = kind === 'first' ? arr[0] : 0;
  const first = kind === 'first' ? 1 : 0;
  r.add(start, `XOR of a value with itself is 0, so every pair cancels. Start with ${acc}.`, [row(arr, kind === 'first' ? { 0: 'active' } : {}), binary(name, acc, w, ones(acc, w, 'mark'))], { [name]: acc });
  for (let i = first; i < arr.length; i++) {
    const old = acc;
    acc ^= arr[i];
    const twin = arr.indexOf(arr[i]);
    r.add(step, `${old} ^ ${arr[i]} = ${acc}. ${twin < i ? `This is the second ${arr[i]}, so its bits are gone again.` : `The bits of ${arr[i]} are flipped.`}`, [row(arr, { ...span(0, i - 1, 'dim'), ...(twin < i ? { [twin]: 'compare' } : {}), [i]: 'active' }, { i }), binary(`${name} before`, old, w, ones(old, w, 'mark')), binary(`nums[${i}] = ${arr[i]}`, arr[i], w, ones(arr[i], w, 'compare')), binary(`${name} after`, acc, w, ones(old ^ acc, w, 'change'))], { i, [name]: acc });
  }
  r.add(end, `Every pair has cancelled out. ${acc} is the value without a partner.`, [row(arr, where(arr, (x) => x === acc, 'done')), binary(name, acc, w, ones(acc, w, 'done'))], { [name]: acc, ans: acc });
  return r.frames;
};
export const xorCheck = ({ arr }: Args) => ([...times(arr).values()].sort().join('').match(/^12*$/) ? null : 'Array: one value must appear once and every other value exactly twice.');

const kthBit = ({ n, k }: Args) => {
  const r = new Rec();
  const w = Math.max(width(n), k + 1);
  const at = 'return (n & (1 << k)) != 0';
  const mask = 1 << k;
  const p = pos(w, k);
  const hit = (n & mask) !== 0;
  r.add('bool checkKthBit', `Is bit ${k} of ${n} set? Bits are counted from the right, starting at 0.`, [binary(`n = ${n}`, n, w, ones(n, w, 'mark'))], { n, k });
  r.add(at, `1 << ${k} moves a single 1 to position ${k}. As a number that is ${mask}.`, [binary(`n = ${n}`, n, w, ones(n, w, 'mark')), binary(`1 << ${k}`, mask, w, { [p]: 'active' })], { n, k, mask });
  r.add(at, `AND keeps a bit only where both numbers have a 1. Everything except position ${k} becomes 0.`, [binary(`n = ${n}`, n, w, { ...ones(n, w, 'mark'), [p]: 'compare' }), binary(`1 << ${k}`, mask, w, { [p]: 'compare' }), binary('n & (1 << k)', n & mask, w, { [p]: 'change' })], { n, k, mask, and: n & mask });
  r.add(at, hit ? `The result is ${mask}, not 0. Bit ${k} is set: true.` : `The result is 0. Bit ${k} is not set: false.`, [binary('n & (1 << k)', n & mask, w, { [p]: 'done' })], { n, k, and: n & mask, ans: hit });
  return r.frames;
};

const isEven = ({ n }: Args) => {
  const r = new Rec();
  const w = width(n);
  const at = 'return (n & 1) == 0';
  const last = w - 1;
  r.add('bool isEven', `Every place value except the last one (1) is even. So only the last bit decides whether ${n} is even.`, [binary(`n = ${n}`, n, w, { ...ones(n, w, 'mark'), [last]: 'active' })], { n });
  r.add(at, 'The mask 1 has a single 1, in the last place.', [binary(`n = ${n}`, n, w, { [last]: 'compare' }), binary('1', 1, w, { [last]: 'active' })], { n });
  r.add(at, `The AND keeps only the last bit: ${n & 1}.`, [binary(`n = ${n}`, n, w, { [last]: 'compare' }), binary('1', 1, w, { [last]: 'compare' }), binary('n & 1', n & 1, w, { [last]: 'change' })], { n, and: n & 1 });
  r.add(at, n & 1 ? `It is 1, so ${n} is odd: false.` : `It is 0, so ${n} is even: true.`, [binary('n & 1', n & 1, w, { [last]: 'done' })], { n, and: n & 1, ans: !(n & 1) });
  return r.frames;
};

const powerOfTwo = ({ n }: Args) => {
  const r = new Rec();
  const w = width(n);
  const at = 'return n > 0 && (n & (n - 1)) == 0';
  r.add('bool isPowerOfTwo', `A power of two has exactly one set bit. ${n} has ${n.toString(2).replace(/0/g, '').length}. The code finds out without counting.`, [binary(`n = ${n}`, n, w, ones(n, w, 'mark'))], { n });
  if (n === 0) {
    r.add(at, '0 is not greater than 0, so the first test fails: false. Without it, 0 & -1 = 0 would look like a power of two.', [binary('n = 0', 0, w)], { n, ans: false });
    return r.frames;
  }
  const low = pos(w, Math.log2(n & -n));
  const and = n & (n - 1);
  r.add(at, `Subtract 1: the lowest set bit turns into 0 and every bit after it into 1.`, [binary(`n = ${n}`, n, w, { ...ones(n, w, 'mark'), [low]: 'active' }), binary(`n - 1 = ${n - 1}`, n - 1, w, span(low, w - 1, 'compare'))], { n });
  r.add(at, `The AND removes exactly the lowest set bit. What is left is ${and}.`, [binary(`n = ${n}`, n, w, ones(n, w, 'mark')), binary(`n - 1 = ${n - 1}`, n - 1, w, ones(n - 1, w, 'mark')), binary('n & (n - 1)', and, w, { ...ones(and, w, 'active'), [low]: 'change' })], { n, and });
  r.add(at, and ? `Other set bits remain, so ${n} is not a power of two: false.` : `Nothing remains, so that was the only set bit. ${n} is a power of two: true.`, [binary('n & (n - 1)', and, w, ones(and, w, 'done'))], { n, and, ans: and === 0 });
  return r.frames;
};

const xorSwap = ({ a: a0, b: b0 }: Args) => {
  const r = new Rec();
  let [a, b] = [a0 as number, b0 as number];
  const w = width(a, b);
  const view = (ta: Tones = {}, tb: Tones = {}): View[] => [binary(`a = ${a}`, a, w, ta), binary(`b = ${b}`, b, w, tb)];
  r.add('void swapNumbers', `Swap ${a} and ${b} without a third variable.`, view(ones(a, w, 'mark'), ones(b, w, 'compare')), { a, b });
  a ^= b;
  r.add('a = a ^ b;', `a now holds the difference: a 1 wherever the two numbers disagree (${a}).`, view(ones(a, w, 'change'), ones(b, w, 'compare')), { a, b });
  b = a ^ b;
  r.add('b = a ^ b;', `Applying the difference to ${b0} gives the old a: b = ${b}.`, view(ones(a, w, 'mark'), ones(b, w, 'change')), { a, b });
  a ^= b;
  r.add('a = a ^ b;@2', `Applying the difference to ${a0} gives the old b: a = ${a}.`, view(ones(a, w, 'change'), ones(b, w, 'mark')), { a, b });
  r.add('a = a ^ b;@2', a0 === b0 ? 'Equal values also work. Only one variable swapped with itself would be wiped to 0, which the guard at the top prevents.' : 'The two values have changed places.', view(ones(a, w, 'done'), ones(b, w, 'done')), { a, b, ans: `${a}, ${b}` });
  return r.frames;
};

const maxXor = ({ l, r: hi }: Args) => {
  const r = new Rec();
  const w = width(l, hi);
  const diff = l ^ hi;
  const top = [binary(`l = ${l}`, l, w, ones(l, w, 'mark')), binary(`r = ${hi}`, hi, w, ones(hi, w, 'mark'))];
  r.add('int diff = l ^ r', `Compare the two ends of the range. l ^ r has a 1 wherever they differ: ${diff}.`, [...top, binary(`diff = ${diff}`, diff, w, ones(diff, w, 'change'))], { l, r: hi, diff });
  if (!diff) {
    r.add('if (diff == 0) return 0', 'Both ends are the same number. The only XOR possible is a number with itself: 0.', top, { l, r: hi, diff, ans: 0 });
    return r.frames;
  }
  let mask = 1;
  const view = (): View[] => [binary(`diff = ${diff}`, diff, w, ones(diff, w, 'mark')), binary(`mask = ${mask}`, mask, w, { [pos(w, Math.log2(mask))]: 'active' })];
  r.add('int mask = 1', 'Bits in front of the highest difference are the same for every number in the range, so they always cancel. Find that highest differing bit.', view(), { diff, mask });
  while (mask << 1 <= diff) {
    mask <<= 1;
    r.add('mask <<= 1', `Shifted once more it still fits into ${diff}, so mask becomes ${mask}.`, view(), { diff, mask });
  }
  r.add('while ((mask << 1) <= diff)', `${mask << 1} would be larger than ${diff}. mask sits on the highest differing bit.`, view(), { diff, mask });
  const ans = (mask << 1) - 1;
  const x = (hi & ~(mask - 1)) >>> 0;
  r.add('return (mask << 1) - 1', `The range contains both ${x - 1} and ${x}, which differ in this bit and in all bits below it. The best XOR is ${ans}.`, [binary(`${x - 1}`, x - 1, w), binary(`${x}`, x, w), binary('their XOR', ans, w, ones(ans, w, 'done'))], { diff, mask, ans });
  return r.frames;
};

const divide = ({ a: dividend, b: divisor }: Args) => {
  const r = new Rec();
  const negative = dividend < 0 !== divisor < 0;
  let a = Math.abs(dividend);
  const b = Math.abs(divisor);
  const whole = a;
  let quotient = 0;
  const taken: Val[] = [];
  let ladder: [Val, Val][] = [];
  const view = (hot?: Val): View[] => [{ k: 'map', label: `multiple → multiple × ${b}`, entries: ladder.map((e) => [...e] as [Val, Val]), hot, empty: 'not started' }, out('taken away from a', taken, taken.length && hot === undefined ? { [taken.length - 1]: 'change' } : {})];
  r.add('bool negative', `Divide ${dividend} by ${divisor} without / or *. ${negative ? 'The signs differ, so the result will be negative.' : 'The signs match, so the result will not be negative.'} Work with ${a} and ${b}.`, view(), { a, b, quotient });
  while (a >= b) {
    let temp = b;
    let multiple = 1;
    ladder = [[1, b]];
    r.add('long long temp = b, multiple = 1', `${a} ≥ ${b}. Start with one times ${b}.`, view(1), { a, b, temp, multiple, quotient });
    while (a >= temp * 2) {
      temp *= 2;
      multiple *= 2;
      ladder.push([multiple, temp]);
      r.add('temp <<= 1', `${temp} still fits into ${a}. Shifting left doubles both numbers.`, view(multiple), { a, b, temp, multiple, quotient });
    }
    r.add('while (a >= (temp << 1))', `${temp * 2} is more than ${a}, so ${multiple} × ${b} = ${temp} is the largest step.`, view(multiple), { a, b, temp, multiple, quotient });
    a -= temp;
    taken.push(temp);
    r.add('a -= temp', `Take ${temp} away. ${a} is left.`, view(), { a, b, temp, multiple, quotient });
    quotient += multiple;
    r.add('quotient += multiple', `That was ${multiple} times ${b}, so the quotient grows to ${quotient}.`, view(), { a, b, temp, multiple, quotient });
  }
  r.add('while (a >= b)', whole < b ? `${a} is smaller than ${b} from the start, so nothing fits.` : `${a} is smaller than ${b}: it is the remainder.`, view(), { a, b, quotient });
  const ans = negative ? -quotient + 0 : quotient;
  r.add('return negative ?', `${dividend} / ${divisor} = ${ans}${a ? ', rounded towards 0' : ' exactly'}.`, view(), { quotient, negative, ans });
  return r.frames;
};

const bitsUpTo = ({ n: total }: Args) => {
  const r = new Rec();
  const h = width(total);
  const w = total + 1;
  const rows: Val[][] = Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, x) => (x >> (h - 1 - i)) & 1));
  const done: Tones = {};
  const view = (tones: Tones = {}): View[] => [{ k: 'grid', label: 'each column is one number in binary', rows, tones: { ...done, ...tones }, colHead: Array.from({ length: w }, (_, x) => x), rowHead: Array.from({ length: h }, (_, i) => 2 ** (h - 1 - i)) }];
  // low bits lo..hi-1 of columns from..to
  const block = (from: number, to: number, lo: number, hi: number, tone: Tones[string]): Tones => {
    const t: Tones = {};
    for (let x = from; x <= to; x++) for (let b = lo; b < hi; b++) if (rows[h - 1 - b][x]) t[`${h - 1 - b},${x}`] = tone;
    return t;
  };
  let sum = 0;
  let off = 0;
  let n = total as number;
  const parts: number[] = [];
  r.add('long long countSetBitsIn1ToN', `Count all the ones in the numbers 1 to ${n} by taking them in blocks.`, view(), { n });
  while (n > 0) {
    const x = Math.floor(Math.log2(n));
    r.add('int x = findLargestPowerOf2(n)', `The largest power of two up to ${n} is 2^${x} = ${2 ** x}.`, view(), { n, x });
    const low = x ? x * 2 ** (x - 1) : 0;
    const a = block(off, off + 2 ** x - 1, 0, x, 'change');
    r.add('long long bitsTillHighestPower', x ? `In a full block of ${2 ** x} numbers ${x === 1 ? 'the lowest bit' : `each of the ${x} low bits`} is 1 half the time: ${x} × ${2 ** (x - 1)} = ${low}.` : 'There are no lower bits: 0.', view(a), { n, x, bitsTillHighestPower: low });
    Object.assign(done, block(off, off + 2 ** x - 1, 0, x, 'done'));
    const msb = n - 2 ** x + 1;
    r.add('long long msbFromHighestPowerToN', `The top bit is 1 in the ${plural(msb, 'number')} after that: ${n} - ${2 ** x} + 1 = ${msb}.`, view(block(off + 2 ** x, off + n, x, x + 1, 'change')), { n, x, bitsTillHighestPower: low, msbFromHighestPowerToN: msb });
    Object.assign(done, block(off + 2 ** x, off + n, x, x + 1, 'done'));
    sum += low + msb;
    parts.push(low + msb);
    off += 2 ** x;
    n -= 2 ** x;
    r.add('long long remainingBits', n > 0 ? `Without the top bit, the remaining columns read 0 to ${n}. That is the same question again, with n = ${n}.` : 'Without the top bit, only a 0 is left.', view(n > 0 ? block(off, off + n, 0, x, 'active') : {}), { n, x, bitsTillHighestPower: low, msbFromHighestPowerToN: msb });
  }
  r.add('if (n <= 0) return 0', 'n is 0: nothing is left to count, and the calls return.', view(), { n });
  r.add('return bitsTillHighestPower', `Add up what each call found: ${parts.join(' + ')}${parts.length > 1 ? ` = ${sum}` : ''}.`, view(), { ans: sum });
  return r.frames;
};

const bitFlips = ({ a: start, b: goal }: Args) => {
  const r = new Rec();
  const w = width(start, goal);
  const diff = start ^ goal;
  let n = diff;
  let count = 0;
  const top = [binary(`start = ${start}`, start, w, ones(start, w, 'mark')), binary(`goal = ${goal}`, goal, w, ones(goal, w, 'mark'))];
  r.add('int minBitFlips', `How many bits of ${start} must flip to turn it into ${goal}?`, top, { start, goal });
  r.add('int diff = start ^ goal', `XOR marks exactly the places where they differ: ${diff}.`, [...top, binary(`diff = ${diff}`, diff, w, ones(diff, w, 'change'))], { start, goal, diff });
  r.add('int count = 0', 'Now count the ones in diff.', [binary('n', n, w, ones(n, w, 'mark'))], { n, count });
  while (n) {
    const low = pos(w, Math.log2(n & -n));
    const old = n;
    n &= n - 1;
    count++;
    r.add('n = n & (n - 1)', `Clear the lowest set bit: ${old} becomes ${n}. That is flip number ${count}.`, [binary('n before', old, w, { ...ones(old, w, 'mark'), [low]: 'active' }), binary('n after', n, w, { ...ones(n, w, 'mark'), [low]: 'change' })], { n, count });
  }
  r.add('return count', `n is 0 after ${plural(count, 'round')}.`, [binary('n', 0, w)], { n, count });
  r.add('return countSetBits(diff)', count ? `${plural(count, 'flip')} turn${count === 1 ? 's' : ''} ${start} into ${goal}.` : 'The numbers are equal, so no flip is needed.', [...top, binary(`diff = ${diff}`, diff, w, ones(diff, w, 'done'))], { ans: count });
  return r.frames;
};

const rangeXor = ({ l, r: hi }: Args) => {
  const r = new Rec();
  const px = (n: number) => (n < 0 ? 0 : [n, 1, n + 1, 0][n % 4]);
  const all = Array.from({ length: hi + 1 }, (_, i) => i);
  const view = (tones: Tones = {}, pt: Tones = {}): View[] => [{ ...row(all, tones), label: 'numbers', index: false } as View, { ...row(all.map(px), pt), label: 'XOR of 0 up to that number' } as View];
  r.add('return prefixXor(r) ^ prefixXor(l - 1)', `XOR of ${l}..${hi} is the XOR of 0..${hi} with 0..${l - 1} cancelled out again.`, view({ ...span(0, l - 1, 'dim'), ...span(l, hi, 'mark') }), { l, r: hi });
  const call = (n: number) => {
    if (n < 0) {
      r.add('if (n < 0) return 0', 'l is 0, so there is nothing to cancel: 0.', view(), { n, prefix: 0 });
      return 0;
    }
    const m = n % 4;
    r.add('switch (n % 4)', `The prefix XORs repeat in groups of four: n, 1, n + 1, 0. Here ${n} % 4 = ${m}.`, view({ [n]: 'active' }, where(all, (x) => x % 4 === m, 'mark')), { n, 'n % 4': m });
    r.add(['case 0: return n', 'case 1: return 1', 'case 2: return n + 1', 'default: return 0'][m], `So the XOR of 0..${n} is ${px(n)}, without a loop.`, view(span(0, n, 'compare'), { [n]: 'change' }), { n, 'n % 4': m, prefix: px(n) });
    return px(n);
  };
  const a = call(hi);
  const b = call(l - 1);
  r.add('return prefixXor(r) ^ prefixXor(l - 1)', `${a} ^ ${b} = ${a ^ b}.`, view({ ...span(0, l - 1, 'dim'), ...span(l, hi, 'done') }, { [hi]: 'active', ...(l ? { [l - 1]: 'active' } : {}) }), { l, r: hi, ans: a ^ b });
  return r.frames;
};

const subsets = ({ arr }: Args) => {
  const r = new Rec();
  const n = arr.length;
  const result: string[] = [];
  const view = (mask: number, i: number, subset: Val[], tones: Tones = {}): View[] => [row(arr, { ...where(arr, (_, q) => q < i && ((mask >> q) & 1) === 1, 'mark'), ...tones }, {}, undefined, 'nums'), { ...row(Array.from({ length: n }, (_, q) => (mask >> q) & 1), tones), label: `mask ${mask}, lowest bit first`, index: arr.map((_: number, q: number) => 2 ** q) } as View, out('subset', subset), out('result', result)];
  r.add('for (int mask = 0', `Each of the ${n} values is in or out: ${2 ** n} subsets. The bits of a counter from 0 to ${2 ** n - 1} go through all of them.`, view(0, 0, []), { n });
  for (let mask = 0; mask < 1 << n; mask++) {
    const subset: number[] = [];
    for (let i = 0; i < n; i++) {
      const on = (mask >> i) & 1;
      if (on) subset.push(arr[i]);
      r.add('if (mask & (1 << i))', on ? `Bit ${i} is 1: take ${arr[i]}.` : `Bit ${i} is 0: leave ${arr[i]} out.`, view(mask, i, subset, { [i]: on ? 'change' : 'active' }), { mask, i });
    }
    result.push(`{${subset.join(', ')}}`);
    r.add('result.push_back(subset)', `Mask ${mask} stands for {${subset.join(', ')}}.`, view(mask, n, subset), { mask });
  }
  r.add('return result', `All ${2 ** n} subsets are listed.`, [out('result', result, span(0, result.length - 1, 'done'))], { ans: result.join(' ') });
  return r.frames;
};

const twoOdd = ({ arr }: Args) => {
  const r = new Rec();
  const w = width(...arr);
  let xorAll = 0;
  r.add('int xorAll = 0', 'XOR everything. Values that appear an even number of times cancel, so the XOR of the two odd ones is left.', [row(arr), binary('xorAll', 0, w)], { xorAll });
  arr.forEach((x: number, i: number) => {
    const old = xorAll;
    xorAll ^= x;
    r.add('for (int x : nums) xorAll ^= x', `${old} ^ ${x} = ${xorAll}.`, [row(arr, { ...span(0, i - 1, 'dim'), [i]: 'active' }), binary('xorAll', xorAll, w, ones(old ^ xorAll, w, 'change'))], { x, xorAll });
  });
  const diffBit = xorAll & -xorAll;
  const p = pos(w, Math.log2(diffBit));
  r.add('int diffBit = xorAll & (-xorAll)', `Any 1 in ${xorAll} is a place where the two answers differ. Take the lowest: ${diffBit}.`, [binary(`xorAll = ${xorAll}`, xorAll, w, { ...ones(xorAll, w, 'mark'), [p]: 'active' }), binary('-xorAll', -xorAll, w, { [p]: 'compare' }), binary('diffBit', diffBit, w, { [p]: 'change' })], { xorAll, diffBit });
  let [a, b] = [0, 0];
  const ga: number[] = [];
  const gb: number[] = [];
  arr.forEach((x: number, i: number) => {
    const inA = (x & diffBit) !== 0;
    if (inA) (a ^= x), ga.push(x);
    else (b ^= x), gb.push(x);
    r.add(inA ? 'if (x & diffBit) a ^= x' : 'else b ^= x', `${x} has a ${inA ? 1 : 0} in that place, so it goes to group ${inA ? 'a' : 'b'}: ${inA ? 'a' : 'b'} = ${inA ? a : b}.`, [row(arr, { ...span(0, i - 1, 'dim'), [i]: 'active' }), binary(`x = ${x}`, x, w, { [p]: 'compare' }), out('group a', ga, inA ? { [ga.length - 1]: 'change' } : {}), out('group b', gb, inA ? {} : { [gb.length - 1]: 'change' })], { x, diffBit, a, b });
  });
  const odd = [a, b];
  if (a > b) {
    [a, b] = [b, a];
    r.add('if (a > b) swap(a, b)', 'Put the smaller one first.', [out('group a', ga), out('group b', gb)], { a, b });
  }
  r.add('return {a, b}', `Within each group the pairs cancelled. ${a} and ${b} are the values that appear an odd number of times.`, [row(arr, where(arr, (x) => odd.includes(x as number), 'done'))], { a, b, ans: `${a}, ${b}` });
  return r.frames;
};

const primeFactors = ({ n: start }: Args) => {
  const r = new Rec();
  let n = start as number;
  const factors: number[] = [];
  const nodes: TreeNode[] = [{ id: 0, v: n, parent: null }];
  const tones: Tones = {};
  let cur = 0;
  const view = (extra: Tones = {}): View[] => [{ k: 'tree', label: 'n, split step by step', nodes: [...nodes], tones: { ...tones, ...extra } }, out('factors', factors)];
  r.add('vector<int> factors', `Divide ${n} by the smallest numbers first. Whatever divides it then must be prime.`, view({ 0: 'active' }), { n });
  let i = 2;
  for (; i * i <= n; i++) {
    if (n % i) {
      r.add('if (n % i == 0)', `${i} does not divide ${n}.`, view({ [cur]: 'active' }), { n, i });
      continue;
    }
    factors.push(i);
    r.add('factors.push_back(i)', `${i} divides ${n}, so ${i} is a prime factor.`, view({ [cur]: 'active' }), { n, i });
    while (n % i === 0) {
      n /= i;
      const id = nodes.length;
      nodes.push({ id, v: i, parent: cur, side: 'l' }, { id: id + 1, v: n, parent: cur, side: 'r' });
      tones[id] = 'done';
      cur = id + 1;
      r.add('n /= i', `Divide by ${i}: ${n} is left.`, view({ [cur]: 'change' }), { n, i });
    }
  }
  r.add('for (int i = 2;', `${i} × ${i} = ${i * i} is more than ${n}. No smaller divisor is possible any more.`, view({ [cur]: 'active' }), { n, i });
  if (n > 1) {
    factors.push(n);
    tones[cur] = 'done';
    r.add('if (n > 1) factors.push_back(n)', `${n} is left over and has no divisor up to its square root, so it is prime.`, view({ [cur]: 'change' }), { n });
  }
  r.add('return factors', factors.length ? `Prime factors of ${start}: ${factors.join(', ')}.` : '1 has no prime factors.', view(), { n, ans: factors.join(', ') });
  return r.frames;
};

const divisorSum = ({ n }: Args) => {
  const r = new Rec();
  const rows: Val[][] = Array.from({ length: n }, () => Array(n).fill(''));
  const head = Array.from({ length: n }, (_, i) => i + 1);
  let total = 0;
  const view = (tones: Tones = {}): View[] => [{ k: 'grid', label: 'row d, column k: d is written where it divides k', rows: rows.map((x) => [...x]), rowHead: head, colHead: head, tones: { ...(Object.fromEntries(rows.flatMap((x, i) => x.flatMap((y, j) => (y === '' ? [[`${i},${j}`, 'dim']] : [])))) as Tones), ...tones } }];
  r.add('long long total = 0', `Add up all divisors of all numbers from 1 to ${n}. Instead of listing the divisors of each number, ask how often each d is used.`, view(), { n, total });
  for (let d = 1; d <= n; d++) {
    const c = Math.floor(n / d);
    const hit: Tones = {};
    for (let k = d; k <= n; k += d) {
      rows[d - 1][k - 1] = d;
      hit[`${d - 1},${k - 1}`] = 'change';
    }
    total += d * c;
    r.add('total += d * (n / d)', `${d} divides ${plural(c, 'number')} up to ${n}, so it adds ${d} × ${c} = ${d * c}.`, view(hit), { n, d, 'n / d': c, total });
  }
  r.add('return total', `Each column holds the divisors of one number. Everything together adds up to ${total}.`, view(), { n, total, ans: total });
  return r.frames;
};

const spfSieve = ({ x: q }: Args) => {
  const r = new Rec();
  const n = q + 1;
  const spf = Array(n).fill(0);
  const W = 10;
  const at = (x: number) => `${Math.floor(x / W)},${x % W}`;
  const view = (tones: Tones = {}): View => ({ k: 'grid', label: 'spf[number]: row + column = number', rows: Array.from({ length: Math.ceil(n / W) }, (_, i) => Array.from({ length: W }, (_, j) => (i * W + j < n && spf[i * W + j] ? spf[i * W + j] : ''))), rowHead: Array.from({ length: Math.ceil(n / W) }, (_, i) => i * W), colHead: Array.from({ length: W }, (_, j) => j), tones });
  r.add('void buildSpfSieve', `Build a table of smallest prime factors. The code goes up to 100000. The table here stops at ${q}.`, [view()]);
  let i = 2;
  for (; i * i < n; i++) {
    if (spf[i]) {
      r.add('if (spf[i] == 0) {', `${i} already has the smallest factor ${spf[i]}, so it is not prime.`, [view({ [at(i)]: 'compare' })], { i });
      continue;
    }
    const hit: Tones = {};
    for (let j = i * i; j < n; j += i) if (!spf[j]) (spf[j] = i), (hit[at(j)] = 'change');
    r.add('if (spf[j] == 0) spf[j] = i', `${i} has no factor yet, so it is prime. Write ${i} into its multiples from ${i * i} on, but only where the cell is empty.`, [view({ ...hit, [at(i)]: 'active' })], { i });
    spf[i] = i;
    r.add('spf[i] = i;', `The smallest prime factor of ${i} is ${i} itself.`, [view({ [at(i)]: 'change' })], { i });
  }
  const rest: Tones = {};
  for (; i < n; i++) if (!spf[i]) (spf[i] = i), (rest[at(i)] = 'change');
  r.add('spf[i] = i;', 'Every number that is still empty is prime as well and gets itself.', [view(rest)]);
  let x = q as number;
  const factors: number[] = [];
  while (x !== 1) {
    const f = spf[x];
    factors.push(f);
    r.add('factors.push_back(spf[x])', `Look up ${x}: its smallest prime factor is ${f}.`, [view({ [at(x)]: 'active' }), out('factors', factors, { [factors.length - 1]: 'change' })], { x });
    x /= f;
    r.add('x /= spf[x]', `Divide: ${x * f} / ${f} = ${x}.`, [view(x > 1 ? { [at(x)]: 'compare' } : {}), out('factors', factors)], { x });
  }
  r.add('return factors', `${q} = ${factors.join(' × ')}. Each query only takes one lookup per factor.`, [view(), out('factors', factors, span(0, factors.length - 1, 'done'))], { x, ans: factors.join(', ') });
  return r.frames;
};

const fastPow = ({ x: x0, n }: Args) => {
  const r = new Rec();
  const f = (v: number) => Number(v.toPrecision(6));
  let x = x0 as number;
  let N = n as number;
  let result = 1;
  const w = width(n);
  const bits = [...Math.abs(n).toString(2).padStart(w, '0')];
  let k = 0;
  const view = (tones: Tones = {}): View => ({ k: 'array', label: `N = ${Math.abs(n)} in binary`, cells: cells(bits), index: bits.map((_, i) => 2 ** (w - 1 - i)), tones: { ...span(w - k, w - 1, 'dim'), ...tones } });
  const vars = () => ({ N, x: f(x), result: f(result) });
  r.add('long long N = n', `Work out ${x0} to the power ${n}. The binary digits of the exponent say which powers of x to multiply.`, [view()], { N, x });
  if (N < 0) {
    x = 1 / x;
    N = -N;
    r.add('x = 1 / x', `The exponent is negative: use 1 / ${x0} = ${f(x)} and the exponent ${N}.`, [view()], vars());
  }
  r.add('double result = 1.0', 'Read the exponent from its last bit to its first.', [view()], vars());
  while (N > 0) {
    const on = N & 1;
    const p = w - 1 - k;
    const old = result;
    if (on) result *= x;
    r.add('if (N & 1) result *= x', on ? `The last bit of N is 1. Multiply: ${f(old)} × ${f(x)} = ${f(result)}.` : 'The last bit of N is 0. Leave the result alone.', [view({ [p]: on ? 'change' : 'active' })], vars());
    x *= x;
    r.add('x *= x', `Square x to get the next power: x to the ${2 ** (k + 1)} is ${f(x)}.`, [view({ [p]: 'active' })], vars());
    N = Math.floor(N / 2);
    k++;
    r.add('N >>= 1', N ? `Drop that bit. N is ${N}.` : 'Drop that bit. N is 0, so the loop ends.', [view()], vars());
  }
  r.add('return result', `${x0} to the power ${n} is ${f(result)}, after ${plural(k, 'round')} instead of ${plural(Math.abs(n), 'multiplication')}.`, [view()], { result: f(result), ans: f(result) });
  return r.frames;
};

const oddPair = ({ arr }: Args) => ([...times(arr).values()].filter((c) => c % 2).length === 2 ? null : 'Array: exactly two values must appear an odd number of times.');
const ordered = ({ l, r }: Args) => (l <= r ? null : 'l must not be larger than r.');
const group = 'Bits and numbers';
const N = (value: string, min = 0, max = 1023) => int('n', 'n', value, min, max);

export default [
  { id: 'kth-bit', title: 'Check the kth bit', group, blurb: 'Shift a 1 into place and AND', file: E + '01-check_kth_bit.cpp', fns: ['bool checkKthBit'], build: kthBit, inputs: [N('5'), int('k', 'k', '0', 0, 9)], examples: ex(['n', 'k'], ['Bit not set', '5', '1'], ['Top bit', '40', '5'], ['Beyond the number', '3', '6'], ['n = 0', '0', '2'], ['All ones', '63', '4']) },
  { id: 'even-odd', title: 'Even or odd', group, blurb: 'Only the last bit matters', file: E + '02-is_even.cpp', fns: ['bool isEven'], build: isEven, inputs: [N('4')], examples: ex(['n'], ['Odd', '7'], ['Zero', '0'], ['One', '1'], ['Large even', '1000'], ['One below a power of two', '255']) },
  { id: 'power-of-two', title: 'Power of two', group, blurb: 'Exactly one set bit', file: E + '03-is_power_of_2.cpp', fns: ['bool isPowerOfTwo'], build: powerOfTwo, inputs: [N('16')], examples: ex(['n'], ['Not a power', '18'], ['One', '1'], ['Zero', '0'], ['One less', '31'], ['Two bits far apart', '513'], ['Large power', '512']) },
  { id: 'xor-swap', title: 'Swap with XOR', group, blurb: 'Three XORs, no third variable', file: E + '05-swap_two_numbers.cpp', fns: ['void swapNumbers'], build: xorSwap, inputs: [int('a', 'a', '5', 0, 255), int('b', 'b', '9', 0, 255)], examples: ex(['a', 'b'], ['Equal values', '6', '6'], ['One is zero', '0', '12'], ['No common bits', '10', '5'], ['Different sizes', '3', '200']) },
  { id: 'max-xor-range', title: 'Largest XOR in a range', group, blurb: 'The highest bit where l and r differ', file: E + '06-maximising_xor.cpp', fns: ['int maximizingXor'], check: ordered, build: maxXor, inputs: [int('l', 'l', '10', 0, 255), int('r', 'r', '15', 0, 255)], examples: ex(['l', 'r'], ['Same number', '7', '7'], ['Neighbours', '8', '9'], ['Across a power of two', '7', '8'], ['From zero', '0', '20'], ['Wide range', '11', '100']) },
  { id: 'divide', title: 'Divide without /', group, blurb: 'Subtract doubled divisors', file: E + '07-divide_two_integers.cpp', fns: ['int divide'], check: ({ b }) => (b ? null : 'Divisor: division by 0 is not possible.'), build: divide, inputs: [int('a', 'Dividend', '43', -999, 999), int('b', 'Divisor', '5', -999, 999)], examples: ex(['a', 'b'], ['Negative dividend', '-22', '7'], ['Both negative', '-40', '-8'], ['Divisor is larger', '3', '10'], ['Divide by 1', '13', '1'], ['Exact result', '96', '6'], ['Large quotient', '999', '3']) },
  { id: 'set-bits-1-to-n', title: 'Set bits from 1 to n', group, blurb: 'Count whole blocks at once', file: E + '08-count_set_bits_in_1_to_n.cpp', fns: ['long long countSetBitsIn1ToN'], build: bitsUpTo, inputs: [N('11', 1, 15)], examples: ex(['n'], ['One', '1'], ['Power of two', '8'], ['One below a power', '7'], ['Small', '3'], ['Largest here', '15'], ['Three calls deep', '13']) },
  { id: 'bit-flips', title: 'Fewest bit flips', group, blurb: 'Count the ones in start ^ goal', file: M + '01-min_bits_to_flip_to_convert.cpp', fns: ['int minBitFlips', 'int countSetBits'], build: bitFlips, inputs: [int('a', 'start', '10', 0, 1023), int('b', 'goal', '7', 0, 1023)], examples: ex(['a', 'b'], ['Equal numbers', '9', '9'], ['One flip', '8', '12'], ['Every bit', '21', '10'], ['From zero', '0', '15'], ['Different lengths', '3', '64']) },
  { id: 'single-number-bits', title: 'Single number from 0', group, blurb: 'XOR of everything', file: M + '02-single_number.cpp', fns: ['int singleNumber'], build: xorFold('zero'), check: xorCheck, inputs: [list('4, 1, 2, 1, 2', { max: 11 })], examples: ex(['arr'], ['Only one value', '12'], ['Single one last', '3, 3, 8, 8, 5'], ['Nested pairs', '1, 2, 3, 2, 1'], ['Same bits shared', '7, 6, 7, 6, 15'], ['0 is the single one', '9, 0, 9']) },
  { id: 'xor-range', title: 'XOR of a range', group, blurb: 'Prefix XORs repeat every four', file: M + '03-xor_of_number_range.cpp', fns: ['int prefixXor', 'int xorOfRange'], check: ordered, build: rangeXor, inputs: [int('l', 'l', '2', 0, 15), int('r', 'r', '5', 0, 15)], examples: ex(['l', 'r'], ['From 1', '1', '10'], ['One number', '6', '6'], ['From 0', '0', '7'], ['Whole group of four', '4', '7'], ['Wide range', '3', '14']) },
  { id: 'subsets-bitmask', title: 'Subsets by bitmask', group, blurb: 'Count in binary, read off the subsets', file: M + '04-subsets.cpp', fns: ['vector<vector<int>> subsets'], build: subsets, inputs: [list('1, 2, 3', { max: 4, range: [-99, 99] })], examples: ex(['arr'], ['One value', '5'], ['Two values', '4, 7'], ['Four values', '1, 2, 3, 4'], ['Negative values', '-1, 0, 1']) },
  { id: 'two-odd', title: 'Two odd ones out', group, blurb: 'Split by a bit where they differ', file: M + '05-two_numbers_appearing_odd_times.cpp', fns: ['vector<int> twoOddOccurring'], build: twoOdd, check: oddPair, inputs: [list('1, 2, 1, 3, 5, 2')], examples: ex(['arr'], ['Just the two', '9, 4'], ['Three times', '7, 7, 7, 3'], ['Differ in a high bit', '2, 34, 6, 6'], ['Differ in one bit', '12, 8, 5, 5, 1, 1'], ['0 is one of them', '0, 6, 4, 4']) },
  { id: 'prime-factors', title: 'Prime factors', group, blurb: 'Trial division up to the square root', file: X + '01-prime_factors.cpp', fns: ['vector<int> primeFactors'], build: primeFactors, inputs: [N('60', 1, 2000)], examples: ex(['n'], ['Prime', '97'], ['Power of two', '64'], ['Square of a prime', '49'], ['Large factor left', '194'], ['Three primes', '1001'], ['One', '1']) },
  { id: 'divisor-sum', title: 'Sum of all divisors', group, blurb: 'Count each divisor by its multiples', file: X + '02-all_divisors.cpp', fns: ['long long sumOfDivisors'], build: divisorSum, inputs: [N('4', 1, 12)], examples: ex(['n'], ['One', '1'], ['Six', '6'], ['Prime', '7'], ['Ten', '10'], ['Twelve', '12']) },
  { id: 'spf-sieve', title: 'Smallest prime factor sieve', group, blurb: 'Build once, factorise by lookup', file: X + '04-prime_factors_using_sieve.cpp', fns: ['void buildSpfSieve', 'vector<int> factorize'], build: spfSieve, inputs: [int('x', 'Query x', '60', 2, 99)], examples: ex(['x'], ['Prime', '53'], ['Power of two', '64'], ['Square of a prime', '49'], ['Two primes', '77'], ['Many factors', '96'], ['Smallest query', '2']) },
  { id: 'fast-pow', title: 'Fast exponentiation', group, blurb: 'Square x, read the exponent bit by bit', file: X + '05-pow.cpp', fns: ['double myPow'], check: ({ x, n }) => (x === 0 && n < 0 ? 'x: 0 has no negative powers.' : null), build: fastPow, inputs: [int('x', 'x', '2', -9, 9), int('n', 'n', '10', -30, 30)], examples: ex(['x', 'n'], ['Negative exponent', '2', '-2'], ['Exponent 0', '7', '0'], ['Negative base', '-3', '5'], ['All bits set', '2', '15'], ['One bit set', '3', '16'], ['Base 1', '1', '30']) },
] satisfies Viz[];
