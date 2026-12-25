// Compiles and runs every C++ file and stores what main() prints in src/data/outputs.json.
// The JSON is committed, so building the site never needs a compiler. Unchanged files are skipped.
// Usage: npm run outputs            (set GXX to choose a compiler)
import { execFile, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildCatalog, REPO } from './catalog.ts';

type Result = { hash: string; output?: string; error?: string };
const OUT = path.resolve(import.meta.dirname, '../src/data/outputs.json');
const old: Record<string, Result> = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};

const msys = 'C:/msys64/ucrt64/bin';
const gxx = process.env.GXX ?? (process.platform === 'win32' && fs.existsSync(`${msys}/g++.exe`) ? `${msys}/g++.exe` : 'g++');
// g++ on Windows exits silently when its own DLLs are not on PATH
const env = { ...process.env, PATH: path.dirname(gxx) + path.delimiter + process.env.PATH };
// programs that read from the keyboard need something to read
const STDIN: Record<string, string> = { 'square_patterns.cpp': '4 7\n' };
const FLAGS = ['-std=c++17', '-O0'];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dsa-out-'));
const run = (cmd: string, args: string[], timeout: number, stdin = '') =>
  new Promise<{ code: number; out: string; err: string }>((done) => {
    const p = execFile(cmd, args, { env, cwd: tmp, timeout, maxBuffer: 1 << 20, encoding: 'utf8' }, (e, out, err) =>
      done({ code: e ? (typeof e.code === 'number' ? e.code : 1) : 0, out, err: err || (e?.killed ? 'timed out' : (e?.message ?? '')) }),
    );
    p.stdin?.end(stdin);
  });

try {
  const todo = buildCatalog().problems.map((p) => {
    const src = fs.readFileSync(path.join(REPO, p.file), 'utf8').replace(/\r\n?/g, '\n');
    return { file: p.file, src, hash: createHash('sha1').update(src).digest('hex').slice(0, 12) };
  });
  const next: Record<string, Result> = {};
  const queue = todo.filter((t) => {
    if (old[t.file]?.hash === t.hash && !old[t.file].error) next[t.file] = old[t.file];
    return !next[t.file];
  });
  if (queue.length) {
    // precompiled <bits/stdc++.h>: most of the compile time of each file
    fs.mkdirSync(path.join(tmp, 'inc/bits'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'all.hpp'), '#include <bits/stdc++.h>\n');
    execFileSync(gxx, [...FLAGS, '-x', 'c++-header', 'all.hpp', '-o', 'inc/bits/stdc++.h.gch'], { cwd: tmp, env });
  }
  let id = 0;
  const worker = async () => {
    for (let t = queue.pop(); t; t = queue.pop()) {
      const name = `p${id++}`;
      fs.writeFileSync(path.join(tmp, `${name}.cpp`), t.src);
      const exe = path.join(tmp, `${name}.exe`);
      const c = await run(gxx, [...FLAGS, '-I', 'inc', `${name}.cpp`, '-o', exe], 60_000);
      if (c.code) next[t.file] = { hash: t.hash, error: 'compile: ' + c.err.split('\n').slice(0, 6).join('\n') };
      else {
        const r = await run(exe, [], 5_000, STDIN[path.basename(t.file)]);
        next[t.file] = r.code ? { hash: t.hash, error: 'run: ' + (r.err || `exit ${r.code}`) } : { hash: t.hash, output: r.out.replace(/\r/g, '').trimEnd() };
      }
      fs.rmSync(exe, { force: true });
    }
  };
  // half the cores: leaves the machine usable
  await Promise.all(Array.from({ length: Math.max(1, Math.floor(os.availableParallelism() / 2)) }, worker));

  const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => (a < b ? -1 : 1)));
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(sorted, null, 1) + '\n');
  const bad = Object.entries(sorted).filter(([, r]) => r.error);
  console.log(`${todo.length} files, ${bad.length} failed.`);
  for (const [f, r] of bad) console.log(`  ${f}\n    ${r.error!.split('\n').slice(0, 3).join('\n    ')}`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
