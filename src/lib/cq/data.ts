export type ModuleId = "quant" | "logic" | "verbal" | "strategy";

export interface Question {
  id: string;
  prompt: string;
  options: string[];
  answer: number; // index of best option
  shortcut: string;
  risk?: number[] | undefined;
  type?: "multi" | "match";
  context?: string;
  answers?: number[];
  pairs?: [string, string][]; // strategy only: 0 (safe) .. 1 (bold) per option
}

export interface ModuleDef {
  id: ModuleId;
  name: string;
  tag: string;
  blurb: string;
  timed: number | null;
  questions: Question[];
}

export const MODULES: ModuleDef[] = [
  {
    id: "quant",
    name: "Quantitative Agility",
    tag: "Quantitative Agility",
    blurb: "Mental arithmetic, speed math, number series",
    timed: 20,
    questions: [
      { id: "q1", prompt: "What is 17 × 24?", options: ["398", "408", "418", "428"], answer: 1, shortcut: "17×24 = 17×25 − 17 = 425 − 17 = 408." },
      { id: "q2", prompt: "Next in the series: 3, 8, 15, 24, 35, ?", options: ["46", "48", "49", "50"], answer: 1, shortcut: "Terms are n²−1 for n=2..7: 7²−1 = 48." },
      { id: "q3", prompt: "A price rises 20% then falls 20%. Net change?", options: ["0%", "−2%", "−4%", "+4%"], answer: 2, shortcut: "a + b + ab/100 = 20 − 20 − 4 = −4%." },
      { id: "q4", prompt: "15% of 360 is?", options: ["48", "52", "54", "56"], answer: 2, shortcut: "10% = 36, 5% = 18 → 54." },
      { id: "q5", prompt: "Average of 12, 18, 24, 30, 36?", options: ["22", "24", "26", "28"], answer: 1, shortcut: "Evenly spaced → average is the middle term: 24." },
    ],
  },
  {
    id: "logic",
    name: "Deductive Logic",
    tag: "Deductive Logic",
    blurb: "Syllogisms, pattern deduction, grids",
    timed: 20,
    questions: [
      { id: "l1", prompt: "All roses are flowers. Some flowers fade quickly. Which must be true?", options: ["All roses fade quickly", "Some roses fade quickly", "No conclusion about roses fading", "No roses fade"], answer: 2, shortcut: "'Some flowers' may not overlap with roses → no definite conclusion." },
      { id: "l2", prompt: "Pattern: A, C, F, J, O, ?", options: ["S", "T", "U", "V"], answer: 2, shortcut: "Gaps +2,+3,+4,+5,+6 → O(15)+6 = U(21)." },
      { id: "l3", prompt: "If MONDAY is coded NPOEBZ, how is FRIDAY coded?", options: ["GSJEBZ", "GSJEAZ", "ESHCZX", "GSKEBZ"], answer: 0, shortcut: "Each letter shifts +1." },
      { id: "l4", prompt: "P is taller than Q, Q taller than R, S taller than P. Shortest?", options: ["P", "Q", "R", "S"], answer: 2, shortcut: "Order: S > P > Q > R." },
      { id: "l5", prompt: "No cats are dogs. All dogs are pets. Therefore…", options: ["No cats are pets", "Some pets are not cats", "All pets are dogs", "Some cats are pets"], answer: 1, shortcut: "Dogs are pets and not cats → some pets are not cats." },
    ],
  },
  {
    id: "verbal",
    name: "Verbal Fluency",
    tag: "Verbal Fluency",
    blurb: "Contextual analogies, odd-one-out",
    timed: 15,
    questions: [
      { id: "v1", prompt: "Doctor : Hospital :: Teacher : ?", options: ["Book", "School", "Student", "Lesson"], answer: 1, shortcut: "Professional : workplace." },
      { id: "v2", prompt: "Odd one out:", options: ["Elated", "Jubilant", "Morose", "Euphoric"], answer: 2, shortcut: "Morose = gloomy; the rest mean very happy." },
      { id: "v3", prompt: "Closest meaning of 'Ephemeral':", options: ["Lasting", "Fleeting", "Ethereal", "Fragile"], answer: 1, shortcut: "Ephemeral = lasting a very short time." },
      { id: "v4", prompt: "Choose the antonym of 'Candid':", options: ["Frank", "Evasive", "Blunt", "Open"], answer: 1, shortcut: "Candid = honest/direct; opposite = evasive." },
      { id: "v5", prompt: "Pen : Write :: Knife : ?", options: ["Sharp", "Cut", "Kitchen", "Steel"], answer: 1, shortcut: "Tool : function." },
    ],
  },
  {
    id: "strategy",
    name: "Strategic Instinct",
    tag: "Situational Judgment",
    blurb: "Workplace dilemmas & risk trade-offs",
    timed: null,
    questions: [
      { id: "s1", prompt: "A launch is due Friday but QA found a minor bug affecting 2% of users. You…", options: ["Delay the whole launch a week", "Launch, flag the bug, hotfix in 48h", "Launch silently and fix later", "Cut the affected feature and launch"], answer: 1, risk: [0.1, 0.5, 0.9, 0.4], shortcut: "Ship with transparency + a fix window balances speed and trust." },
      { id: "s2", prompt: "Two senior teammates disagree strongly in a meeting. You…", options: ["Let them argue it out", "Pause and frame shared goal, then evaluate options", "Side with the more senior one", "Escalate to the manager"], answer: 1, risk: [0.7, 0.4, 0.6, 0.2], shortcut: "Reframing to the shared outcome de-personalises the conflict." },
      { id: "s3", prompt: "You can take a guaranteed ₹5L bonus or a 50% chance at ₹12L. You…", options: ["Take guaranteed ₹5L", "Take the 50% shot", "Negotiate a ₹7L hybrid", "Defer the decision"], answer: 2, risk: [0.1, 0.9, 0.5, 0.2], shortcut: "EV of gamble = ₹6L; negotiating a hybrid captures upside with less variance." },
      { id: "s4", prompt: "A client asks for a feature outside scope with a tight deadline. You…", options: ["Say yes to keep them happy", "Decline flatly", "Offer a scoped MVP with a change request", "Ignore until next sprint"], answer: 2, risk: [0.8, 0.3, 0.5, 0.6], shortcut: "Scoped MVP + formal change request protects both relationship and team." },
      { id: "s5", prompt: "Data contradicts your team's favourite strategy. You…", options: ["Present data and propose a test", "Bury the data", "Abandon the strategy instantly", "Wait for more data indefinitely"], answer: 0, risk: [0.5, 0.9, 0.8, 0.1], shortcut: "Surfacing evidence + an experiment is the calibrated move." },
    ],
  },
];

