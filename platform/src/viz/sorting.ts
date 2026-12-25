import { type Args, type Cell, Rec, span, type Tones, type View, type Viz } from './core.ts';

const DIR = 'Module 02-Sorting Algorithms/';
const input = [{ key: 'arr', label: 'Array', kind: 'ints' as const, value: '34, 12, 25, 64, 22, 11, 90, 45', min: 2, max: 10, range: [1, 99] as [number, number] }];
const bars = (a: Cell[], tones: Tones = {}, ptr?: Record<string, number>, range?: [number, number]): View => ({ k: 'array', cells: a.map((c) => ({ ...c })), tones, ptr, range, bars: true });
const track = (arr: number[]): Cell[] => arr.map((v, i) => ({ id: i, v }));
const swap = (a: Cell[], i: number, j: number) => ([a[i], a[j]] = [a[j], a[i]]);

const bubble = ({ arr }: Args) => {
  const r = new Rec();
  const a = track(arr);
  const n = a.length;
  r.add('void bubbleSortOptimized', 'Neighbours that are out of order get swapped, so large values drift right.', [bars(a)], { n });
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    const done = span(n - i, n - 1, 'done');
    r.add('bool swapped = false', `Pass ${i + 1}: walk from the left up to index ${n - i - 1}.`, [bars(a, done)], { i, swapped });
    for (let j = 0; j < n - i - 1; j++) {
      const gt = a[j].v > a[j + 1].v;
      r.add('if (arr[j] > arr[j + 1])', `${a[j].v} > ${a[j + 1].v}? ${gt ? 'Yes, so swap them.' : 'No, leave them.'}`, [bars(a, { ...done, [j]: 'active', [j + 1]: 'compare' }, { j })], { i, j, swapped });
      if (gt) {
        swap(a, j, j + 1);
        swapped = true;
        r.add('swapped = true', `${a[j + 1].v} moves one step right.`, [bars(a, { ...done, [j]: 'change', [j + 1]: 'change' }, { j })], { i, j, swapped });
      }
    }
    if (!swapped) {
      r.add('if (!swapped) break', 'A whole pass without a swap means the array is sorted. Stop early.', [bars(a, span(0, n - 1, 'done'))], { i, swapped });
      return r.frames;
    }
    r.add('if (!swapped) break', `${a[n - 1 - i].v} is the largest of this pass, so it is now in its final place.`, [bars(a, span(n - i - 1, n - 1, 'done'))], { i, swapped });
  }
  r.add('if (!swapped) break', 'Every pass is finished. The array is sorted.', [bars(a, span(0, n - 1, 'done'))]);
  return r.frames;
};

const selection = ({ arr }: Args) => {
  const r = new Rec();
  const a = track(arr);
  const n = a.length;
  r.add('void selectionSort', 'Find the smallest remaining value, then put it at the front of the unsorted part.', [bars(a)], { n });
  for (let i = 0; i < n - 1; i++) {
    let m = i;
    const done = span(0, i - 1, 'done');
    r.add('int minIndex = i', `Assume index ${i} holds the smallest remaining value, ${a[i].v}.`, [bars(a, { ...done, [i]: 'mark' }, { i, min: m })], { i, minIndex: m });
    for (let j = i + 1; j < n; j++) {
      const lt = a[j].v < a[m].v;
      r.add('if (arr[j] < arr[minIndex])', `${a[j].v} < ${a[m].v}? ${lt ? 'Yes, a new minimum.' : 'No.'}`, [bars(a, { ...done, [m]: 'mark', [j]: 'active' }, { i, j, min: m })], { i, j, minIndex: m });
      if (lt) {
        m = j;
        r.add('minIndex = j', `Remember index ${j}: ${a[j].v} is the smallest so far.`, [bars(a, { ...done, [m]: 'mark' }, { i, j, min: m })], { i, j, minIndex: m });
      }
    }
    if (m !== i) {
      swap(a, i, m);
      r.add('arr[i] = arr[minIndex]', `Swap: ${a[i].v} goes to index ${i}, its final place.`, [bars(a, { ...done, [i]: 'change', [m]: 'change' }, { i })], { i, minIndex: m });
    } else r.add('if (minIndex != i)', `${a[i].v} is already in the right place, so no swap is needed.`, [bars(a, { ...done, [i]: 'done' }, { i })], { i, minIndex: m });
  }
  r.add('for (int i = 0; i < n - 1; i++)', 'Only one value is left and it must be the largest. Sorted.', [bars(a, span(0, n - 1, 'done'))]);
  return r.frames;
};

