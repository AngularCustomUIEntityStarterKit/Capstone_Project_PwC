# Sub-agent Isolation Context

This document defines the isolation boundaries, filesystem zones, and communication contracts for every sub-agent in this project. All agents MUST read and follow this document.

---

## 1. Filesystem Zones

Each zone is either **read-only** or **read-write** for a given agent. An agent MUST NOT write outside its designated read-write zones.

### Zone map

| Path | Description | Who may write |
|------|-------------|---------------|
| `wms-app/` | Application source code | *(reviewers read-only; no agent writes source)* |
| `.claude/agents/` | Agent definition files | *(no agent self-modifies)* |
| `.claude/agent-memory/backend-reviewer/` | Backend reviewer persistent memory | `backend-reviewer` only |
| `.claude/agent-memory/frontend-reviewer/` | Frontend reviewer persistent memory | `frontend-reviewer` only |
| `.claude/agent-memory/p3-triage/` | P3 triage persistent memory | `p3-triage` only |
| `.claude/reports/` | Shared inter-agent report drop zone | Reviewers write; `p3-triage` reads |
| `.claude/bash_audit.log` | Bash command log (hook-managed) | Hook only — never written directly by agents |
| `.claude/write_audit.log` | Write event log (hook-managed) | Hook only — never written directly by agents |
| `.claude/session.log` | Session boundary log (hook-managed) | Hook only — never written directly by agents |

### Rules

1. **Source code is read-only for all agents.** No agent may edit any file under `wms-app/` unless the user issues an explicit write instruction within that agent's session.
2. **Memory is scoped per agent.** An agent must never read or write another agent's memory directory.
3. **Agent definitions are immutable at runtime.** No agent may modify files under `.claude/agents/`.
4. **Hook-managed logs are off-limits.** Never write directly to `bash_audit.log`, `write_audit.log`, or `session.log`.

---

## 2. Report Drop Zone: `.claude/reports/`

Reviewer agents deposit structured output here so downstream agents (e.g. `p3-triage`) can consume it without needing the full conversation context.

### File naming convention

```
.claude/reports/<agent-name>-<YYYYMMDD-HHMMSS>.md
```

Examples:
- `.claude/reports/backend-reviewer-20260614-143022.md`
- `.claude/reports/frontend-reviewer-20260614-143055.md`

### Report schema

Each report file must begin with a YAML front-matter block:

```yaml
---
agent: backend-reviewer          # or frontend-reviewer
timestamp: 2026-06-14T14:30:22Z
files_reviewed:
  - wms-app/server/routes/auth.js
  - wms-app/server/middleware/auth.js
critical_count: 1
significant_count: 2
minor_count: 4
---
```

Followed by the full review body in the agent's standard output format.

### Consumption rules

- `p3-triage` reads from `.claude/reports/` to find P3 findings. It MUST NOT re-read source files to reconstruct findings.
- After a triage session, `p3-triage` writes its output to `.claude/reports/p3-triage-<timestamp>.md` using the same naming convention.
- Agents MUST NOT delete report files. Reports are append-only; old reports remain for audit purposes.

---

## 3. Tool Restrictions per Agent

Each agent is permitted only the tools listed in its own frontmatter `tools:` field. The restrictions below are reminders of intent — not the full list (see each agent file).

| Agent | May use Bash? | May use Edit/Write? | May use WebSearch? | Plugin tools |
|-------|--------------|---------------------|--------------------|--------------|
| `backend-reviewer` | No | Memory files only | Yes | None |
| `frontend-reviewer` | No | Memory files only | Yes | `frontend-design__*` (see below) |
| `p3-triage` | No | Memory + report files only | Yes | None |

**No agent may use the Bash tool to modify application source.** Bash is not listed in any reviewer agent's toolset and must not be added without updating this document.

### frontend-design plugin tools (frontend-reviewer only)

Plugin: `frontend-design@claude-plugins-official`
Install: `claude plugin install frontend-design@claude-plugins-official`

| Tool | Permitted use |
|------|--------------|
| `frontend-design__audit_component` | Automated a11y, semantic HTML, and design-system audit of a component |
| `frontend-design__suggest_improvements` | Concrete improvement suggestions for structural or styling issues |
| `frontend-design__generate_styles` | Propose replacement styles using design tokens and modern layout |
| `frontend-design__create_component` | Generate a new component — **only when explicitly requested by the user** |

These tools are scoped to `frontend-reviewer` exclusively. `backend-reviewer` and `p3-triage` must not call `frontend-design__*` tools. If a new agent requires plugin tools, add a matching row to this table and update `agents.json`.

---

## 4. Context Passing Contract

When the orchestrating agent (or the user) invokes a sub-agent, it MUST supply the following context in the prompt:

### For `backend-reviewer` and `frontend-reviewer`

```
Files to review:
- <path>:<start_line>-<end_line>   (repeat as needed)

Context:
<brief description of what changed and why, if known>

Save report to: .claude/reports/<agent-name>-<timestamp>.md
```

### For `p3-triage`

