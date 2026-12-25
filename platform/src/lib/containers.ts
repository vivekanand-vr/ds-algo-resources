// What the C++ containers section shows around each note: a picture, a one-line summary and key costs.
import type { View } from '../viz/core.ts';
import { cells } from '../viz/core.ts';
import { notesOf } from './content.ts';

export type Container = { slug: string; name: string; blurb: string; view: View; costs: [string, string][] };

export const CONTAINER_GROUPS: { title: string; blurb: string; items: Container[] }[] = [
  {
    title: 'Sequences',
    blurb: 'Values in the order you put them, reached by index.',
    items: [
      { slug: 'vector', name: 'vector', blurb: 'One block of memory that grows. The default choice.', view: { k: 'array', index: false, cells: [...cells([10, 20, 30, 40]), { id: 'a', v: '', hole: true }, { id: 'b', v: '', hole: true }] }, costs: [['v[i]', 'O(1)'], ['push_back', 'O(1) amortised'], ['insert in the middle', 'O(n)']] },
      { slug: 'string', name: 'string', blurb: 'A vector of characters with text operations.', view: { k: 'array', cells: cells([...'hello']) }, costs: [['s[i]', 'O(1)'], ['push_back', 'O(1) amortised'], ['substr', 'O(length)']] },
      { slug: 'deque', name: 'deque', blurb: 'Fast at both ends, and still indexed.', view: { k: 'queue', label: '', items: [4, 8, 15, 16], ends: ['front', 'back'] }, costs: [['d[i]', 'O(1)'], ['push and pop, both ends', 'O(1)'], ['insert in the middle', 'O(n)']] },
    ],
  },
  {
    title: 'Adapters',
    blurb: 'Limited on purpose: only one element is within reach at a time.',
    items: [
      { slug: 'stack', name: 'stack', blurb: 'Last in, first out.', view: { k: 'stack', label: '', items: [3, 7, 9] }, costs: [['push', 'O(1)'], ['pop', 'O(1)'], ['top', 'O(1)']] },
      { slug: 'queue', name: 'queue', blurb: 'First in, first out.', view: { k: 'queue', label: '', items: [5, 2, 8, 1], ends: ['out', 'in'] }, costs: [['push', 'O(1)'], ['pop', 'O(1)'], ['front', 'O(1)']] },
      { slug: 'priority-queue', name: 'priority_queue', blurb: 'The largest value is always on top.', view: { k: 'tree', nodes: [9, 7, 8, 3, 5, 6].map((v, i) => ({ id: i, v, slot: i, parent: i ? (i - 1) >> 1 : null })), tones: { 0: 'active' } }, costs: [['push', 'O(log n)'], ['pop', 'O(log n)'], ['top', 'O(1)']] },
    ],
  },
  {
    title: 'Lookup and pairs',
    blurb: 'Find by value instead of by position. The unordered versions trade sorted order for speed, and a map stores its entries as pairs.',
    items: [
      { slug: 'map', name: 'map, unordered_map', blurb: 'Each key leads to a value.', view: { k: 'map', label: '', entries: [['ann', 3], ['bob', 1], ['cat', 7]], hot: 'bob' }, costs: [['map: find, insert', 'O(log n)'], ['unordered: find, insert', 'O(1) average'], ['map: iteration', 'sorted by key']] },
      { slug: 'set', name: 'set, multiset, unordered_set', blurb: 'Is this value here? A set also keeps them sorted.', view: { k: 'tree', nodes: [{ id: 0, v: 40, parent: null }, { id: 1, v: 20, parent: 0, side: 'l' }, { id: 2, v: 60, parent: 0, side: 'r' }, { id: 3, v: 10, parent: 1, side: 'l' }, { id: 4, v: 30, parent: 1, side: 'r' }], tones: { 0: 'mark', 1: 'mark', 4: 'active' } }, costs: [['set: find, insert', 'O(log n)'], ['unordered: find, insert', 'O(1) average'], ['set: lower_bound', 'O(log n)']] },
      { slug: 'pair', name: 'pair', blurb: 'Two values travelling together, compared first then second.', view: { k: 'array', cells: cells([3, 'x']), index: ['first', 'second'] }, costs: [['first, second', 'O(1)'], ['comparison', 'first, then second']] },
    ],
  },
];

export const containerOf = (slug: string) => CONTAINER_GROUPS.flatMap((g) => g.items).find((c) => c.slug === slug);

// a new note must not disappear just because nobody described it here yet
export const undescribed = notesOf('cpp-reference').filter((n) => !containerOf(n.route.split('/').pop()!));