export interface Topic { id: string; name: string; module: ModuleId; }
export interface Exam { id: string; name: string; focus: string; weights: Record<ModuleId, number>; topics: Topic[]; }

export const EXAMS: Exam[] = [
  { id: "cat", name: "CAT / GMAT", focus: "Management", weights: { quant: 0.3, logic: 0.3, verbal: 0.3, strategy: 0.1 }, topics: [
    { id: "cat-arith", name: "Arithmetic & Percentages", module: "quant" },
    { id: "cat-lrdi", name: "Logical Reasoning (LRDI)", module: "logic" },
    { id: "cat-rc", name: "Vocabulary & RC", module: "verbal" },
    { id: "cat-cr", name: "Critical Reasoning", module: "logic" },
  ]},
  { id: "bank", name: "Bank PO / SBI", focus: "Banking & Quantitative Speed", weights: { quant: 0.45, logic: 0.35, verbal: 0.2, strategy: 0 }, topics: [
    { id: "bank-series", name: "Number Series", module: "quant" },
    { id: "bank-syl", name: "Syllogisms", module: "logic" },
    { id: "bank-ds", name: "Data Sufficiency", module: "quant" },
    { id: "bank-seat", name: "Seating Arrangement", module: "logic" },
  ]},
  { id: "upsc", name: "UPSC CSAT", focus: "Civil Services Aptitude", weights: { quant: 0.25, logic: 0.3, verbal: 0.25, strategy: 0.2 }, topics: [
    { id: "upsc-num", name: "Basic Numeracy", module: "quant" },
    { id: "upsc-comp", name: "Comprehension", module: "verbal" },
    { id: "upsc-dm", name: "Decision Making", module: "strategy" },
    { id: "upsc-lr", name: "Logical Reasoning", module: "logic" },
  ]},
  { id: "gate", name: "GATE", focus: "General Aptitude", weights: { quant: 0.45, logic: 0.25, verbal: 0.3, strategy: 0 }, topics: [
    { id: "gate-num", name: "Numerical Ability", module: "quant" },
    { id: "gate-verbal", name: "Verbal Ability", module: "verbal" },
    { id: "gate-spatial", name: "Pattern Deduction", module: "logic" },
    { id: "gate-ratio", name: "Ratios & Proportions", module: "quant" },
  ]},
];

