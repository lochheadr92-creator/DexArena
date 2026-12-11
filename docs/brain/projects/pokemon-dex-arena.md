---
title: Pokemon Dex Arena
type: project
permalink: projects/pokemon-dex-arena
updated: 2026-11-02
repo: C:/dev/DexArena
status: active
last_decision: decisions/manual/general/2026-11-02-active-project-continuity
next_step: Read PROJECT_STATE.md opening update and docs/original-creatures/batch-01/REVIEW.md
  before choosing the next original-roster increment
source_checked_at: '2026-11-05'
source_checked_by: Codex
---

## Current routing — source checked 5 November 2026

The owner requested a local GitHub clone, then original-creature implementation, and now consolidation into project state and Brain. The active local checkout is **`C:\dev\DexArena`**, origin `https://github.com/lochheadr92-creator/DexArena.git`. Observed branch **`possible-designs`**, HEAD **`bccbff725066b02bd919e095812b01e0190b9f72`**, with uncommitted original-roster work. Preserve that work.

**Owner-confirmed direction:** add a separate selectable roster of 150 original creatures while preserving the existing Pokémon game, saves and progress. The catalogue/data/headless-combat checkpoint exists; the full playable original roster is unfinished. All 600 production sprite/animation slots remain missing.

Read [[daily/2026-11-05-dexarena-project-state]] and [the canonical project-state record](C:/dev/DexArena/PROJECT_STATE.md). They preserve chat provenance, current architecture, draft status, the separate six-creature art exploration, tests and unresolved save defects. Fresh checks: 73 tests/nine suites pass, data audit passes, frozen legacy battle/six replay variants match; full original release audit fails explicitly.

This dated source check supersedes the **historical no-local-checkout statements below**. Earlier owner decisions and their evidence are preserved. The frontmatter `updated: 2026-11-02` remains the prior human-verification date; `source_checked_at` records this Codex inspection separately. No automated ingest or release certification is implied.

## Owner-confirmed starting point — 2026-11-02

**Active project, first version being built in Emergent.** The owner confirmed there is no local place for the source yet and that one will follow. `repo: none` means no authoritative local source checkout is mapped; it does not mean the project is inactive. See [[decisions/manual/general/2026-11-02-active-project-continuity]].

No local checkout or project URL has been supplied. Do not invent one from a similar folder name.

## Continuity and limits

- Current objective: first version in Emergent, as reported by the owner. Feature scope, release readiness, working URL, test evidence and detailed technical decisions remain unknown. No access to the Emergent build or export was available in this session.
- Current ingest: no authoritative source ingest is available. Retrieve this human note and relevant dated handoffs; state the missing source explicitly.
- Approved decision: retain this active project with unresolved local source, rather than mapping it to unrelated files. Owner provenance and limits: [[decisions/manual/general/2026-11-02-active-project-continuity]]. No implementation or release approval is implied.
- **Proposed next action:** when the Emergent export or connected project URL is available, inspect it, confirm project identity and authority, then update this mapping with a fresh checksum and record the first source-backed handoff. Do not download or publish anything based solely on this note.


## Later source checkpoint — inspected 6 November 2026

Read-only inspection of `C:/dev/DexArena` found branch `possible-designs`, HEAD `bccbff725066b02bd919e095812b01e0190b9f72`, with 21 modified/untracked status entries. The checkout and original-creature work were preserved.

The opening 5 November update in `PROJECT_STATE.md` supersedes that document's earlier all-assets-missing statement for the selected twelve creatures: it reports reviewed front/rear PNGs, six-frame GIFs, an animation gallery, a playable exhibition and 82 tests across 10 suites. Read `docs/original-creatures/batch-01/REVIEW.md` for the precise evidence and limits. These reported results were not rerun during this maintenance.

The other 138 creatures and the full roster release remain unfinished according to that checkpoint. Preserve the owner's separate selectable original roster and the existing Pokémon game, saves and progress. Local mapping is established; older Emergent-only routing in the historical roster is superseded. See [[daily/2026-11-06-knowledge-bank-repair]].


