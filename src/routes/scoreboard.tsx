import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Copy, Download, RotateCcw, Trophy } from "lucide-react";
import { LEADERBOARD, MODULES } from "@/lib/cq/data";
import { cognitiveTitle, moduleScore, profile, useCQ } from "@/lib/cq/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/scoreboard")({
  head: () => ({
    meta: [
      { title: "Scoreboard — CogniQuest Daily Leaderboard" },
      { name: "description", content: "Daily percentile leaderboard, shareable cognitive badge and scorecard export." },
      { property: "og:title", content: "CogniQuest Scoreboard" },
      { property: "og:description", content: "See today's top cognitive sprinters and your rank." },
    ],
  }),
  component: Scoreboard,
});

function Scoreboard() {
  const { results, reset } = useCQ();
  const nav = useNavigate();
  const done = MODULES.filter((m) => results[m.id]);
  const mine = done.length ? Math.round(done.reduce((s, m) => s + moduleScore(results[m.id]), 0) / done.length) : 0;
  const rows = [...LEADERBOARD.map((r) => ({ ...r, me: false })), { name: "You", score: mine, me: true }].sort((a, b) => b.score - a.score);
  const rank = rows.findIndex((r) => r.me) + 1;
  const shown = rank <= 10 ? rows.slice(0, 11) : [...rows.slice(0, 10)];
  const title = done.length ? cognitiveTitle(profile(results)) : "Unranked";

  const badge = `🧠 CogniQuest | ${title} | Score ${mine}%`;
  const exportCard = () => {
    const lines = ["CogniQuest Scorecard", `Archetype: ${title}`, `Overall: ${mine}%`, ...MODULES.map((m) => `${m.name}: ${results[m.id] ? moduleScore(results[m.id]) + "%" : "—"}`)];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
    const a = document.createElement("a"); a.href = url; a.download = "cogniquest-scorecard.txt"; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="flex items-center gap-2 text-3xl font-extrabold"><Trophy className="size-7 text-primary" />Scoreboard</h1>
      <p className="mt-1 text-muted-foreground">Your rank: <span className="font-semibold text-foreground">#{rank}</span> · compared with sample demo scores</p>
      <div className="glass mt-6 divide-y divide-glass-border overflow-hidden">
        {shown.map((r, k) => (
          <div key={r.name} className={cn("flex items-center gap-4 px-5 py-3", r.me && "bg-accent glow")}>
            <span className="w-6 font-bold tabular-nums text-muted-foreground">{k + 1}</span>
            <span className={cn("flex-1", r.me && "font-bold text-primary")}>{r.name}</span>
            <span className="font-semibold tabular-nums">{r.score}%</span>
          </div>
        ))}
        {rank > 10 && (
          <div className="flex items-center gap-4 bg-accent px-5 py-3"><span className="w-6 font-bold">{rank}</span><span className="flex-1 font-bold text-primary">You</span><span className="font-semibold">{mine}%</span></div>
        )}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={() => { navigator.clipboard.writeText(badge); toast.success("Badge copied"); }} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground hover:glow"><Copy className="size-4" />Copy Shareable Portfolio Badge</button>
        <button onClick={exportCard} className="glass flex items-center gap-2 px-5 py-3 font-semibold hover:glow"><Download className="size-4" />Export Scorecard</button>
        <button onClick={() => { reset(); nav({ to: "/" }); }} className="glass flex items-center gap-2 px-5 py-3 font-semibold hover:glow"><RotateCcw className="size-4" />Retake Sprint</button>
      </div>
    </div>
  );
}