const LOGIC_POOL: Question[] = [
  { id: "lp1", prompt: "Next: 2, 6, 12, 20, 30, ?", options: ["40", "42", "44", "36"], answer: 1, shortcut: "n(n+1): 6×7 = 42." },
  { id: "lp2", prompt: "Some A are B. All B are C. Then…", options: ["All A are C", "Some A are C", "No A are C", "All C are A"], answer: 1, shortcut: "The A's that are B are also C." },
  { id: "lp3", prompt: "5 people sit in a row. A is left of B, C is at the far right, D is in the middle. E must be…", options: ["Far left or between A/B", "Far right", "Middle", "Cannot sit"], answer: 0, shortcut: "C and D fixed; A,B,E fill positions 1,2,4." },
  { id: "lp4", prompt: "If CAT = 24, DOG = 26, then BAT = ?", options: ["22", "23", "24", "25"], answer: 1, shortcut: "Sum of letter positions: 2+1+20 = 23." },
  { id: "lp5", prompt: "Facing North, turn 90° right, then 180°. You face…", options: ["North", "East", "South", "West"], answer: 3, shortcut: "N→E→W." },
  { id: "lp6", prompt: "All engineers are logical. Ravi is logical. Therefore…", options: ["Ravi is an engineer", "Ravi is not an engineer", "Cannot be determined", "All logical people are engineers"], answer: 2, shortcut: "Affirming the consequent — invalid." },
  { id: "lp7", prompt: "Which completes: Z, X, U, Q, ?", options: ["L", "M", "K", "N"], answer: 0, shortcut: "Gaps −2,−3,−4,−5 → Q(17)−5 = L(12)." },
  { id: "lp8", prompt: "Statement: X > Y ≥ Z < W. Which is definitely true?", options: ["X > Z", "W > X", "Y > W", "Z > Y"], answer: 0, shortcut: "X > Y ≥ Z → X > Z." },
];
const VERBAL_POOL: Question[] = [
  { id: "vp1", prompt: "Synonym of 'Lucid':", options: ["Clear", "Lucky", "Dark", "Loose"], answer: 0, shortcut: "Lucid = easily understood." },
  { id: "vp2", prompt: "Odd one out:", options: ["Brisk", "Swift", "Sluggish", "Rapid"], answer: 2, shortcut: "Sluggish = slow." },
  { id: "vp3", prompt: "Bird : Flock :: Fish : ?", options: ["Pond", "School", "Fin", "Net"], answer: 1, shortcut: "Collective nouns." },
  { id: "vp4", prompt: "Antonym of 'Benevolent':", options: ["Kind", "Malevolent", "Generous", "Humble"], answer: 1, shortcut: "Bene = good, male = bad." },
  { id: "vp5", prompt: "Correct spelling:", options: ["Accomodate", "Acommodate", "Accommodate", "Acomodate"], answer: 2, shortcut: "Double c, double m." },
  { id: "vp6", prompt: "Meaning of 'Pragmatic':", options: ["Idealistic", "Practical", "Dramatic", "Careless"], answer: 1, shortcut: "Focused on what works." },
  { id: "vp7", prompt: "Author : Novel :: Composer : ?", options: ["Piano", "Symphony", "Orchestra", "Note"], answer: 1, shortcut: "Creator : creation." },
];
const STRAT_POOL: Question[] = MODULES[3]!.questions.map((q) => ({ ...q, id: "d" + q.id, risk: undefined }));

function rnd(n: number) { return Math.floor(Math.random() * n); }
function shuffle<T>(a: T[]): T[] { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); const t = b[i]!; b[i] = b[j]!; b[j] = t; } return b; }

function quantQ(i: number): Question {
  const kind = rnd(4);
  let prompt = "", ans = 0, shortcut = "";
  if (kind === 0) { const a = 11 + rnd(30), b = 11 + rnd(9); ans = a * b; prompt = `${a} × ${b} = ?`; shortcut = `Split: ${a}×${b} = ${a}×10 + ${a}×${b - 10}.`; }
  else if (kind === 1) { const p = [5, 10, 15, 20, 25][rnd(5)]!, n = (4 + rnd(20)) * 20; ans = (p * n) / 100; prompt = `${p}% of ${n} = ?`; shortcut = `10% of ${n} = ${n / 10}; scale to ${p}%.`; }
  else if (kind === 2) { const s = 2 + rnd(5), d = 3 + rnd(6); const seq = [0, 1, 2, 3].map((k) => s + d * k); ans = s + d * 4; prompt = `Next: ${seq.join(", ")}, ?`; shortcut = `Constant gap of ${d}.`; }
  else { const a = 2 + rnd(5), b = 2 + rnd(5), t = (a + b) * (3 + rnd(8)); ans = (t * a) / (a + b); prompt = `Split ${t} in ratio ${a}:${b}. First part?`; shortcut = `${t} × ${a}/${a + b}.`; }
  const opts = shuffle([ans, ans + 2 + rnd(5), ans - 1 - rnd(4), ans + 10]);
  return { id: `gq${i}-${Date.now()}`, prompt, options: opts.map(String), answer: opts.indexOf(ans), shortcut };
}

export function drillQuestions(module: ModuleId): Question[] {
  if (module === "quant") return Array.from({ length: 5 }, (_, i) => quantQ(i));
  const pool = module === "logic" ? LOGIC_POOL : module === "verbal" ? VERBAL_POOL : STRAT_POOL;
  return shuffle(pool).slice(0, 5);
}

