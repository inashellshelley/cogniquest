import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Calculator, Puzzle, BookOpen, Compass, Clock, ArrowRight, ArrowLeft } from "lucide-react";
import { MODULES, sprintQuestions, type Question, type ModuleId } from "@/lib/cq/data";
import { useCQ } from "@/lib/cq/store";
import { QuizRunner } from "@/components/cq/QuizRunner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sprint Arena — CogniQuest Cognitive Diagnostic" },
      { name: "description", content: "Daily cognitive calibrator: quant, logic, verbal and strategic instinct sprints that map your exam readiness." },
      { property: "og:title", content: "CogniQuest Sprint Arena" },
      { property: "og:description", content: "Gamified cognitive sprints mapped to CAT, Bank PO, UPSC CSAT and GATE readiness." },
    ],
  }),
  component: Arena,
});

const ICON: Record<ModuleId, typeof Calculator> = { quant: Calculator, logic: Puzzle, verbal: BookOpen, strategy: Compass };

function Arena() {
  const { results, saveModule, xp, days } = useCQ();
  const [qs, setQs] = useState<Question[]>([]);
  const [active, setActive] = useState<ModuleId | null>(null);
  const nav = useNavigate();
  const done = MODULES.filter((m) => results[m.id]).length;
  const allDone = done === MODULES.length;

  useEffect(() => {
    if (active || !allDone) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Enter") nav({ to: "/diagnostic" }); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [active, allDone, nav]);

  if (active) {
    const m = MODULES.find((x) => x.id === active)!;
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <button onClick={() => setActive(null)} className="mb-6 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Back to launchpad</button>
        <QuizRunner questions={qs} tag={m.tag} timed={m.timed} judgment={m.id === "strategy"}
          onFinish={(a) => { saveModule(m.id, a); setActive(null); }} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <section className="glass relative overflow-hidden p-8 md:p-12">
        <div className="aura pointer-events-none absolute inset-0" />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Sprint Arena</p>
          <h1 className="mt-3 max-w-2xl text-4xl font-extrabold tracking-tight md:text-5xl">Daily Cognitive & Instinct Calibrator</h1>
          <p className="mt-4 max-w-xl text-muted-foreground">Four 2‑minute sprints, any order. Finish them all to unlock your exam diagnostic and career map.</p>
        </div>
      </section>

      <div className="glass mt-6 flex flex-wrap items-center gap-4 p-4 text-sm">
        <b>Level {Math.floor(xp / 100) + 1}</b>
        <div className="h-2 min-w-40 flex-1 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${xp % 100}%` }} /></div>
        <span>{xp} XP</span><span>🔥 {days} day streak</span>
        {xp >= 50 && <span>🥉 Starter</span>}{xp >= 200 && <span>🥈 Challenger</span>}{xp >= 500 && <span>🥇 Master</span>}
      </div>

      <div className="mt-10 flex items-end justify-between">
        <h2 className="text-xl font-bold">Choose your order</h2>
        <span className="text-sm text-muted-foreground">{done}/4 completed</span>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map((m) => {
          const r = results[m.id]; const Icon = ICON[m.id];
          const score = r ? r.filter((x) => x.correct).length : 0;
          return (
            <button key={m.id} onClick={() => { setQs(sprintQuestions(m.id)); setActive(m.id); }}
              className={cn("glass group flex flex-col p-5 text-left transition hover:-translate-y-1 hover:glow", r && "border-primary/40")}>
              <div className="flex items-center justify-between">
                <span className="grid size-10 place-items-center rounded-lg bg-accent text-primary"><Icon className="size-5" /></span>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", r ? "bg-success/15 text-success" : "bg-muted text-muted-foreground")}>
                  {r ? (m.id === "strategy" ? "Completed" : `Completed: ${score}/5`) : "Ready"}
                </span>
              </div>
              <h3 className="mt-4 font-bold">{m.name}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{m.blurb}</p>
              <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground">
                <span>5 Qs</span><span className="flex items-center gap-1"><Clock className="size-3" />2 mins</span>
                <ArrowRight className="ml-auto size-4 text-primary transition group-hover:translate-x-1" />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-10 flex justify-center">
        <button disabled={!allDone} onClick={() => nav({ to: "/diagnostic" })}
          className={cn("rounded-2xl px-8 py-4 font-bold transition", allDone ? "bg-primary text-primary-foreground glow hover:scale-[1.02]" : "cursor-not-allowed bg-muted text-muted-foreground")}>
          Generate Full Exam Diagnostic & Career Map <span className="opacity-60">[Enter]</span>
        </button>
      </div>
      {!allDone && <p className="mt-3 text-center text-sm text-muted-foreground">Complete all 4 modules to unlock.</p>}
    </div>
  );
}