const insertion = ({ arr }: Args) => {
  const r = new Rec();
  const a = track(arr);
  const n = a.length;
  r.add('void insertionSort', 'The left part is always sorted. Each new value is slid into its place there.', [bars(a, { 0: 'done' })], { n });
  for (let i = 1; i < n; i++) {
    const key = a[i].v as number;
    a[i] = { ...a[i], hole: true };
    let j = i - 1;
    const done = () => Object.fromEntries(a.slice(0, i + 1).map((_, k) => [k, 'done'])) as Tones;
    r.add('int key = arr[i]', `Lift out key = ${key}. Everything to its left is sorted.`, [bars(a, done(), { i, j })], { i, j, key });
    while (j >= 0) {
      const gt = (a[j].v as number) > key;
      r.add('while (j >= 0 && arr[j] > key)', `${a[j].v} > ${key}? ${gt ? 'Yes, it must move right.' : 'No, the key belongs just after it.'}`, [bars(a, { ...done(), [j]: 'active' }, { i, j })], { i, j, key });
      if (!gt) break;
      swap(a, j, j + 1);
      j--;
      r.add('arr[j + 1] = arr[j]', `${a[j + 2].v} shifts one step right and the gap moves left.`, [bars(a, { ...done(), [j + 2]: 'change' }, { i, j })], { i, j, key });
    }
    a[j + 1] = { ...a[j + 1], hole: false };
    r.add('arr[j + 1] = key', `Drop ${key} into the gap at index ${j + 1}.`, [bars(a, { ...done(), [j + 1]: 'change' }, { i })], { i, j, key });
  }
  r.add('for (int i = 1; i < n; i++)', 'Every value has been inserted. Sorted.', [bars(a, span(0, n - 1, 'done'))]);
  return r.frames;
};

const mergeSort = ({ arr }: Args) => {
  const r = new Rec();
  const a = track(arr);
  const n = a.length;
  const outside = (l: number, h: number): Tones => ({ ...span(0, l - 1, 'dim'), ...span(h + 1, n - 1, 'dim') });
  const sort = (l: number, h: number, depth: number) => {
    if (l >= h) {
      r.add('if (left >= right) return', `A single value, ${a[l].v}, is already sorted.`, [bars(a, { ...outside(l, h), [l]: 'done' }, undefined, [l, h])], { left: l, right: h, depth });
      return;
    }
    const m = l + Math.floor((h - l) / 2);
    r.add('int mid = left', `Split ${l}..${h} into ${l}..${m} and ${m + 1}..${h}.`, [bars(a, { ...outside(l, h), ...span(l, m, 'active'), ...span(m + 1, h, 'compare') }, { left: l, mid: m, right: h }, [l, h])], { left: l, mid: m, right: h, depth });
    sort(l, m, depth + 1);
    sort(m + 1, h, depth + 1);
    const L = a.slice(l, m + 1);
    const R = a.slice(m + 1, h + 1);
    for (let k = l; k <= h; k++) a[k] = { id: `gap${k}`, v: a[k].v, hole: true };
    let i = 0;
    let j = 0;
    const show = (note: string, at: string, tones: Tones, k: number) => {
      const side = (c: Cell[], used: number, label: string): View => ({ k: 'array', label, cells: c, index: false, tones: { ...span(0, used - 1, 'dim'), ...(used < c.length ? { [used]: 'active' } : {}) } });
      r.add(at, note, [bars(a, { ...outside(l, h), ...tones }, k <= h ? { k } : undefined, [l, h]), side(L, i, 'leftArr'), side(R, j, 'rightArr')], { left: l, right: h, i, j, k });
    };
    show(`Copy both sorted halves out, then merge them back into ${l}..${h}.`, 'int i = 0, j = 0, k = left', {}, l);
    for (let k = l; k <= h; k++) {
      const both = i < L.length && j < R.length;
      const left = both ? L[i].v <= R[j].v : i < L.length;
      const why = both ? (left ? `${L[i].v} ≤ ${R[j].v}, take ${L[i].v} from the left.` : `${R[j].v} < ${L[i].v}, take ${R[j].v} from the right.`) : `One side is used up, so copy ${left ? L[i].v : R[j].v}.`;
      a[k] = left ? L[i++] : R[j++];
      const at = left ? (both ? 'arr[k] = leftArr[i]' : 'arr[k] = leftArr[i]@2') : both ? 'arr[k] = rightArr[j]' : 'arr[k] = rightArr[j]@2';
      show(why, at, { ...span(l, k - 1, 'done'), [k]: 'change' }, k + 1);
    }
  };
  r.add('void mergeSort(int arr[], int left', 'Split until single values remain, then merge sorted halves back together.', [bars(a)], { n });
  sort(0, n - 1, 0);
  r.add('merge(arr, left, mid, right);', 'The last merge covers the whole array. Sorted.', [bars(a, span(0, n - 1, 'done'))]);
  return r.frames;
};