export const LEADERBOARD = [
  { name: "Aarav M.", score: 98 }, { name: "Priya S.", score: 96 }, { name: "Kenji T.", score: 95 },
  { name: "Meera R.", score: 93 }, { name: "Liam O.", score: 92 }, { name: "Zara K.", score: 90 },
  { name: "Rohan D.", score: 89 }, { name: "Ana P.", score: 88 }, { name: "Ishaan V.", score: 86 }, { name: "Sofia L.", score: 85 },
];

const multi = (id: string, prompt: string, options: string[], answers: number[], shortcut: string): Question => ({ id, type: "multi", prompt, options, answers, answer: -1, shortcut });
const match = (id: string, prompt: string, pairs: [string, string][], shortcut: string): Question => ({ id, type: "match", prompt, pairs, options: [], answer: -1, shortcut });
const scene = (id: string, context: string, prompt: string, options: string[], answer: number, shortcut: string, risk?: number[]): Question => ({ id, context, prompt, options, answer, shortcut, risk });

const EXTRA: Record<"logic" | "verbal", Question[][]> = {
  logic: [
    [multi("lm1", "All roses are flowers. Some flowers fade fast. Which MUST be true?", ["All roses are flowers", "Some roses fade fast", "Some flowers are roses, if roses exist", "No rose fades fast"], [0, 2], "'Some flowers' need not include roses.")],
    [match("lt1", "Match each series to its rule", [["2, 4, 8, 16", "Doubles"], ["1, 4, 9, 16", "Squares"], ["1, 1, 2, 3", "Adds previous two"], ["3, 6, 9, 12", "Adds three"]], "Check differences first, then ratios.")],
    [scene("ls1", "Case study: A, B, C and D present one after another. C is first. A presents immediately before D. B is not last.", "Who presents last?", ["A", "B", "C", "D"], 3, "C first; AD is a block; B cannot be last, so C, B, A, D.")],
  ],
  verbal: [
    [multi("vm1", "Select ALL grammatically correct sentences", ["Each of the students has a pen.", "The team are agree.", "Neither answer is correct.", "He don't know."], [0, 2], "'Each' and 'neither' take singular verbs.")],
    [match("vt1", "Match each word to its meaning", [["Candid", "Frank"], ["Frugal", "Thrifty"], ["Lucid", "Clear"], ["Arduous", "Difficult"]], "Start with the pair you are surest of.")],
    [scene("vs1", "Passage: A city added bus lanes. Car journeys took slightly longer, but bus ridership rose sharply and total commuter time fell.", "Which conclusion is best supported?", ["Bus lanes helped commuters overall", "Everyone travels faster", "Cars should be banned", "Ridership will keep rising"], 0, "Stay within what the passage states.")],
  ],
};
const CASES: Question[] = [
  scene("sc1", "Case study: Your project is due Friday. A teammate is stuck and the client has just asked for one more feature.", "What do you do first?", ["Add the feature quietly", "Assess impact and agree scope with the client", "Refuse outright", "Wait until Friday"], 1, "Size the change before committing.", [0.8, 0.4, 0.6, 0.1]),
  scene("sc2", "Scenario: Ten minutes remain in an exam. Three hard and six easy questions are left.", "Best move?", ["Hardest first", "Easy ones first", "Guess all nine", "Recheck old answers"], 1, "Secure the cheap marks first.", [0.8, 0.3, 1, 0.1]),
];

export function sprintQuestions(module: ModuleId): Question[] {
  if (module === "quant") {
    const n = 2 + rnd(8);
    const nums = shuffle([n * 3, n * 3 + 3, n * 3 + 1, n * 3 + 2]);
    const factors = shuffle([[6, 7], [8, 9], [12, 11], [13, 5], [9, 14], [15, 6]]).slice(0, 4);
    return [quantQ(0), quantQ(1), quantQ(2),
      multi("qm" + n, "Select ALL numbers divisible by 3", nums.map(String), nums.flatMap((x, i) => (x % 3 === 0 ? [i] : [])), "Digit sum divisible by 3."),
      match("qt" + n, "Drag each answer to its sum", factors.map(([a, b]) => [`${a} × ${b}`, String(a! * b!)] as [string, string]), "Check the last digit first.")];
  }
  if (module === "strategy") return shuffle([...shuffle(MODULES[3]!.questions).slice(0, 4), CASES[rnd(CASES.length)]!]);
  const base = MODULES.find((m) => m.id === module)!.questions;
  const pool = module === "logic" ? LOGIC_POOL : VERBAL_POOL;
  return shuffle([...shuffle([...base, ...pool]).slice(0, 2), ...EXTRA[module].map((g) => g[0]!)]);
}
export { shuffle };
