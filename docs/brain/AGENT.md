# docs/brain — project context from the owner's brain vault

This folder is a read-only snapshot exported from the owner's private knowledge vault
(C:/dev/brain on the owner's machine). It is the project's memory: decisions, reasons,
rejected alternatives, open loops and recent handoffs. The vault is the source of truth.
This copy is derived and may be stale: check `exported_at` and `vault_head` in MANIFEST.md.

## Read order, before any code work
1. `git pull` so this folder is current.
2. `projects/pokemon-dex-arena.md` (status, repo, last_decision, next_step).
3. `decisions/` for this project, including Why and Rejected alternatives.
4. `loops.md` and the newest file in `daily/`.
5. MANIFEST.md for what was and was not exported.

Then give a short briefing (max six bullets): current understanding, proposed next action,
blockers, cited paths with dates, and what is stale or unknown. Mark next actions as
proposals unless the task already authorises them.

## Write rules
- Write ONLY inside `docs/brain/handoffs/`. Everything else here is overwritten on the next export.
- One file per session: `handoffs/YYYY-MM-DD-<short-topic>.md`, with this frontmatter:
  `title`, `type: handoff`, `agent: emergent`, `updated: YYYY-MM-DD`, `repo_head: <git short sha>`.
- Record: what changed (paths), what was verified and how (commands, test names, evidence paths),
  blockers, and a separately labelled **Proposed next actions** section.
- A handoff is a proposal to the owner. It does not change project status, decisions or
  `next_step`. The owner reviews handoffs and ingests accepted ones into the vault.
- Do not copy secrets, tokens or personal details into handoffs.
- Never edit, delete or reorganise any other file in this folder.
