# WMS App — Orchestration & Delegation Rules

This file governs how the main Claude session delegates work to sub-agents. Read it before deciding whether to act directly or hand off to an agent.

---

## Configuration System

All agent behaviour, model routing, and resource limits are defined in `.claude/config/`. Read these files at session start — do not hardcode model names, token counts, or agent lists here.

| File | Purpose |
|------|---------|
| [.claude/config/agents.json](.claude/config/agents.json) | Agent registry, scopes, tools, pipeline |
| [.claude/config/models.json](.claude/config/models.json) | Model routing: roles → model IDs, fallbacks |
| [.claude/config/limits.json](.claude/config/limits.json) | Token budgets, turn windows, rate limits |
| [.claude/config/profiles/dev.json](.claude/config/profiles/dev.json) | Dev overrides (default active profile) |
| [.claude/config/profiles/staging.json](.claude/config/profiles/staging.json) | Staging overrides |
| [.claude/config/profiles/prod.json](.claude/config/profiles/prod.json) | Production overrides |
| [.claude/config/schema.md](.claude/config/schema.md) | Full reference + how to add a new agent |

**Active profile** is set by `CLAUDE_PROFILE` env var (default: `dev`). Profile values override base config values; agent-level `context` blocks override both.

When the config and this file conflict, **config files win** — they are machine-readable and versioned.

---

## Agent Roster

| Agent | File | Trigger condition |
|-------|------|-------------------|
| `backend-reviewer` | `.claude/agents/backend-reviewer.md` | Server-side code written or modified |
| `frontend-reviewer` | `.claude/agents/frontend-reviewer.md` | Client-side code written or modified |
| `p3-triage` | `.claude/agents/p3-triage.md` | One or more review reports exist with P3 findings |

All agents operate under the isolation contract in `.claude/agents/context.md`.

---

## Delegation Trigger Rules

### Delegate to `backend-reviewer` when:
- Any file under `wms-app/server/` has been written or meaningfully changed
- The user says "review", "check", or "look at" in the context of server-side code
- A new API route, middleware, auth logic, or DB query was added

### Delegate to `frontend-reviewer` when:
- Any file under `wms-app/client/src/` has been written or meaningfully changed
- The user says "review", "check", or "look at" in the context of UI/component code
- A new React component, CSS change, or Vite config change was added

### Delegate to `p3-triage` when:
- A reviewer has finished and the user asks to triage, prioritize, or backlog the suggestions
- The user says "what P3s should we fix?", "turn the suggestions into a backlog", or similar
- The user references past review reports and wants a prioritized action list

### Do NOT delegate when:
- The request is a question or explanation (answer directly)
- The change is a single trivial line (fix it directly, no review needed)
- The user has explicitly said "just do it yourself" or similar

---

## How to Delegate

When delegating, use the Agent tool with the agent's `name` field and supply all required context. Do not under-supply context — agents will ask for missing information rather than guess, which wastes a round-trip.

### Invoking `backend-reviewer` or `frontend-reviewer`

Always include:
1. The list of files to review with line ranges if known
2. A one-sentence description of what changed and why
3. The report output path (generate a timestamp: `YYYYMMDD-HHMMSS`)

```
Files to review:
- wms-app/server/routes/auth.js
- wms-app/server/middleware/auth.js

Context: Added JWT refresh token rotation; the middleware now invalidates old tokens on use.

Save report to: .claude/reports/backend-reviewer-20260614-150000.md
```

### Invoking `p3-triage`

Always include:
1. The path(s) to the review report file(s) to triage
2. The report output path

```
Review reports to triage:
- .claude/reports/backend-reviewer-20260614-150000.md
- .claude/reports/frontend-reviewer-20260614-150100.md

Save triage output to: .claude/reports/p3-triage-20260614-150200.md
```

---

## Review Pipeline

For a full feature review, run agents in this order:

```
1. backend-reviewer  (if server files changed)
      ↓ writes report to .claude/reports/
2. frontend-reviewer (if client files changed)
      ↓ writes report to .claude/reports/
3. p3-triage         (after reviewers finish)
      ↓ writes triage report to .claude/reports/
```

Steps 1 and 2 are **independent** — run them in parallel when both apply. Step 3 must wait for the reports from steps 1 and/or 2.

---

## What the Orchestrator Handles Directly

Do not delegate these — handle them in the main session:

- Explaining code to the user
- Running `npm` commands or starting the dev server
- Answering questions about project architecture
- Making small targeted edits the user explicitly asks for
- Merging or summarizing multiple agent reports for the user

---

## Project Layout (quick reference)

```
wms-app/
  client/          ← frontend-reviewer scope
    src/
      App.jsx
      main.jsx
      index.css
    index.html
    vite.config.js
  server/          ← backend-reviewer scope
    index.js
    routes/
      auth.js
      inventory.js
      orders.js
      dashboard.js
    middleware/
      auth.js
    data/
      mockData.js
```

---

## Isolation Contract Reference

All agents share a single isolation contract: `.claude/agents/context.md`

Key points:
- `wms-app/` is **read-only** for all agents
- Each agent writes only to its own memory directory under `.claude/agent-memory/<agent-name>/`
- Reports are exchanged via `.claude/reports/` — append-only, never overwrite
- No agent spawns another agent; the orchestrator (this session) sequences the pipeline