## Repo check — 6 November 2026 (Claude Code, read-only)

- A live `git ls-remote` shows GitHub has only `main` at `bccbff7`. Branch `possible-designs` and all original-creature work (21 dirty entries) exist **only uncommitted in `C:\dev\DexArena`**, so it is a single copy.
- New `docs/original-creatures/batch-02/` (2026-11-06 about 02:00) has six more species packaged with structural checks only (weirwhisk, dewlume, veilace, scorchant, spindriftel, wickit: 12 animations, 72 frames). Visual review is still pending. Two further source PNGs (clackindle, pipshore) are not yet packaged. `PROJECT_STATE.md` and `HANDOFF.md` do not mention batch-02 yet.
- No tests were rerun. Details and limits are in [[daily/2026-11-06-five-active-repos]].


## Original roster Lot 2 — 7 November 2026 (Claude Code)

**Owner request:** "pull current repo from github and work local designs into the game as the second lot of original creatures".

- **What GitHub held:** `main` was unchanged at `bccbff7`. The newest work was Emergent's branch `origin/conflict_071126_0041` (`c1aeca9`, 6 Nov 14:42 UTC, 11 commits). Its history is **unrelated** to `main` (no merge base); its root commit is `main`'s files plus mobile scaffolding. That branch already contains Emergent's own in-game **Original roster of 150 flat-vector creatures** (`frontend/src/content/original/`, IDs 10001+, roster toggle, separate save key `arenadex.save.original.v1`). This is a different lineage from the local `possible-designs` catalogue.
- **Where the work is:** a new worktree **`C:\dev\DexArena-lot2`**, local branch **`originals-lot-2`**, based on `origin/conflict_071126_0041`. The `possible-designs` checkout in `C:\dev\DexArena` was not modified (still 21 dirty entries). **Nothing is committed or pushed.**
- **What changed:** 20 local designs with finished art became Lot 2 (#151–#170) of the in-game Original roster. They are the Reedlet, Cindrick, Rillip, Dewlume and Wickit lines, plus Pipshore, Breakerbill, Bastilimp, Drakarn and Bathyridge. Design IDs 100001+ and move IDs 200001+ are kept, and Lot 1 data is untouched.
  - Clackindle and Pipshore were packaged in the worktree. The batch-02 structural check passes for 8 species, and Claude checked the frame strips by eye. This is not owner art approval.
  - Evolution links to designs without art were cut, so Breakerbill, Bastilimp and Drakarn are standalone starters for now. Heights and weights are provisional.
  - The roster now has a Lot 1 / Lot 2 filter, and the details sheet shows a Lot 2 description plus a "still being drawn" note.
  - Design data, sources and the packaging tools were copied to `docs/original-creatures/` and `frontend/scripts/`. The summary is in `docs/original-creatures/LOT-2.md`.
- **Verified 7 Nov:**
  - Jest: 87/87 in 9 suites. That is the 79-test baseline plus 8 new tests in `frontend/src/lib/__tests__/original-lot2.test.js`, including a headless Lot 2 vs Lot 1 battle.
  - `craco build`: compiled.
  - Headless Chrome on the dev server (port 3017): roster count 170, Lot 2 filter with 20 cards and no broken images, details sheet, and a full browser battle to the result screen, all with no console errors.
  - A 40-battle headless sample against the same Lot 1 opponents: Lot 2 won 24, BST-matched Lot 1 teams won 22. That is rough parity, not tuned balance; Lot 2's melee/dash move sets do poorly against Kiter rivals.
- **Not carried over:** the local `/designs` catalogue, the exhibition arena and the draft v3 replay format.
- **Proposed next actions (not authorised):**
  1. Owner review of the art and the Lot 2 rules.
  2. Commit on `originals-lot-2`, then decide how this unrelated-history branch should reach GitHub (its own branch, or replacing `main`). That is the owner's call.
  3. Draw the missing family members for a later lot.

- **Published 7 Nov (owner chose "own branch"):** Lot 2 is committed as `f8a2b6a` on `originals-lot-2` (204 files). It was pushed to GitHub as its own branch, and `git ls-remote` shows `refs/heads/originals-lot-2` at `f8a2b6af53d7fce1103d945396827bfe5181dea9`. `main` (`bccbff7`) and `conflict_071126_0041` (`c1aeca9`) are unchanged. The GitHub repo page answers HTTP 200 without login, so the repo and this branch are public. The `possible-designs` work in `C:\dev\DexArena` is still uncommitted locally, but its designs, art and docs are now preserved on this branch.


## GitHub pull + move-balance audit — 7 November 2026 (Claude Code)

**Owner requests:** pull the recent GitHub version into the local folder; assess melee/ranged equality of moves (water should throw water, fire spew fire); then, mid-task: effect moves and buffs seem non-existent; the first nine dex slots should be three-stage fire/water/grass lines, with the first three **moved, not retyped**, and replaced by a different grass line.

- **GitHub (live `git fetch`, 7 Nov):** `main` `bccbff7`; `conflict_071126_0041` now `4aa4ba6` (6 Nov 18:30 UTC; its only change since `c1aeca9` is one line of `.emergent/emergent.yml`); `originals-lot-2` `f8a2b6a`. `conflict_071126_0041` has **no merge base** with `main` (checked with `git merge-base`). It cannot be pulled into `possible-designs` as an ordinary merge, and 6 of its changed files overlap the 8 locally modified tracked files.
- **Where it is:** new worktree `C:\dev\DexArena-latest`, local branch `conflict_071126_0041` tracking origin, clean at `4aa4ba6`. `C:\dev\DexArena` (`possible-designs`, 21 dirty entries) was **not touched**. Nothing committed or pushed. This is a third checkout beside `C:\dev\DexArena-lot2`.
- **Findings, Lot 1 Original roster (150 creatures)** — static audit mirroring `game/moves.js`, plus 4,710 headless 1v1 battles (Pitch, abilities off, opponents within 12% BST, sides swapped; not full 6v6 games):
  - 105 creatures have no ranged damage move, 42 have no close-range one, **3 have both**. Role decides it: phys/bal/bulk (90) are all melee/dash; spec/util (35) are all projectile/area.
  - Ranged-only beat close-only **96.2%** of the time (n=1,831). All 48 creatures under a 30% win rate are close-only.
  - Same-type gaps: 14/26 water-primary lack a Tidal ranged move, 6/8 fire lack a Flame ranged move, 7/12 grass lack a Thorn one (e.g. Cindcub line, Rivpup line).
  - Status/buffs: `moves.json` has only 4 status moves (2 shield, 2 buff). Only Flame Bolt and Volt Bolt (20%) carry burn/paralysis. Burn/paralysis landed in 37 of 1,200 sampled battles (3%). The engine models only burn, paralysis, one x1.5 self-buff for 5 s and a 3 s shield.
- **Findings, legacy Gen I-IV roster** (static only, PokeAPI learnsets fetched; not simulated): 125/493 have no ranged move (Normal 37/80, Fighting 12/15, Ground 11/21), 45 have no close move. 11 water, 5 fire and 12 grass creatures have no own-type ranged move (e.g. Arcanine, Blaziken, Infernape, Sharpedo, Bulbasaur). Only 43/493 carry a shield/buff, because `buildMoveset` adds a status move only when fewer than 4 damaging moves exist.
- **First nine:** current dex 1-9 are water (Mossplod), fire (Cindcub), water (Rivpup). No three-stage grass line exists among the 19 in `creatures.json`. `catalogue.json` and `scripts/roster_blueprint.mjs` intended a grass line (Fernling) there but it never got art. Lot 2 on `originals-lot-2` has a complete three-stage grass line, Reedlet > Thimblereed > Sedgewarden (#151-153, pixel art). A retype of Mossplod to grass was tried and **reverted at the owner's instruction**; no edit for this item remains.
- **Verified:** the sim and audit ran on the current sources. `scripts/verify_original_roster.mjs` passed on the unmodified roster. Jest was not run as a suite. The analysis scripts lived in the session scratchpad and are not saved in any repo. Temporary test files and the `node_modules` junction were removed from `C:\dev\DexArena-latest`.
- **Proposed next actions (not authorised):** (1) swap the Reedlet line into dex 1-3 and move the Mossplod line (water, unchanged) to #151-153, on the `originals-lot-2` worktree; art styles differ (pixel vs flat vector). (2) Rebalance Lot 1 movesets so every creature gets at least one own-type ranged and one close option (the 90 close-only roles first). (3) Add real effect/buff moves for non-fire/electric types.


## Reedlet swap + move balance pass — 7 November 2026, later (Claude Code)

**Owner instructions in chat:** "Yes, swap Reedlet in" (answer to my question about moving Lot 2's Reedlet grass line to dex 1-3, the Mossplod line to move with its type unchanged) and "then perform balancing works". The owner had earlier rejected retyping Mossplod; that attempt was reverted.

- **Where:** worktree `C:\dev\DexArena-lot2`, branch `originals-lot-2` (HEAD still `f8a2b6a`). All changes are **uncommitted and unpushed**. `C:\dev\DexArena` (`possible-designs`) and `C:\dev\DexArena-latest` were not touched by this work.
- **Swap:** Reedlet / Thimblereed / Sedgewarden now hold dex and Variety order #1-#3; Mossplod / Mosshull / Bathyward (still water) hold #151-#153; the other 17 Lot 2 creatures stay #154-#170. Because the roster opens in Variety order (`displayOrder`), the Cindcub (fire) and Rivpup (water) lines were also moved to Variety #4-#9, so both the default and the Numeric view open with grass / fire / water three-stage lines.
- **Balance (data only, no engine or legacy change):** every one of the 170 creatures now has an own-type ranged and a close move by role (`frontend/scripts/balance-original-movesets.cjs`), 18 new Lot 2 shot/bloom moves, burn on fire moves and paralysis on electric/ice/poison/ghost moves with explicit chances, projectile accuracy 80 and area 75. Full method, tables and limits: `docs/original-creatures/BALANCE.md`.
- **Verified (7 Nov, this session):** Jest 96/96 in 10 suites (8 new tests in `original-balance.test.js`); `craco build` compiled; `scripts/verify_original_roster.mjs` PASS with its one existing Lot 1 warning (grass 13 vs 17); production build in the browser pane opens #001 Reedlet, #004 Cindcub, #007 Rivpup. Sim, 4,066 seeded 1v1 battles on the same sample: kiter vs brawler win rate 94%/6% to 49%/51%, per-creature spread 25.4 to 13.9 points, creatures under 30% win rate 49 to 15, median fight 30.5 s to 30.4 s, battles with burn/paralysis 2.9% to 39.2%.
- **Limits:** 1v1 on Pitch, abilities off, no rival archetypes, not 6v6. Remaining type/role skews are listed in BALANCE.md. Buffs fire mostly once before contact because of `game/ai.js`; not changed (it would alter legacy battles). Saved Original replays that include moved or re-tuned creatures will play differently now.
- **Proposed next actions (not authorised):** (1) commit and push the work on `originals-lot-2` (owner's call); (2) a gated AI change so buffs are re-cast in combat; (3) stat adjustments for the fast / speed roles; (4) decide whether `C:\dev\DexArena-latest` is kept.

- **Published 7 Nov (owner answered "Commit and push"):** the swap and balance pass are committed as `0a9217f` on `originals-lot-2` (14 files) and pushed; `git ls-remote --heads origin` shows `refs/heads/originals-lot-2` at `0a9217f1b2abd4aecf7e513ed354e4c2b4c1edd8`, with `main` (`bccbff7`) and `conflict_071126_0041` (`4aa4ba6`) unchanged. `C:\dev\DexArena-lot2` is clean and in sync with origin. The repo and branch are public (see the earlier Lot 2 note). `C:\dev\DexArena-latest` is still present and not decided.
