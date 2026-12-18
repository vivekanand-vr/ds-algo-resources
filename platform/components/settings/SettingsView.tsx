"use client";

import { useRef, useState, type ReactNode } from "react";
import { Download, HardDrive, Moon, ShieldCheck, Sun, Trash2, Upload } from "lucide-react";
import { actions, emit, exportData, importData, storageUsageBytes, useAppState, useHydrated } from "@/lib/store";

function Row({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-4 px-5 py-4">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted">{description}</p>
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 rounded-full transition ${checked ? "bg-accent" : "bg-line-strong"}`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
    </button>
  );
}

export function SettingsView() {
  const state = useAppState();
  const hydrated = useHydrated();
  const fileInput = useRef<HTMLInputElement>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const s = state.settings;

  if (!hydrated) return <div className="shimmer card mt-8 h-96" />;

  function download() {
    const blob = new Blob([exportData()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `on-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function upload(file: File) {
    try {
      importData(await file.text());
      emit({ type: "toast", message: "Backup restored", icon: "circle-check" });
    } catch (error) {
      emit({ type: "toast", message: error instanceof Error ? error.message : "Import failed", icon: "warning" });
    }
  }

  const kb = (storageUsageBytes() / 1024).toFixed(1);

  return (
    <div className="mt-8 space-y-6">
      <section className="card divide-y divide-line overflow-hidden">
        <Row title="Theme" description="Dark is easier on the eyes for long sessions.">
          <div className="flex rounded-xl border border-line p-1">
            {(["dark", "light"] as const).map((t) => (
              <button
                key={t}
                onClick={() => actions.updateSettings({ theme: t })}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold capitalize ${s.theme === t ? "bg-accent text-white" : "text-muted"}`}
              >
                {t === "dark" ? <Moon size={14} /> : <Sun size={14} />} {t === "dark" ? "Midnight" : "Daylight"}
              </button>
            ))}
          </div>
        </Row>
        <Row title="Editor font size" description="Also adjustable from the editor toolbar.">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={11}
              max={22}
              value={s.editorFontSize}
              onChange={(e) => actions.updateSettings({ editorFontSize: Number(e.target.value) })}
              className="accent-[var(--accent)]"
            />
            <span className="w-10 font-mono text-sm">{s.editorFontSize}px</span>
          </div>
        </Row>
        <Row title="Confetti" description="Celebrate solved problems and achievements.">
          <Toggle checked={s.confetti} onChange={(v) => actions.updateSettings({ confetti: v })} label="Confetti" />
        </Row>
        <Row title="Reduce motion" description="Turn off animations, smooth scrolling and the moving grid.">
          <Toggle checked={s.reduceMotion} onChange={(v) => actions.updateSettings({ reduceMotion: v })} label="Reduce motion" />
        </Row>
        <Row title="CRT scanlines" description="The faint horizontal lines of an old monitor over the whole screen.">
          <Toggle checked={s.scanlines} onChange={(v) => actions.updateSettings({ scanlines: v })} label="CRT scanlines" />
        </Row>
      </section>

      <section className="card divide-y divide-line overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4">
          <HardDrive size={18} className="text-accent" />
          <h2 className="font-display text-sm uppercase tracking-wider">Memory card</h2>
          <span className="ml-auto text-xs text-subtle">{kb} KB in this browser</span>
        </div>
        <Row title="Export backup" description="Progress, streaks, achievements, saved code and notes as one JSON file.">
          <button onClick={download} className="inline-flex items-center gap-2 rounded-xl bg-gradient-brand px-4 py-2 text-sm font-semibold text-white">
            <Download size={15} /> Export
          </button>
        </Row>
        <Row title="Import backup" description="Restore a backup file. Matching entries are overwritten.">
          <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          <button onClick={() => fileInput.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm font-semibold">
            <Upload size={15} /> Import
          </button>
        </Row>
        <Row title="Keep my data" description="Ask the browser not to clear this site's storage when space runs low.">
          <button
            onClick={async () => setPersisted((await navigator.storage?.persist?.()) ?? false)}
            className="inline-flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm font-semibold"
          >
            <ShieldCheck size={15} className={persisted ? "text-[var(--tone-done)]" : ""} />
            {persisted === null ? "Request" : persisted ? "Protected" : "Not granted"}
          </button>
        </Row>
      </section>

      <section className="card overflow-hidden border-[var(--tone-bad)]/40">
        <Row title="Reset everything" description='Deletes all progress, code and notes on this device. Type "reset" to confirm.'>
          <div className="flex gap-2">
            <input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="reset"
              className="w-24 rounded-xl border border-line bg-bg px-3 py-2 text-sm outline-none focus:border-[var(--tone-bad)]"
            />
            <button
              disabled={confirmText !== "reset"}
              onClick={() => {
                actions.resetAll();
                setConfirmText("");
                emit({ type: "toast", message: "All data cleared", icon: "eraser" });
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--tone-bad)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
            >
              <Trash2 size={15} /> Reset
            </button>
          </div>
        </Row>
      </section>

      <section className="card p-5 text-sm text-muted">
        <h2 className="mb-3 font-display text-sm uppercase tracking-wider text-fg">Controls</h2>
        <div className="grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
          {[
            ["Ctrl K or /", "Search everything"],
            ["Ctrl S", "Save code (it also autosaves)"],
            ["Alt ← / Alt →", "Previous / next problem"],
            ["Space", "Play / pause a visualizer"],
            ["← / →", "Step a visualizer or dry run"],
            ["1–4", "Answer in the arcade"],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3">
              <kbd className="rounded border border-line bg-card-hover px-1.5 py-0.5 font-mono text-[11px]">{k}</kbd>
              <span>{v}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
