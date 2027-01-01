import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Copy, Github, Linkedin, Mail } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About & Creator — CogniQuest by Shalini Guha" },
      { name: "description", content: "Why gamified cognitive instinct beats rote memorization, and the designer behind CogniQuest." },
      { property: "og:title", content: "About CogniQuest" },
      { property: "og:description", content: "Designed & built by Shalini Guha, Product Designer & Cognitive Systems Builder." },
    ],
  }),
  component: About,
});

const EMAIL = "shaliniguha.28.01@gmail.com";
const SOCIAL = [
  { label: "LinkedIn", icon: Linkedin, href: "https://www.linkedin.com/in/shalini-g-4b38191ab/" },
  { label: "GitHub", icon: Github, href: "https://github.com/inashellshelley" },
];

function About() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12">
      <section className="glass p-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Philosophy</p>
        <h1 className="mt-2 text-3xl font-extrabold">Instinct over memorization</h1>
        <div className="mt-4 space-y-3 text-muted-foreground">
          <p>Competitive exams reward fast pattern recognition, not recall. Short, timed sprints train the same retrieval loops the real test demands.</p>
          <p>Instant feedback and formula shortcuts turn every mistake into a reusable heuristic — so practice compounds instead of fading.</p>
        </div>
      </section>
      <section className="glass relative overflow-hidden p-8">
        <div className="aura pointer-events-none absolute inset-0" />
        <div className="relative">
          <h2 className="text-2xl font-bold">Designed & Built by Shalini Guha</h2>
          <p className="text-muted-foreground">Product Designer & Cognitive Systems Builder</p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <a href={`mailto:${EMAIL}`} className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 font-semibold text-primary-foreground hover:glow"><Mail className="size-4" />{EMAIL}</a>
            <button aria-label="Copy email" onClick={() => { navigator.clipboard.writeText(EMAIL); toast.success("Email copied"); }} className="glass grid size-11 place-items-center hover:glow"><Copy className="size-4" /></button>
          </div>
          <div className="mt-6 flex gap-3">
            {SOCIAL.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label} className="glass grid size-11 place-items-center transition hover:-translate-y-0.5 hover:glow"><s.icon className="size-5" /></a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
