import { Link } from "@tanstack/react-router";
import { Brain, Volume2, VolumeX } from "lucide-react";
import { useCQ, type Theme } from "@/lib/cq/store";
import { cn } from "@/lib/utils";

const SWATCH: { id: Theme; label: string; cls: string }[] = [
  { id: "cobalt", label: "Focus Cobalt", cls: "bg-swatch-cobalt" },
  { id: "mint", label: "Zen Mint", cls: "bg-swatch-mint" },
  { id: "violet", label: "Creative Violet", cls: "bg-swatch-violet" },
  { id: "amber", label: "Energy Amber", cls: "bg-swatch-amber" },
];
const NAV = [
  { to: "/", label: "Sprint Arena" },
  { to: "/diagnostic", label: "Exam Diagnostic" },
  { to: "/scoreboard", label: "Scoreboard" },
  { to: "/about", label: "About & Creator" },
] as const;

export function Header() {
  const { theme, setTheme, sound, toggleSound } = useCQ();
  return (
    <header className="sticky top-0 z-40 border-b border-glass-border bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="glow grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"><Brain className="size-4" /></span>
          CogniQuest
        </Link>
        <nav className="order-3 flex w-full gap-1 overflow-x-auto md:order-none md:w-auto md:flex-1 md:justify-center">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: true }}
              className="whitespace-nowrap rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition hover:bg-glass hover:text-foreground"
              activeProps={{ className: "bg-accent !text-foreground" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <div className="glass flex gap-1.5 !rounded-full px-2 py-1.5">
            {SWATCH.map((s) => (
              <button key={s.id} title={s.label} aria-label={s.label} onClick={() => setTheme(s.id)}
                className={cn("size-4 rounded-full transition hover:scale-125", s.cls, theme === s.id && "ring-2 ring-foreground ring-offset-2 ring-offset-background")} />
            ))}
          </div>
          <button onClick={toggleSound} aria-label="Toggle sound" className="glass grid size-8 place-items-center !rounded-full hover:glow">
            {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t border-glass-border py-8 text-center text-sm text-muted-foreground">
      <p>Designed by Shalini Guha | Contact: <a className="text-primary hover:underline" href="mailto:shaliniguha.28.01@gmail.com">shaliniguha.28.01@gmail.com</a></p>
      <p className="mt-1">© 2026 Shalini Guha. All rights reserved.</p>
    </footer>
  );
}
