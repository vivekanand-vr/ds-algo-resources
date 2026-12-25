import arrays from './arrays.ts';
import type { Viz } from './core.ts';
import dp from './dp.ts';
import graphs from './graphs.ts';
import linear from './linear.ts';
import sorting from './sorting.ts';
import trees from './trees.ts';

export const VIZ: Viz[] = [...sorting, ...arrays, ...linear, ...trees, ...graphs, ...dp];
export const vizById = (id: string) => VIZ.find((v) => v.id === id)!;
export const vizForFile = (file: string) => VIZ.find((v) => v.file === file);
