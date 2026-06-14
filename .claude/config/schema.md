# Config System — Reference & Extension Guide

The `.claude/config/` directory is the single source of truth for all agent behaviour, model routing, and resource limits. It is designed to be environment-aware, scalable across AI product teams, and easy to extend.

---

## File Map

```
.claude/config/
  agents.json          Agent registry: definitions, scopes, tools, pipeline
  models.json          Model routing table: roles → model IDs, fallbacks, catalog
  limits.json          Token budgets, turn windows, rate controls, file-read policy
  schema.md            This file
  profiles/
    dev.json           Local dev overrides
    staging.json       Staging overrides
    prod.json          Production overrides
```

---

## Resolution Order

Settings are merged in this order (later entries win):

```
limits.json / models.json / agents.json   ← base defaults
        ↓
profiles/<ACTIVE_PROFILE>.json            ← environment overrides
        ↓
Agent-level "context" block in agents.json ← per-agent overrides
```

The active profile is selected by the `CLAUDE_PROFILE` environment variable (default: `dev`).

---

## agents.json

### Top-level keys

| Key | Type | Description |
|-----|------|-------------|
| `version` | string | Config schema version (semver) |
| `agents` | object | Keyed by agent name; each entry is an agent descriptor |
| `pipeline` | object | Named pipeline definitions; each has ordered `stages` |

### Agent descriptor

| Field | Type | Description |
|-------|------|-------------|
| `definition` | path | Relative path to the agent's `.md` system prompt |
| `model` | string | Short model alias (`sonnet`, `haiku`, `opus`) — resolved via `models.json` |
| `color` | string | Display color in Claude Code UI |
| `memory_dir` | path | Agent's private memory directory (writable by this agent only) |
| `report_prefix` | string | Filename prefix for reports written to `.claude/reports/` |
| `scope.include` | glob[] | File patterns this agent is permitted to read/operate on |
| `scope.exclude` | glob[] | File patterns explicitly out of scope |
| `tools` | string[] | Allowed tool names — must match Claude Code tool identifiers |
| `triggers.path_patterns` | glob[] | Auto-trigger when changed files match these patterns |
| `triggers.user_keywords` | string[] | Trigger words in user messages |
| `context.history_summary_cap_pct` | int | Max % of usable context for the history summary |
| `context.active_window_turns` | int | Number of recent turns to keep live |
| `context.hard_cap_tokens` | int | Absolute token ceiling for the history summary file |

### Pipeline stage descriptor

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique stage ID |
| `parallel` | bool | Run agents in this stage concurrently |
| `agents` | string[] | Agent names to invoke |
| `condition` | string | Optional guard: `files_changed_in_scope`, `always`, `manual` |
| `depends_on` | string[] | Stage IDs that must complete before this stage starts |

---

## models.json

### roles

Maps a logical role name to a primary model and fallback. Roles decouple agent definitions from specific model IDs — swap a model once here, all agents using that role pick it up.

### agent_role_map

Maps each agent name to a role. Add a row here when registering a new agent.

### model_catalog

Reference table for all models in use. Fields:
- `context_window` — tokens
- `output_max` — max output tokens
- `recommended_for` — informational usage tags
- `cost_tier` — `low` / `medium` / `high`

### selection_policy

Governs runtime model selection behaviour:
- `default_strategy` — `primary` (use primary model)
- `on_rate_limit` — `fallback` (switch to fallback model)
- `on_context_overflow` — `summarize_then_retry` (compress history, retry)
- `on_fallback_unavailable` — `fail_with_message` (surface error to user)

---

## limits.json

### context_window

Controls how much of each agent's context window is allocated to each layer.

```
Total context window = 100%
├── system_prompt_reserve_pct  (15%) — agent .md file + context.md
├── history_summary_cap_pct    (13%) — history-summary.md
└── active_window_cap_pct      (72%) — live turns
```

**These three must sum to 100.** Adjust `active_window_cap_pct` if the system prompt grows.

| Field | Default | Description |
|-------|---------|-------------|
| `active_window_turns_max` | 10 | Hard ceiling on live turns |
| `active_window_turns_target` | 8 | Soft target; trim to this when approaching cap |
| `history_summary_tokens_target` | 1800 | Ideal summary size |
| `history_summary_tokens_hard_cap` | 3000 | Never exceed this |

### output

| Field | Default | Description |
|-------|---------|-------------|
| `max_tokens_default` | 4096 | Default output limit for all agents |
| `max_tokens_review_report` | 8192 | Higher limit for full review reports |
| `max_tokens_triage_report` | 6144 | Limit for triage output |
| `stop_on_budget_breach` | true | Halt rather than silently truncate |

### rate_limits

| Field | Default | Description |
|-------|---------|-------------|
| `max_agents_parallel` | 2 | Concurrent agent ceiling (pipeline stages) |
| `max_tool_calls_per_turn` | 10 | Tool call budget per turn |
| `retry_attempts` | 3 | Retries on API error |
| `retry_backoff_ms` | [1000, 3000, 9000] | Exponential backoff schedule |

### file_read

| Field | Default | Description |
|-------|---------|-------------|
| `max_lines_per_read` | 500 | Lines read per tool call |
| `max_file_size_kb` | 256 | Files larger than this must be paginated |
| `large_file_strategy` | `paginate` | `paginate` or `reject` |

### report

Caps on findings per severity bucket — prevents agents from flooding reports.

| Field | Default |
|-------|---------|
| `max_p1_items` | 20 |
| `max_p2_items` | 30 |
| `max_p3_items` | 50 |
| `truncate_strategy` | `drop_lowest_impact` |

---

## profiles/

Each profile file overrides specific keys from the base configs. Only specify keys you want to change — unspecified keys inherit their base-config values.

```json
{
  "profile": "prod",
  "overrides": {
    "models": { ... },
    "limits": { ... },
    "agents": { "<agent-name>": { ... } }
  },
  "flags": {
    "verbose_tool_logging": false,
    "emit_turn_count_on_start": false,
    "skip_scope_enforcement": false
  }
}
```

### Profile flags

| Flag | Description |
|------|-------------|
| `verbose_tool_logging` | Log every tool call to `bash_audit.log` |
| `emit_turn_count_on_start` | Print live turn count when agent starts |
| `skip_scope_enforcement` | Allow agents to read out-of-scope files (dev debugging only) |

---

## How to Add a New Agent

1. Create `.claude/agents/<name>.md` with the agent system prompt.
2. Create `.claude/agent-memory/<name>/` directory.
3. Create `.claude/agent-memory/<name>/history-summary.md` using the standard template.
4. Add an entry to `agents.json` under `agents.<name>`.
5. Add the agent to `models.json` `agent_role_map` (use an existing role or define a new one).
6. Add the agent to the relevant pipeline stage in `agents.json` `pipeline`, or define a new stage.
7. Add a row to every table in `.claude/agents/context.md` (filesystem zones, tool restrictions, scope limits).
8. Add the `## Isolation Context` and `## Context Window Management` sections to the new agent's `.md` file, pointing to the correct memory path.

---

## Versioning

Bump `version` in each config file when the schema changes:
- **Patch** (`1.0.x`) — new agent, new profile flag, value change
- **Minor** (`1.x.0`) — new top-level key added (backward-compatible)
- **Major** (`x.0.0`) — key renamed, removed, or semantics changed

All config files should carry the same major version at all times.
