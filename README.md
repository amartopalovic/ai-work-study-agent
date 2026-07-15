# AI Work & Study Agent

Full-stack productivity app for programming students: AI chat that understands and files your
messages (time logs, notes, habits, reflections), plus manual tracking, goals, a dashboard with
charts, a Pomodoro focus timer, streaks, and achievements.

**Stack:** React (Vite) + Tailwind CSS + Recharts · Express + MongoDB (Mongoose) · local AI via
Ollama (free) with optional Claude API · JWT auth.

## Run it

Requirements: Node.js, MongoDB running as a service (both already installed on this machine).

```
# Terminal 1 — backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — frontend (http://localhost:5173)
cd client
npm run dev
```

Open http://localhost:5173, register an account, and start using it.

> Note: npm scripts call vite via `node node_modules/vite/bin/vite.js` on purpose — the `&` in
> this folder's name breaks npm's normal Windows command shims.

## The AI (free, runs locally)

The AI runs through **Ollama** with the `llama3.2` model — no account, no cost, fully offline.
Ollama is already installed and the model downloaded. It starts automatically with Windows; if
the chat ever says it can't reach the AI, launch the Ollama app (or run `ollama serve`).

Configured in `server/.env`:

- `AI_PROVIDER=ollama` (default) · `OLLAMA_MODEL=llama3.2` — swap in a bigger model
  (e.g. `ollama pull qwen2.5:7b`, then set `OLLAMA_MODEL=qwen2.5:7b`) for smarter answers.
- `AI_PROVIDER=claude` + `ANTHROPIC_API_KEY=...` — optional paid Claude API instead.
- `AI_PROVIDER=none` — keyword classifier only.

If the AI call fails for any reason, the keyword classifier still handles "Note:", "Habit:"
and "study time" style messages, so nothing breaks.

## What the AI chat understands

| You type | What happens |
|---|---|
| `I studied React for 2 hours today` | Saved to the time tracker (topic: React, 120 min) |
| `This is work time: 1h 30min on the backend API` | Saved as work time |
| `Note: async functions always return promises` | Saved to Notes with topic + tags |
| `Habit: solved 5 coding exercises` | Logged against the habit (created if new) |
| `Reflection: today I struggled with async/await` | Saved as a daily reflection |
| `Explain Express middleware` | Answered by Claude |

Time logged on a topic also advances any active goal whose category/title matches that topic.

## Project structure

```
server/   Express API — models, controllers, routes, Claude integration (controllers/aiController.js)
client/   React app — pages, components, api clients, chart theme
```

Key endpoints: `/api/auth`, `/api/ai/message`, `/api/ai/weekly-report`, `/api/ai/roadmap`,
`/api/time-logs`, `/api/notes`, `/api/habits`, `/api/goals`, `/api/reflections`, `/api/stats/*`.
