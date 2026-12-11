---
title: Active projects and continuity routing
type: decision
permalink: decisions/manual/general/2026-11-02-active-project-continuity
updated: 2026-11-02
project: general
source_path: vault
source_sha256: none
---

## Decision

Owner confirmation on 2026-11-02: current active simulation work is Living World Integrate and its sibling/sister branch family. Other active projects: Aetherion Reserve, Null Descent, Pokemon Dex Arena. Null Descent and Dex Arena are being built for their first versions in Emergent; neither has an authoritative local source checkout yet.

Use [[projects/claude-living-world]] for the active simulation family and identify the exact task worktree. Retain the older [[projects/living-world]] mapping for history. Simulation 3 and Simulation Sandbox are excluded from the current active simulation roster. Do not delete their records or infer that all sibling branches are active assignments.

## Why

The owner explicitly corrected which projects should receive useful continuity. Recording that correction prevents agents resuming an older clone or an inactive simulation project. This operational reason follows from the routing problem; the owner's broader personal reasons for the portfolio choices were not stated.

## Rejected alternatives

- Using Simulation 3 / Simulation Sandbox as active simulation priorities: superseded by the owner's explicit correction.
- Treating C:\dev\living-world as the active family anchor: retain its history but route current work to the confirmed Integrate family.
- Treating the empty Null Descent Git folder as the Emergent source, or inventing a Dex Arena checkout: contradicted by the owner's source-location clarification.
- Combining sibling branch features or choosing one integrated product baseline: not authorised by this roster decision.

## Approval provenance

Exact owner messages are retained at `tools/workflow-completion-20261102/owner-active-projects.txt`. This approves active-project routing and starting notes. It does not approve code changes, merges, releases, passing tests, a particular next engineering task, or deeper scheduled ingest scanning.

## Reversible

Yes. The owner can change priorities or mappings. Use a dated superseding decision and checksum-guarded note edits, preserving the earlier evidence. Nested-worktree mapping is a human continuity exception only; ingest coverage remains unchanged.


## Later changes (pointer added by the 2026-11-07 audit)

No dated superseding decision exists yet. Two statements above have since changed: the Pokemon Dex Arena routing row now names `C:\dev\DexArena` (README *Active project routing*, rewritten during the 6 November repair; see [[projects/pokemon-dex-arena]]), and ingest coverage now includes exact mapped nested worktrees ([[decisions/manual/general/2026-11-06-knowledge-bank-repair]]). Owner confirmation of the DexArena mapping, and of the newer `C:\dev\DexArena-lot2` worktree, is not recorded.