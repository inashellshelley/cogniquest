import { useState } from "react";

const LIB = "https://esm.run/@mlc-ai/web-llm@0.2.83";
const MODEL = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";

export function AICoach({ scores }: { scores: Record<string, number> }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const weak = Object.entries(scores).sort((a, b) => a[1] - b[1])[0]!;
  const fallback = `Your lowest area is ${weak[0]} (${weak[1]}%). Redo that sprint, read each explanation, then try a speed drill.`;
  async function run() {
    setBusy(true); setText("Loading the model. The first time is a large download.");
    try {
      if (!("gpu" in navigator)) throw new Error("WebGPU is not available");
      const { CreateMLCEngine } = await import(/* @vite-ignore */ LIB);
      const engine = await CreateMLCEngine(MODEL, { initProgressCallback: (r: { text: string }) => setText(r.text) });
      const res = await engine.chat.completions.create({ max_tokens: 500, messages: [{ role: "user", content: `A learner scored lowest in ${weak[0]} on an aptitude quiz (Quant = arithmetic and number series, Logic = deduction, Verbal = vocabulary and grammar, Judgment = workplace decisions). Give exactly three practice tips for ${weak[0]} only. One sentence each, plain text, no introduction, no markdown.` }] });
      setText(res.choices[0].message.content.replace(/\*\*/g, ""));
    } catch (e) {
      console.warn("AI coach unavailable:", e);
      setText(`AI could not run on this device. ${fallback}`);
    }
    setBusy(false);
  }
  return (
    <div className="glass mt-8 p-6">
      <h2 className="font-bold">Coach</h2>
      <p className="mt-2 text-sm">{fallback}</p>
      <button disabled={busy} onClick={run} className="mt-3 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">Get AI feedback (downloads a model)</button>
      {text && <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{text}</p>}
    </div>
  );
}