```
Review reports to triage:
- .claude/reports/<report-file-1>
- .claude/reports/<report-file-2>   (optional)

Save triage output to: .claude/reports/p3-triage-<timestamp>.md
```

Agents MUST NOT guess what files to review or what reports to consume. If the required context is absent, the agent should ask the orchestrator or user for it before proceeding.

---

## 5. Inter-agent Communication Rules

1. **No direct agent-to-agent calls.** Agents communicate only through the report drop zone (`.claude/reports/`) and their own memory directories. One agent must not spawn another.
2. **No shared mutable state.** The only shared writable surface is `.claude/reports/`. Everything else (memory, agent definitions) is owned by exactly one agent.
3. **Idempotent writes.** Writing a report file twice (e.g. on a retry) should produce a new timestamped file, not overwrite the previous one.
4. **No secret passing.** Agents must not embed credentials, tokens, or other secrets in report files or memory files.

---

## 6. Scope Limits

Each agent has a defined scope. Violating scope is a hard error — the agent must stop and inform the user.

| Agent | In scope | Out of scope |
|-------|----------|--------------|
| `backend-reviewer` | Server-side JS/TS, API routes, middleware, auth, DB layer | Frontend files, CSS, build config |
| `frontend-reviewer` | React components, CSS/SCSS, Vite config, client-side JS | Server routes, database, auth middleware |
| `p3-triage` | P3/minor/suggestion findings from review reports | Re-reviewing source code, creating new findings at P1/P2 |

If a file falls outside an agent's scope (e.g. `backend-reviewer` is pointed at a `.jsx` file), the agent must note the scope violation and skip that file, not silently review it.

---

## 7. Error and Escalation Protocol

| Situation | Required action |
|-----------|----------------|
| Required context missing (no files, no report path) | Ask user/orchestrator — do not guess |
| File outside agent scope | Skip, log a scope-violation note in the report |
| Memory directory does not exist | Stop and inform user — do NOT create it via Bash |
| A P3 finding implies a P1/P2 issue | Escalate in the triage report; do not reclassify silently |
| Conflicting findings between reviewer agents | Note the conflict in the triage report; do not resolve unilaterally |

---

## 8. Versioning

This document is the single source of truth for sub-agent isolation contracts. When adding a new agent:

1. Add a row for it in every table in this document.
2. Create its memory directory under `.claude/agent-memory/<agent-name>/`.
3. Add the isolation context reference to the new agent's system prompt (see section below).

---

## 9. Context Window Budget

Each sub-agent operates within a bounded context window. To keep agents fast and focused, strict allocation rules apply.

### Budget split

| Slot | Allocation | Content |
|------|-----------|---------|
| System prompt + instructions | reserved | Agent `.md` file + this document |
| History summary | ≤ 12–15% of remaining budget | Compressed record of prior turns (see §9.1) |
| Active working window | remaining | Latest 8–10 user/assistant turns only |

The **history summary + active window must never exceed ~85%** of the usable token budget after the system prompt is loaded. If they would exceed it, trim the summary first, then drop the oldest turns outside the active window.

### 9.1 History summary rules

- The summary is a single block written to `.claude/agent-memory/<agent-name>/history-summary.md`.
- It stores the **compressed outcome** of all turns older than the active window — not transcripts, not raw messages.
- Maximum size: **12–15% of the agent's usable context** (aim for ~1 500–2 000 tokens; never exceed 3 000).
- Structure:

```markdown
## History Summary
<!-- auto-managed: last updated <ISO timestamp> -->

### Decisions made
- <one-liner per significant decision or finding>

### Patterns observed
- <recurring issues or conventions discovered>

### Files reviewed
- <path> — <one-phrase outcome>

### Open questions
- <any unresolved items carried forward>
```

- **On every turn**: append new outcomes to the relevant section; do NOT rewrite history verbatim.
- **When the summary approaches the 15% cap**: merge the oldest "Decisions made" entries into "Patterns observed" and drop them from the decisions list.
- The summary is **read at session start** and **written at session end** (or whenever a significant finding occurs).

### 9.2 Active window rules

- Keep only the **latest 8–10 turns** (user + assistant pairs) in the live context.
- Turns older than the active window are discarded from live context — their outcomes must already be captured in the history summary before they are dropped.
- Do not compress or summarize within the active window; keep those turns verbatim.
- If the user explicitly references a fact from an older turn that is no longer in the active window, retrieve it from the history summary — do not ask the user to repeat it.

### 9.3 Enforcement

- An agent must check its context budget before beginning a review:
  1. Read `history-summary.md` (~summary size).
  2. Count turns already in context.
  3. If turns > 10, summarize and drop the oldest before loading new work.
- An agent must **never silently truncate** tool outputs or file reads to fit the window. If a file is too large, read it in sections and note which section was read.

---

## 10. How to Reference This Document

Every agent system prompt must include this line near the top of its behavioral guidelines:

```
Before acting, read and apply the isolation context at `.claude/agents/context.md`.
```

This ensures agents always operate within the current contract, even as it evolves.
