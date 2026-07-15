# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```
# Backend (http://localhost:5000) — run from server/
npm run dev          # node --watch server.js
npm start

# Frontend (http://localhost:5173) — run from client/
npm run dev          # vite dev server, proxies /api to :5000
npm run build        # production build (also the fastest syntax check)
```

There are no tests or linters configured. Two external services must be running:

- MongoDB — installed as a Windows service named `MongoDB` (check with `Get-Service MongoDB`).
- Ollama — the local AI provider (`ollama serve` or the Windows tray app; verify with
  `curl http://localhost:11434/api/version`). The model is `llama3.2`; pull new models with
  `ollama pull <name>` and point `OLLAMA_MODEL` in `server/.env` at them.

**Windows path gotcha:** the `&` in this folder's name breaks npm's cmd shims (`'Study' is not
recognized...`). The client scripts therefore invoke `node node_modules/vite/bin/vite.js` directly
instead of the `vite` binary. Any new npm script or CLI tool added here must use the same
`node <path-to-js-entry>` pattern — never rely on `.bin` shims.

## Architecture

Two independent npm apps, no workspace:

- `server/` — Express 4 + Mongoose (ESM, `"type": "module"`). Layers: `models/` → `controllers/`
  → `routes/` (all routes behind `protect` JWT middleware except register/login). Errors flow
  through `utils/catchAsync.js` into `middleware/errorMiddleware.js`.
- `client/` — React 18 + Vite + Tailwind v4 (theme tokens in `src/index.css` `@theme`; dark-only).
  `src/api/*.js` are thin axios wrappers over `src/api/client.js`, which injects the JWT from
  localStorage and redirects to /login on 401. Auth state lives in `src/context/AuthContext.jsx`;
  route guarding is in `App.jsx` (`ProtectedLayout` / `PublicOnly`).

Configuration is `server/.env` (PORT, MONGODB_URI, JWT_SECRET, AI_PROVIDER, OLLAMA_URL,
OLLAMA_MODEL, ANTHROPIC_API_KEY, ANTHROPIC_MODEL).

### The AI pipeline (the core feature)

`server/utils/aiProvider.js` abstracts the LLM behind `aiJSON()` / `aiText()` /
`activeProvider()`. `AI_PROVIDER` selects: `ollama` (default — local llama3.2 via
`POST /api/chat` with a JSON-schema `format` field), `claude` (Anthropic SDK with
`output_config.format`), or `none`.

`server/controllers/aiController.js` handles `POST /api/ai/message`:

1. One `aiJSON()` call both classifies the message into
   `note | time_log | habit_log | reflection | chat` **and** produces the user-facing `reply`
   (for `chat`, the reply is the actual answer). The schema requires every sub-object, so unused
   ones come back as empty strings/0/[] — `saveClassified()` only reads the matching one.
   The classify prompt contains few-shot examples that were added specifically because the small
   local model misclassified questions as notes and miscomputed durations — keep them when
   editing the prompt.
2. On any AI error (or `AI_PROVIDER=none`) it falls back to `utils/classifyMessage.js`, a keyword
   classifier returning the exact same shape. The response's `source` field says which path ran.

`weeklyReport` and `generateRoadmap` in the same controller are the other AI endpoints; both
degrade gracefully when no provider is available. Ollama must be running
(`ollama serve` / the Windows tray app) for the default provider to work.

### Cross-cutting behaviors to preserve

- **Time → goals:** every time-log creation (manual or via AI) calls `applyTimeToGoals()`
  (timeLogController), which `$inc`s `currentMinutes` on active goals whose category/title matches
  the log's topic. New write paths for TimeLog must call it too.
- **Habit auto-create:** an AI `habit_log` fuzzy-matches habit names and creates the Habit if none
  exists — habits need not be predefined.
- **Streaks/achievements** are computed on read in `statsController.js` from TimeLog + HabitLog
  dates (a day counts if either exists); nothing is stored.
- **Date bucketing** uses the shared `startOfDay/Week/Month` helpers exported from
  `timeLogController.js` (weeks start Monday). Durations are stored as `durationMinutes` (integer)
  everywhere and formatted only at the edges with `formatDuration` (duplicated server- and
  client-side).
- **Chart colors:** `client/src/utils/chartTheme.js` holds a palette validated for contrast/CVD
  against the card surface `#111827`. Use `SERIES` in fixed order for chart series; don't invent
  new hex values for data marks.

### API surface

`/api/auth` (register, login, me), `/api/ai` (message, weekly-report, roadmap),
`/api/time-logs`, `/api/notes`, `/api/habits` (+ `/log`, `/today`), `/api/goals`,
`/api/reflections`, `/api/stats` (dashboard, weekly, monthly, topics, habits, achievements),
`/api/health` (reports the active AI provider).

All list endpoints filter by `req.user._id`; per-document ownership is enforced by querying
`{ _id, user }` — keep that pattern for any new resource.
