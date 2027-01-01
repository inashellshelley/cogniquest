import { AICoach } from "@/components/cq/AICoach";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";
import { ArrowLeft, CheckCircle2, CircleDashed, Zap, X } from "lucide-react";
import { EXAMS, drillQuestions, type Question, type Topic } from "@/lib/cq/data";
import { cognitiveTitle, examReadiness, profile, useCQ } from "@/lib/cq/store";
import { QuizRunner } from "@/components/cq/QuizRunner";

export const Route = createFileRoute("/diagnostic")({
  head: () => ({
    meta: [
      { title: "Exam Diagnostic — CogniQuest" },
      { name: "description", content: "Your 5-axis cognitive radar, work-style insights and readiness for CAT, Bank PO, UPSC CSAT and GATE." },
      { property: "og:title", content: "CogniQuest Exam Readiness Diagnostic" },
      { property: "og:description", content: "See what's covered and what's left to prepare for your target exam." },
    ],
  }),
  component: Diagnostic,
});

function Diagnostic() {
  const { results, mastery, setMastery } = useCQ();
  const [examId, setExamId] = useState<string | null>(null);
  const [drill, setDrill] = useState<{ topic: Topic; qs: Question[] } | null>(null);
  const [recap, setRecap] = useState<{ topic: string; before: number; after: number; rb: number; ra: number } | null>(null);
  const done = Object.keys(results).length;

  if (done === 0) return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold">No diagnostic yet</h1>
      <p className="mt-3 text-muted-foreground">Complete sprints in the arena to generate your cognitive profile.</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground hover:glow">Go to Sprint Arena</Link>
    </div>
  );

  const p = profile(results);
  const title = cognitiveTitle(p);
  const radar = [
    { axis: "Quantitative Agility", v: p.quant }, { axis: "Verbal Precision", v: p.verbal }, { axis: "Logical Deduction", v: p.logic },
    { axis: "Decision Latency", v: p.latency }, { axis: "Risk Tolerance", v: p.risk },
  ];

  if (examId) {
    const r = examReadiness(examId, results, mastery);
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <button onClick={() => { setExamId(null); setRecap(null); }} className="mb-6 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Back to diagnostic</button>
        <h1 className="text-3xl font-extrabold">{r.exam.name} Syllabus</h1>
        <p className="mt-1 text-muted-foreground">{r.exam.focus} · <span className="font-semibold text-primary">{r.readiness}% Ready</span></p>
        {recap && (
          <div className="glass glow mt-6 p-5 animate-in fade-in">
            <p className="font-semibold">Drill recap · {recap.topic}</p>
            <p className="mt-1 text-sm text-muted-foreground">Topic mastery {recap.before}% → <span className="text-foreground">{recap.after}%</span> · Exam readiness {recap.rb}% → <span className="text-primary">{recap.ra}%</span></p>
          </div>
        )}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {r.topics.map((t) => (
            <div key={t.id} className="glass p-5">
              <div className="flex justify-between"><h3 className="font-bold">{t.name}</h3><span className="text-sm tabular-nums">{t.mastery}%</span></div>
              <Bar v={t.mastery} />
              <button onClick={() => { setRecap(null); setDrill({ topic: t, qs: drillQuestions(t.module) }); }}
                className="mt-4 flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-primary transition hover:glow"><Zap className="size-4" />Launch Speed Drill</button>
            </div>
          ))}
        </div>
        {drill && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-background/80 p-4 backdrop-blur-md">
            <div className="mx-auto max-w-3xl py-10">
              <div className="mb-4 flex justify-between"><h2 className="font-bold">{drill.topic.name} · Speed Drill</h2>
                <button aria-label="Close" onClick={() => setDrill(null)}><X className="size-5" /></button></div>
              <QuizRunner questions={drill.qs} tag={drill.topic.name} timed={15} onFinish={(a) => {
                const score = Math.round((a.filter((x) => x.correct).length / a.length) * 100);
                const before = r.topics.find((x) => x.id === drill.topic.id)!.mastery;
                const after = Math.round(before * 0.4 + score * 0.6);
                const ra = Math.round((r.readiness * 4 - before + after) / 4);
                setMastery(drill.topic.id, after);
                setRecap({ topic: drill.topic.name, before, after, rb: r.readiness, ra });
                setDrill(null);
              }} />
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <section className="glass relative overflow-hidden p-8 text-center md:p-12">
        <div className="aura pointer-events-none absolute inset-0" />
        <p className="relative text-sm uppercase tracking-widest text-muted-foreground">Your cognitive archetype</p>
        <h1 className="relative mt-3 text-4xl font-extrabold tracking-tight text-primary md:text-5xl">{title}</h1>
        {done < 4 && <p className="relative mt-3 text-sm text-muted-foreground">Based on {done}/4 modules — finish all sprints for full accuracy.</p>}
      </section>

      <AICoach scores={{ Quant: p.quant, Logic: p.logic, Verbal: p.verbal, Judgment: p.judgment }} />

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="glass p-6">
          <h2 className="font-bold">Cognitive Radar</h2>
          <div className="h-80">
            <ResponsiveContainer>
              <RadarChart data={radar} outerRadius="70%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="axis" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="v" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.35} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="glass space-y-6 p-6">
          <div>
            <h2 className="font-bold">Brainstorming & Work Style</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-muted-foreground">
              <li>{p.logic >= 60 ? "Breaks problems into structured sub-systems before acting." : "Explores intuitively first; benefits from explicit frameworks."}</li>
              <li>{p.latency >= 60 ? "Commits to decisions quickly under ambiguity." : "Deliberates carefully when information is incomplete."}</li>
              <li>{p.risk >= 50 ? "Comfortable betting on upside; pair with risk reviews." : "Prefers calibrated, low-variance execution paths."}</li>
            </ul>
          </div>
          <div>
            <h2 className="font-bold">Communication Blueprint</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              <span className="text-foreground">Clarity:</span> {p.verbal >= 60 ? "Precise vocabulary and tight analogies." : "Lean on concrete examples to sharpen precision."}{" "}
              <span className="text-foreground">Persuasion:</span> {p.quant >= 60 ? "Anchors arguments in numbers — highly credible with data-driven audiences." : "Persuades through narrative; add one key metric per pitch."}
            </p>
          </div>
        </div>
      </div>

      <h2 className="mt-12 text-xl font-bold">Exam Readiness & Gap Matrix</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {EXAMS.map((e) => {
          const r = examReadiness(e.id, results, mastery);
          return (
            <div key={e.id} className="glass flex flex-col p-6 transition hover:glow">
              <div className="flex items-baseline justify-between"><h3 className="text-lg font-bold">{e.name}</h3><span className="font-bold text-primary">{r.readiness}% Ready</span></div>
              <p className="text-xs text-muted-foreground">{e.focus}</p>
              <Bar v={r.readiness} />
              <div className="mt-4 grid flex-1 grid-cols-2 gap-4 text-sm">
                <div><p className="mb-2 text-xs font-semibold uppercase text-success">What's Covered</p>
                  {r.covered.length === 0 && <p>None yet</p>}{r.covered.map((t) => <p key={t.id} className="flex items-center gap-1.5"><CheckCircle2 className="size-3.5 shrink-0 text-success" />{t.name}</p>)}</div>
                <div><p className="mb-2 text-xs font-semibold uppercase text-destructive">What's Left</p>
                  {r.left.map((t) => <p key={t.id} className="flex items-center gap-1.5"><CircleDashed className="size-3.5 shrink-0 text-destructive" />{t.name}</p>)}</div>
              </div>
              <button onClick={() => setExamId(e.id)} className="mt-5 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:glow">Inspect Syllabus & Launch Topic Drills</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Bar({ v }: { v: number }) {
  return <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${v}%` }} /></div>;
}
