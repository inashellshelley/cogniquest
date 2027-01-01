# CogniQuest

**A gamified aptitude practice app with instant feedback and a skills diagnostic.**

**[Try it live](https://inashellshelley.github.io/cogniquest/)** · Designed by Shalini Guha

![Sprint Arena](screenshots/1-arena.png)

## Why this project

Competitive exams such as CAT, Bank PO, UPSC CSAT and GATE reward quick, accurate reasoning. The idea behind CogniQuest is *instinct over memorisation*: short timed sprints, immediate feedback and a shortcut to learn from each question.

## What you can do

- Take four short sprints in any order: Quantitative, Logic, Verbal and Strategic judgment.
- Answer single-select, multi-select, drag-and-drop matching, scenario and case-study questions.
- Read an explanation after each answer.
- Earn XP, levels, badges and a daily streak.
- See a diagnostic with a skills radar, exam readiness, gaps and topic drills.
- Export a scorecard, and optionally get AI practice tips.

![Matching question](screenshots/2-matching.png)

## Learning design choices

| Choice | Purpose |
|---|---|
| Short timed sprints | Keep sessions focused and build speed |
| Immediate explanations | Correct mistakes while the question is fresh |
| Mixed question types | Practise recall, matching and applied judgment |
| XP and streaks | Encourage learners to come back |
| Diagnostic and drills | Turn a score into a next step |

## What makes it different

It goes beyond a single score: it shows strengths and gaps, then points to practice. It needs no account, server or paid API.

![Diagnostic](screenshots/3-diagnostic.png)

## Tech stack

- React, TypeScript and TanStack Router
- Tailwind CSS and Recharts
- Vite, building into one HTML file
- Browser local storage for progress
- WebLLM with a small Qwen 2.5 model for optional in-browser AI tips (needs WebGPU)
- GitHub Pages for hosting

Scores are calculated by fixed rules in code. The AI model only writes practice tips.

## How it was built

The first version was created on Lovable. It was then rebuilt as a static site with help from Claude, which also added new question types, game features and the AI coach.

![Scoreboard](screenshots/4-scoreboard.png)

*Screenshots show sample data.*

## Limitations

- The question bank is small, so questions repeat.
- The scoreboard compares you with sample demo scores, not real users.
- Readiness percentages are indicative and have not been validated against real exams.
- AI tips can be generic or wrong.

## Next steps

- Add more scenarios and case studies.
- Test with real learners and use their feedback.

## Run locally

```
npm install --legacy-peer-deps
npm run dev
```

