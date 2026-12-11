---
title: Knowledge bank repair scope 6 November 2026
type: decision
permalink: decisions/manual/general/2026-11-06-knowledge-bank-repair
project: general
updated: 2026-11-06
source_path: vault
source_sha256: none
---

## Decision

Apply the owner's requested Brain fixes: repair the Null Descent mapping collision, include exact mapped nested Git repositories/worktrees under C:/dev, label truncated handoffs, repair malformed notes, reconcile current source-backed summaries, and verify retrieval and the dashboard. No recursive discovery of unmapped nested sources, game-code changes, runtime promotion, commits or publication are included.

The external Null Descent project retains repo: none. A distinct local-placeholder inventory note maps its empty Git directory. After a mapped replacement snapshot is written, ingest may archive the obsolete locked auto snapshot to _archive/projects/_auto, verify its hash and remove it from the active index; an archive failure retains the old file. Collision checks otherwise remain intact.

## Why

The prior collision stopped scheduled ingest before writes, leaving snapshots dated 1 November. Explicit mapped paths close the active integration-worktree gap without claiming coverage of every sibling. Separate placeholder identity prevents an empty folder being mistaken for the externally built game.

## Rejected alternatives

- Map the external game directly to the empty placeholder: contradicts the owner's recorded source boundary.
- Suppress collision checks or unknown mappings: hides ambiguity and can overwrite unrelated snapshots.
- Recursively ingest every nested repository and all chat history: exceeds the bounded source coverage and does not establish semantic review.
- Treat old test reports or an updated ingest timestamp as a fresh game verification: unsupported.

## Authority and limits

Owner instruction in this Codex chat on 6 November 2026: "apply all required fixs", following the Brain completeness assessment. The owner authorised the repair objective; the specific bounded implementation choices above are the agent's decisions within it, not separately quoted owner design choices. Existing project scopes and human verification dates remain preserved. Remaining source and mapping gaps are recorded in [[daily/2026-11-06-knowledge-bank-repair]].

## Reversible

yes. Human-note originals are hash-verified under _archive/maintenance/2026-11-06-knowledge-bank-repair. Ingest remains read-only toward project repositories. Auto snapshots can be regenerated; retired snapshots remain archived. No commit or remote publication was requested.