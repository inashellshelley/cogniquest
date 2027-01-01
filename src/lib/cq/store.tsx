import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { EXAMS, MODULES, type ModuleId } from "./data";

export type Theme = "cobalt" | "mint" | "violet" | "amber";
export interface Answer { correct: boolean; choice: number; latencyMs: number; risk?: number | undefined; }
interface State {
  theme: Theme;
  sound: boolean;
  results: Partial<Record<ModuleId, Answer[]>>;
  mastery: Record<string, number>;
  xp: number;
  days: number;
  lastDay: string;
}
const initial: State = { theme: "cobalt", sound: true, results: {}, mastery: {}, xp: 0, days: 0, lastDay: "" };
const KEY = "cogniquest-v1";

interface Ctx extends State {
  setTheme: (t: Theme) => void;
  toggleSound: () => void;
  saveModule: (m: ModuleId, a: Answer[]) => void;
  setMastery: (topic: string, v: number) => void;
  reset: () => void;
}
const C = createContext<Ctx | null>(null);

export function CQProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setS({ ...initial, ...JSON.parse(raw) }); } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(s));
    document.documentElement.dataset["theme"] = s.theme;
  }, [s, loaded]);
  const value: Ctx = {
    ...s,
    setTheme: (theme) => setS((p) => ({ ...p, theme })),
    toggleSound: () => setS((p) => ({ ...p, sound: !p.sound })),
    saveModule: (m, a) => setS((p) => {
      let combo = 0, gain = 0;
      for (const x of a) { combo = x.correct ? combo + 1 : 0; if (x.correct) gain += 10 + (combo - 1) * 2; }
      const today = new Date().toDateString(), y = new Date(Date.now() - 864e5).toDateString();
      const days = p.lastDay === today ? p.days : p.lastDay === y ? p.days + 1 : 1;
      return { ...p, results: { ...p.results, [m]: a }, xp: p.xp + gain, days, lastDay: today };
    }),
    setMastery: (t, v) => setS((p) => ({ ...p, mastery: { ...p.mastery, [t]: v } })),
    reset: () => setS((p) => ({ ...p, results: {}, mastery: {} })),
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}

export function useCQ() {
  const c = useContext(C);
  if (!c) throw new Error("useCQ outside provider");
  return c;
}

export function moduleScore(a?: Answer[]) {
  if (!a || !a.length) return 0;
  return Math.round((a.filter((x) => x.correct).length / a.length) * 100);
}

export function profile(results: State["results"]) {
  const strat = results.strategy ?? [];
  const avgLat = strat.length ? strat.reduce((s, x) => s + x.latencyMs, 0) / strat.length : 0;
  const latency = strat.length ? Math.max(10, Math.min(100, Math.round(110 - avgLat / 250))) : 0;
  const risk = strat.length ? Math.round((strat.reduce((s, x) => s + (x.risk ?? 0.5), 0) / strat.length) * 100) : 0;
  return {
    quant: moduleScore(results.quant),
    verbal: moduleScore(results.verbal),
    logic: moduleScore(results.logic),
    latency,
    risk,
    judgment: moduleScore(results.strategy),
  };
}

export function topicMastery(topicModule: ModuleId, topicId: string, results: State["results"], mastery: State["mastery"]) {
  return mastery[topicId] ?? moduleScore(results[topicModule]);
}

export function examReadiness(examId: string, results: State["results"], mastery: State["mastery"]) {
  const ex = EXAMS.find((e) => e.id === examId)!;
  const topics = ex.topics.map((t) => ({ ...t, mastery: topicMastery(t.module, t.id, results, mastery) }));
  const readiness = Math.round(topics.reduce((s, t) => s + t.mastery, 0) / topics.length);
  const sorted = [...topics].sort((a, b) => b.mastery - a.mastery);
  return { exam: ex, topics, readiness, covered: sorted.filter((t) => t.mastery >= 60).slice(0, 2), left: sorted.filter((t) => t.mastery < 60).reverse().slice(0, 2) };
}

export function cognitiveTitle(p: ReturnType<typeof profile>) {
  const top = (Object.entries({ quant: p.quant, logic: p.logic, verbal: p.verbal, judgment: p.judgment }) as [string, number][])
    .sort((a, b) => b[1] - a[1])[0]![0];
  const bold = p.risk >= 50;
  const map: Record<string, [string, string]> = {
    quant: ["The Rapid Quant Strategist", "The Precision Number Analyst"],
    logic: ["The Pragmatic Systems Architect", "The Methodical Logic Engineer"],
    verbal: ["The Persuasive Narrative Builder", "The Precise Language Curator"],
    judgment: ["The Bold Situational Navigator", "The Calibrated Decision Steward"],
  };
  return map[top]![bold ? 0 : 1];
}
