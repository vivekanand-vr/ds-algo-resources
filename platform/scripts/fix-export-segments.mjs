// Post-build fix for `next build` with `output: "export"` on Windows.
//
// Next writes each page's prefetch segments as `__next.<segment path>.txt`,
// building the name from path.relative(), which uses backslashes on Windows.
// The backslashes then become real folders (`__next.learn\__PAGE__.txt` ->
// `__next.learn/__PAGE__.txt`), while the client router fetches the flat name,
// so every link prefetch 404s. This script flattens those folders back into
// the flat names. On macOS/Linux the export is already flat and this is a no-op.

import { readdirSync, renameSync, rmSync, statSync } from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.argv[2] ?? "out");
let moved = 0;

function filesUnder(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? filesUnder(full) : [full];
  });
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      for (const file of filesUnder(full)) {
        const rel = path.relative(full, file).split(path.sep).join(".");
        renameSync(file, path.join(dir, `${name}.${rel}`));
        moved++;
      }
      rmSync(full, { recursive: true, force: true });
    } else {
      walk(full);
    }
  }
}

walk(outDir);
if (moved) console.log(`fix-export-segments: flattened ${moved} prefetch segment files`);
