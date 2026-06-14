# Skills

## spec-build
Orchestrate a spec-based parallel build from a tasks.md file.

**Trigger:** `/spec-build`

**Steps:**
1. Read `/specs/001-feature/tasks.md` to identify independent task groups
2. Spawn one subagent per task group in parallel
3. Each subagent reads only its assigned tasks, writes to its own branch, and emits a structured DONE signal with file paths changed
4. After all subagents report DONE, merge results
5. Run `/spec:verify` against `requirements.md`

**Requirements:**
- `/specs/001-feature/tasks.md` must exist
- `/specs/001-feature/requirements.md` must exist
- Working directory must be a git repository

---

## spec-verify
Verify implementation against a requirements file.

**Trigger:** `/spec:verify`

**Steps:**
1. Read `requirements.md`
2. For each requirement, check whether a corresponding implementation exists
3. Report: PASS / FAIL / PARTIAL per requirement
4. Exit non-zero if any requirement is unmet