const quick = ({ arr }: Args) => {
  const r = new Rec();
  const a = track(arr);
  const n = a.length;
  const fixed: Tones = {};
  const base = (l: number, h: number): Tones => ({ ...span(0, l - 1, 'dim'), ...span(h + 1, n - 1, 'dim'), ...fixed });
  const part = (l: number, h: number) => {
    const p = a[l].v as number;
    let i = l;
    let j = h;
    const at = (line: string, note: string, tones: Tones = {}) => r.add(line, note, [bars(a, { ...base(l, h), [l]: 'mark', ...tones }, { ...(i <= h ? { i } : {}), ...(j >= l ? { j } : {}) }, [l, h])], { low: l, high: h, pivot: p, i, j });
    at('int pivot = arr[low]', `Partition ${l}..${h} around pivot ${p}.`);
    while (i < j) {
      while (i <= h && (a[i].v as number) <= p) {
        at('while (i <= high && arr[i] <= pivot)', `${a[i].v} ≤ ${p}, so it may stay on the left. Move i on.`, i === l ? {} : { [i]: 'active' });
        i++;
      }
      if (i <= h) at('while (i <= high && arr[i] <= pivot)', `i stops at ${a[i].v}: it is larger than ${p} and belongs on the right.`, { [i]: 'active' });
      while (j >= l && (a[j].v as number) > p) {
        at('while (j >= low && arr[j] > pivot)', `${a[j].v} > ${p}, so it may stay on the right. Move j back.`, { [j]: 'compare' });
        j--;
      }
      at('while (j >= low && arr[j] > pivot)', `j stops at ${a[j].v}, which is not larger than ${p}.`, j === l ? {} : { [j]: 'compare' });
      if (i < j) {
        swap(a, i, j);
        at('arr[i] = arr[j]', `i and j have not met: swap ${a[j].v} and ${a[i].v}.`, { [i]: 'change', [j]: 'change' });
      }
    }
    swap(a, l, j);
    fixed[j] = 'done';
    r.add('arr[low] = arr[j]', `The pointers crossed. Pivot ${p} goes to index ${j}, its final place.`, [bars(a, { ...base(l, h), [j]: 'done' }, { j }, [l, h])], { low: l, high: h, pivot: p, j });
    return j;
  };
  const sort = (l: number, h: number) => {
    if (l < h) {
      const p = part(l, h);
      sort(l, p - 1);
      sort(p + 1, h);
    } else if (l === h) {
      fixed[l] = 'done';
      r.add('if (low < high)', `Range ${l}..${h} holds one value, so it is already in place.`, [bars(a, base(l, h), undefined, [l, h])], { low: l, high: h });
    }
  };
  r.add('void quickSort(int arr[], int low', 'Put one pivot in its final place, then do the same on each side of it.', [bars(a)], { n });
  sort(0, n - 1);
  r.add('void quickSort(int arr[], int low', 'Every pivot is in place. Sorted.', [bars(a, span(0, n - 1, 'done'))]);
  return r.frames;
};

const g = 'Sorting';
export default [
  { id: 'bubble-sort', title: 'Bubble sort', group: g, blurb: 'Swap neighbours until nothing moves', file: DIR + 'bubble_sort.cpp', fns: ['void bubbleSortOptimized'], inputs: input, build: bubble },
  { id: 'selection-sort', title: 'Selection sort', group: g, blurb: 'Pick the smallest, place it, repeat', file: DIR + 'selection_sort.cpp', fns: ['void selectionSort(int arr[], int n)'], inputs: input, build: selection },
  { id: 'insertion-sort', title: 'Insertion sort', group: g, blurb: 'Slide each value into a sorted prefix', file: DIR + 'insertion_sort.cpp', fns: ['void insertionSort(int arr[], int n)'], inputs: input, build: insertion },
  { id: 'merge-sort', title: 'Merge sort', group: g, blurb: 'Split in half, merge back in order', file: DIR + 'merge_sort.cpp', fns: ['void mergeSort(int arr[], int left', 'void merge('], inputs: input, build: mergeSort },
  { id: 'quick-sort', title: 'Quick sort', group: g, blurb: 'Partition around a pivot', file: DIR + 'quick_sort.cpp', fns: ['void quickSort(int arr[], int low', 'int partition('], inputs: input, build: quick },
] satisfies Viz[];
