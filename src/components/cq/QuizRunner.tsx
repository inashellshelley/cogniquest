import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, X, Check, Strikethrough, Hourglass } from "lucide-react";
import { shuffle, type Question } from "@/lib/cq/data";
import type { Answer } from "@/lib/cq/store";
import { useCQ } from "@/lib/cq/store";
import { cn } from "@/lib/utils";

function beep(ok: boolean) {
  try {
    const ctx = new AudioContext(); const o = ctx.createOscillator(); const g = ctx.createGain();
    o.frequency.value = ok ? 880 : 220; g.gain.value = 0.05; o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.12);
  } catch { /* no audio */ }
}

export function TimerRing({ left, total }: { left: number; total: number }) {
  const r = 26, c = 2 * Math.PI * r;
  return (
    <div className="relative size-16">
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90">
        <circle cx="32" cy="32" r={r} className="fill-none stroke-muted" strokeWidth="5" />
        <circle cx="32" cy="32" r={r} className={cn("fill-none transition-all duration-1000 ease-linear", left <= 5 ? "stroke-destructive" : "stroke-primary")}
          strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - left / total)} />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-lg font-bold tabular-nums">{left}</span>
    </div>
  );
}

export function QuizRunner({ questions, tag, timed, judgment, onFinish }: {
  questions: Question[]; tag: string; timed: number | null; judgment?: boolean; onFinish: (a: Answer[]) => void;
}) {
  const { sound } = useCQ();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [elim, setElim] = useState<number[]>([]);
  const limit = (x: Question) => (timed ? (x.type || x.context ? 60 : timed) : 0);
  const [left, setLeft] = useState(() => limit(questions[0]!));
  const [sel, setSel] = useState<number[]>([]);
  const [placed, setPlaced] = useState<(string | null)[]>([]);
  const [held, setHeld] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const start = useRef(Date.now());
  const q = questions[i]!;
  const chips = useMemo(() => shuffle((q.pairs ?? []).map((p) => p[1])), [q]);

  const choose = useCallback((idx: number) => {
    if (picked !== null) return;
    const correct = q.type === "multi" ? sel.length === q.answers!.length && sel.every((k) => q.answers!.includes(k))
      : q.type === "match" ? q.pairs!.every((p, k) => placed[k] === p[1]) : idx === q.answer;
    setPicked(idx);
    if (sound) beep(correct);
    setAnswers((a) => [...a, { correct, choice: idx, latencyMs: Date.now() - start.current, risk: q.risk?.[idx] }]);
  }, [picked, q, sound, sel, placed]);

  const next = useCallback(() => {
    if (picked === null) return;
    if (i + 1 >= questions.length) { onFinish(answers); return; }
    setI(i + 1); setPicked(null); setElim([]); setDrawer(false); setLeft(limit(questions[i + 1]!)); setSel([]); setPlaced([]); setHeld(null); start.current = Date.now();
  }, [picked, i, questions.length, answers, onFinish, timed]);

  useEffect(() => {
    if (!timed || picked !== null) return;
    if (left <= 0) { choose(-1); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left, timed, picked, choose]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const map: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
      const k = e.key.toLowerCase();
      if (k in map && picked === null && !q.type) choose(map[k]!);
      if (e.key === "Enter") next();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [choose, next, picked, q]);

  const timedOut = picked === -1;
  return (
    <div className="space-y-5">
      <div className="flex gap-1.5">
        {questions.map((_, k) => (
          <div key={k} className={cn("h-1.5 flex-1 rounded-full transition-colors",
            k < answers.length ? (judgment ? "bg-primary" : answers[k]?.correct ? "bg-success" : "bg-destructive") : k === i ? "bg-primary/50" : "bg-muted")} />
        ))}
      </div>
      <div key={q.id} className={cn("glass p-6 animate-in fade-in slide-in-from-bottom-2 duration-300 md:p-8", picked !== null && !judgment && (picked === q.answer ? "pulse-ok" : "shake"))}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">{tag}</span>
            <p className="mt-2 text-xs text-muted-foreground">Question {i + 1} of {questions.length}</p>
          </div>
          {timed ? <TimerRing left={left} total={limit(q)} /> : <span className="flex items-center gap-1 text-xs text-muted-foreground"><Hourglass className="size-3.5" />Untimed · latency recorded</span>}
        </div>
        {q.context && <p className="mb-4 rounded-xl bg-muted/60 p-4 text-sm">{q.context}</p>}
        <h2 className="mb-6 text-xl font-semibold leading-snug md:text-2xl">{q.prompt}</h2>
        {q.type === "multi" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {q.options.map((o, k) => (
              <button key={k} disabled={picked !== null} aria-pressed={sel.includes(k)} onClick={() => setSel(sel.includes(k) ? sel.filter((x) => x !== k) : [...sel, k])}
                className={cn("rounded-xl border border-glass-border p-4 text-left", sel.includes(k) && "border-primary bg-accent", picked !== null && q.answers!.includes(k) && "border-success bg-success/10")}>
                {sel.includes(k) ? "☑" : "☐"} {o}
              </button>
            ))}
          </div>
        ) : q.type === "match" ? (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">Drag an answer onto its box, or tap the answer and then the box.</p>
            <div className="flex flex-wrap gap-2">
              {chips.filter((c) => !placed.includes(c)).map((c) => (
                <button key={c} draggable={picked === null} onDragStart={(e) => e.dataTransfer.setData("text", c)} onClick={() => setHeld(c)}
                  className={cn("cursor-grab rounded-lg border border-primary/50 px-3 py-2 text-sm", held === c && "bg-primary text-primary-foreground")}>{c}</button>
              ))}
            </div>
            {q.pairs!.map(([term, right], k) => {
              const drop = (v: string | null) => { if (picked !== null) return; const n = q.pairs!.map((_, j) => (placed[j] === v ? null : placed[j] ?? null)); n[k] = v; setPlaced(n); setHeld(null); };
              return (
                <div key={term} className="grid grid-cols-2 items-center gap-3">
                  <span className="font-medium">{term}</span>
                  <button data-slot={k} onClick={() => drop(held)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); drop(e.dataTransfer.getData("text")); }}
                    className={cn("min-h-12 rounded-xl border border-dashed border-glass-border p-2 text-sm", picked !== null && (placed[k] === right ? "border-success bg-success/10" : "border-destructive bg-destructive/10"))}>
                    {placed[k] ?? "Drop here"}{picked !== null && placed[k] !== right && ` → ${right}`}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {q.options.map((o, k) => {
            const isAns = k === q.answer, isPick = k === picked, struck = elim.includes(k);
            const state = picked === null ? "" : judgment
              ? isPick ? "border-primary glow" : isAns ? "border-success/60" : "opacity-50"
              : isAns ? "border-success bg-success/10" : isPick ? "border-destructive bg-destructive/10" : "opacity-50";
            return (
              <div key={k} className={cn("group relative flex items-center gap-3 rounded-xl border border-glass-border bg-glass p-4 transition hover:-translate-y-0.5 hover:border-primary/60 hover:glow", state, struck && picked === null && "opacity-40")}>
                <button disabled={picked !== null} onClick={() => choose(k)} className="flex flex-1 items-center gap-3 text-left">
                  <kbd className="grid size-7 shrink-0 place-items-center rounded-md border border-glass-border text-xs font-bold text-muted-foreground">{String.fromCharCode(65 + k)}</kbd>
                  <span className={cn(struck && "line-through")}>{o}</span>
                </button>
                {picked === null ? (
                  <button aria-label="Eliminate option" title="Eliminate" onClick={() => setElim((e) => e.includes(k) ? e.filter((x) => x !== k) : [...e, k])}
                    className="rounded p-1 text-muted-foreground opacity-0 transition hover:text-foreground group-hover:opacity-100"><Strikethrough className="size-4" /></button>
                ) : !judgment && isAns ? <Check className="size-4 text-success" /> : !judgment && isPick ? <X className="size-4 text-destructive" /> : null}
              </div>
            );
          })}
        </div>
        )}
        {q.type && picked === null && (
          <button disabled={q.type === "multi" ? !sel.length : placed.filter(Boolean).length < q.pairs!.length} onClick={() => choose(-2)}
            className="mt-4 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-40">Submit answer</button>
        )}
        {picked !== null && (
          <div className="mt-6 space-y-3 animate-in fade-in">
            {timedOut && <p className="text-sm text-destructive">Time's up!</p>}
            <button onClick={() => setDrawer(!drawer)} className="flex w-full items-center justify-between rounded-lg bg-muted/60 px-4 py-2.5 text-sm font-medium">
              {judgment ? "Strategic Insight" : "Logic & Formula Shortcut"}
              <ChevronDown className={cn("size-4 transition", drawer && "rotate-180")} />
            </button>
            {drawer && <p className="px-4 text-sm text-muted-foreground animate-in fade-in slide-in-from-top-1">{q.shortcut}</p>}
            <button onClick={next} className="w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition hover:glow">
              {i + 1 >= questions.length ? "Finish" : "Next"} <span className="opacity-60">[Enter]</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
