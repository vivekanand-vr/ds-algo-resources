import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { type Args, type Example, examplesOf, type Frame, type Input, lineOf, parseInput, type Tone } from '../viz/core.ts';
import { vizById } from '../viz/index.ts';
import { tonesIn, Views } from './views.tsx';

type Props = { id: string; code: { text: string; html: string }[]; hero?: boolean };

const SPEEDS = [0.5, 1, 2, 4];
const MEANING: Record<Tone, string> = { active: 'looking at', compare: 'compared with', change: 'just changed', mark: 'remembered', done: 'settled', dim: 'out of play' };
const useIsoLayout = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const readAll = (inputs: Input[], raw: Record<string, string>) => {
  const args: Args = {};
  for (const i of inputs) {
    const { value, error } = parseInput(i, raw[i.key]);
    if (error) return { error };
    args[i.key] = value;
  }
  return { args };
};

/** The whole run in writing: one row per step, one column per variable. */
function Trace({ frames, at, go }: { frames: Frame[]; at: number; go: (i: number) => void }) {
  const [open, setOpen] = useState(false);
  const names = useMemo(() => [...new Set(frames.flatMap((f) => Object.keys(f.vars ?? {})))], [frames]);
  return (
    <details className="trace" onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>Dry run table, {frames.length} steps</summary>
      {open && (
        <div className="trace-in" tabIndex={0}>
          <table>
            <thead><tr><th>Step</th>{names.map((n) => <th key={n}>{n}</th>)}<th>What happens</th></tr></thead>
            <tbody>
              {frames.map((f, i) => (
                <tr key={i} className={i === at ? 'on' : undefined}>
                  <td><button type="button" onClick={() => go(i)} aria-label={`Show step ${i + 1}`} aria-current={i === at ? 'step' : undefined}>{i + 1}</button></td>
                  {names.map((n) => <td key={n} className="val">{f.vars?.[n] === undefined ? '' : String(f.vars[n])}</td>)}
                  <td>{f.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </details>
  );
}

export default function Player({ id, code, hero }: Props) {
  const viz = vizById(id);
  const initial = useMemo(() => Object.fromEntries(viz.inputs.map((i) => [i.key, i.value])), [viz]);
  const [raw, setRaw] = useState(initial);
  const [error, setError] = useState('');
  const [frames, setFrames] = useState<Frame[]>(() => viz.build(readAll(viz.inputs, initial).args!));
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const last = frames.length - 1;
  const frame = frames[at];
  const lines = useMemo(() => code.map((c) => c.text), [code]);
  const line = code.length ? lineOf(lines, frame.at) : -1;
  const tones = useMemo(() => tonesIn(frames), [frames]);

  // the opening page starts on its own, unless the reader asked for less motion
  useEffect(() => {
    if (hero && !matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true);
  }, [hero]);

  useEffect(() => {
    if (!playing) return;
    const end = at >= last;
    if (end && !hero) return setPlaying(false);
    const t = setTimeout(() => setAt(end ? 0 : at + 1), end ? 3000 : (hero ? 700 : 1100) / speed);
    return () => clearTimeout(t);
  }, [playing, at, last, speed, hero]);

  // the stage only grows, so the page below does not jump between steps
  useIsoLayout(() => {
    const el = stage.current;
    if (el) el.style.minHeight = '';
  }, [frames]);
  useIsoLayout(() => {
    const el = stage.current;
    if (el && el.offsetHeight > parseFloat(el.style.minHeight || '0')) el.style.minHeight = `${el.offsetHeight}px`;
  }, [at, frames]);

  // keep the running line visible inside the code panel without moving the page
  useEffect(() => {
    const box = panel.current;
    const el = box?.querySelector<HTMLElement>('.on');
    if (!box || !el) return;
    const top = el.offsetTop;
    if (top < box.scrollTop + 24 || top > box.scrollTop + box.clientHeight - 48) box.scrollTop = top - box.clientHeight / 2;
  }, [line]);

  const go = (i: number) => {
    setPlaying(false);
    setAt(Math.max(0, Math.min(last, i)));
  };
  const run = (values: Record<string, string>) => {
    const { args, error: bad } = readAll(viz.inputs, values);
    const problem = bad ?? viz.check?.(args!) ?? '';
    setError(problem);
    if (problem) return;
    setFrames(viz.build(args!));
    setAt(0);
    setPlaying(false);
  };
  const examples = useMemo(() => examplesOf(viz), [viz]);
  const load = (e: Example) => {
    const next = { ...initial, ...e.set };
    setRaw(next);
    run(next);
  };
  const isOn = (e: Example) => viz.inputs.every((i) => raw[i.key] === (e.set[i.key] ?? i.value));
  const changed = viz.inputs.some((i) => raw[i.key] !== i.value);

  return (
    <div className={hero ? 'player hero' : 'player'}>
      {!hero && viz.inputs.length > 0 && (
        <form className="inputs" onSubmit={(e) => (e.preventDefault(), run(raw))}>
          {viz.inputs.map((i) => (
            <label key={i.key} className={i.kind === 'int' ? 'short' : ''}>
              <span>{i.label}</span>
              <input id={`${id}-${i.key}`} value={raw[i.key]} spellCheck={false} autoComplete="off" aria-invalid={!!error} onChange={(e) => setRaw({ ...raw, [i.key]: e.target.value })} />
            </label>
          ))}
          <button type="submit" className="solid">Run</button>
          {changed && <button type="button" onClick={() => (setRaw(initial), run(initial))}>Reset</button>}
          {error && <p className="error" role="alert">{error}</p>}
        </form>
      )}
      {!hero && examples.length > 0 && (
        <div className="examples" role="group" aria-label="Dry run examples">
          <span>Dry runs</span>
          {examples.map((e) => <button type="button" key={e.label} aria-pressed={isOn(e)} onClick={() => load(e)}>{e.label}</button>)}
        </div>
      )}
      <div className="controls">
        <button type="button" className="play solid" onClick={() => (at >= last ? (setAt(0), setPlaying(true)) : setPlaying(!playing))}>{playing ? 'Pause' : at >= last ? 'Replay' : 'Play'}</button>
        <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous step">←</button>
        <button type="button" onClick={() => go(at + 1)} disabled={at === last} aria-label="Next step">→</button>
        <input type="range" min={0} max={last} value={at} onChange={(e) => go(Number(e.target.value))} aria-label="Step" style={{ '--p': `${(at / last) * 100}%` } as React.CSSProperties} />
        <span className="pos">{at + 1} / {frames.length}</span>
        {!hero && (
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Speed" id={`${id}-speed`}>
            {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
          </select>
        )}
      </div>
      <p className="note" aria-live={playing ? 'off' : 'polite'}>{frame.note}</p>
      <div className="split">
        <div className="stage" ref={stage}>
          <Views views={frame.views} />
          {!hero && frame.vars && Object.keys(frame.vars).length > 0 && (
            <dl className="vars">{Object.entries(frame.vars).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{String(v)}</dd></div>)}</dl>
          )}
        </div>
        {code.length > 0 && (
          <div className="source" ref={panel} tabIndex={0} aria-label="C++ source, current line highlighted">
            <pre>{code.map((c, i) => <div key={i} className={i === line ? 'ln on' : 'ln'} dangerouslySetInnerHTML={{ __html: c.html || ' ' }} />)}</pre>
          </div>
        )}
      </div>
      {!hero && <div className="legend">{tones.map((t) => <span key={t}><i className={t} />{MEANING[t]}</span>)}</div>}
      {!hero && <Trace frames={frames} at={at} go={go} />}
    </div>
  );
}
