---
title: 2026-11-05 DexArena project state
type: daily
permalink: daily/2026-11-05-dexarena-project-state
updated: 2026-11-05
source_checked_by: Codex
---

# DexArena project knowledge consolidation

Owner request: gather current chat knowledge and other DexArena information, store it in project state, and make a Brain note. This record is source-checked by Codex; the owner has not separately reviewed every technical claim.

## Current project routing

- Project: [[projects/pokemon-dex-arena]], also known as Arena Dex / DexArena.
- Active local checkout: `C:\dev\DexArena`.
- Configured origin: `https://github.com/lochheadr92-creator/DexArena.git`.
- Observed branch: `possible-designs`.
- Observed HEAD: `bccbff725066b02bd919e095812b01e0190b9f72`.
- Working tree contains uncommitted original-creature code, data, tests and art documentation. Preserve it. This task added documentation and evidence records, with no code changes, commit or push.
- [Canonical project state](C:/dev/DexArena/PROJECT_STATE.md), [handoff](C:/dev/DexArena/HANDOFF.md), [source index](C:/dev/DexArena/docs/project-state/SOURCES.md), [saved chat excerpts](C:/dev/DexArena/docs/project-state/2026-11-05-chat-excerpts.md).

The 2 November `repo: none` starting point and the early Claude assessment's “no local checkout” statement are historical. The owner subsequently requested the clone, directed implementation on a new branch, and asked for this consolidation in the current project. No automated ingest was run; no `projects/_auto/pokemon-dex-arena.md` was found at capture.

## Owner-confirmed scope and provenance

In **Assess DexArena locally** (`01a1a7b1-78a1-7b63-8ac2-fd2045ff8803`), the owner requested a local clone and assessment, then a prompt for 150 original animal-inspired creatures with unique names/appearances, similar supported mechanics, proportional types/rarities and comparable sprite quality. The owner explicitly answered: **“Add a separate original roster and preserve the existing game.”**

In **Create a new branch called "possible designs " and begin designing and implementing** (`01a1a824-5ddb-70f3-b73a-1c787271b42e`), the owner attached the brief and authorized beginning implementation. The branch name was normalized to `possible-designs`.

The [preserved complete brief](C:/dev/DexArena/docs/project-state/evidence/DexArena-150-Original-Creatures-Emergent-Prompt.md) calls for exactly 150 species including evolution stages; four finished assets per species (front/back stills and genuine animated front/back); separate roster/team/progression/daily paths; old saves/replays preserved; supported abilities and six move shapes; full browser and compatibility verification. Internal quality checkpoints do not add an owner approval gate.

Earlier replacement, small-roster, flipped-front and SVG proposals in [[daily/2026-11-05-dex-arena-ip-assessment]] are not the current accepted implementation scope. No final art acceptance, release approval, history rewrite or publication was established.

## Current implementation

The legacy game is a frontend-only React/CRACO mobile-first real-time 1v1 autobattler with six-creature teams, 493 Gen I–IV Pokémon, 17 Gen IV types, four terrains, six trainer archetypes, fixed 60 Hz seeded combat, evolution/unlocks/items, abilities/weather, six-stage gauntlets, daily challenges, presets and replay gallery. Progress is in localStorage and data in IndexedDB; the Python backend is unused scaffold.

The original branch has a separate `/designs` catalogue outside GameProvider, 150 draft species, 104 moves and 25 original ability labels. Distribution is 82 single / 68 dual type, 71 starters, 139 ordinary / 8 legendary / 3 mythical. Rounded type targets match the reference. Data loading, headless combat and versioned original replay groundwork exist; original rendered battles reject unfinished art.

Species IDs are `100001–100150`; move IDs begin `200001`. Original replay development format is v3, content `originals` version 1. Legacy v1/v2 are retained. The actual selectable gameplay roster, isolated original saves/progression, full feature routing and sprite integration are unfinished.

All **600 production asset slots are missing** and **150 species await visual review**. The twelve-design study is opaque concept artwork, not production sprites or animation. Stats are preliminary; distribution matching and smoke samples do not establish balance.

Read [original implementation checkpoint](C:/dev/DexArena/docs/original-creatures/IMPLEMENTATION.md), [catalogue](C:/dev/DexArena/docs/original-creatures/CATALOGUE.md), [distribution](C:/dev/DexArena/docs/original-creatures/DISTRIBUTION.md), and [art direction](C:/dev/DexArena/docs/original-creatures/ART-DIRECTION.md).

## Separate art exploration

The Claude note, local PDF and five retrieved ChatGPT chats preserve Mossplod → Mosshull → Bathyward, plus Fernokka, Musquawk and Rapparition. These are not automatically members of the current 150-species draft.

The owner asked for fluid slight sprite motion, movement suitable for the battlefield, removal of Musquawk's branch and removal of Rapparition's log. Historical reviews call for stockier Fernokka legs, true rear views and planted idle loops. The engine currently loops one animation per facing; idle/move/attack animation states remain a proposal.

The three-page local **DexArena Original Creatures.pdf** contains additional draft tardigrade stats (BST 300/408/525), ability/evolution proposals and an account of split three-frame tardigrade loops. These are source-author claims, not newly verified integration or accepted final artwork. Original files remain in `C:\Users\RJLoc\OneDrive\Pictures\Dex Arena`; 21 files were inventoried with hashes and image headers. The two ZIP deliveries mentioned by Claude were not recovered.

## Verification and open defects

Fresh checks on 5 November during consolidation:

- Full Jest: **73 tests, nine suites passed**.
- Original data/plan audit: **PASS**, 150 species, 104 moves, 71 starters.
- Frozen legacy battle/replay baseline: **PASS**, NPC winner at tick 11863, hash `cdccecff`, six replay variants match.
- Full original release audit: **FAIL**, expected and retained—600 missing assets, 150 unreviewed species, remaining decoder/integration acceptance checks incomplete.

Prior local assessment: 58 tests/seven suites and build passed; 493-card load, six-creature team persistence, 390×844 layout and sampled battle/replay checks passed. Prior original implementation reports 73 tests and build passed, 72 ordinary draft battles plus 25 all-species fixtures with no timeouts. Those browser/build/sample results were not rerun during this consolidation.

Open problems from the assessment remain represented in inspected code:

1. `speciesWins: null` passes weak save validation and can blank the detail UI; earlier browser reproduction is retained.
2. Failed localStorage writes are swallowed, so visible progress may not persist.
3. Google Fonts/Emergent/PostHog requests conflict with the legacy SPEC host restriction.
4. No committed dependency lockfile or CI workflow; placeholder root README and a hardcoded `/app/frontend` verification script.
5. Slow first load in the sampled development run; real production/phone performance is unproven.

## Proposed continuation

Continue the approved original-roster brief from the real branch state: representative production art/animation first, then remaining assets and full playable integration/acceptance. Treat save validation/write-error repair as a separate high-priority need. Preserve existing dirty work, stable identities, deterministic rules and legacy saves/replays. No automatic merge of the six exploratory species or global balance retuning.

## Retrieval limits

Eight relevant chats were read and saved: three Codex/imported and five ChatGPT. Codex discovery exhausted 214 active and four archived listings; ChatGPT discovery covered 600 recent active listings and returned no archived entries. This is bounded selection, not every-message search or full account coverage. Five ChatGPT reads returned user text only, without assistant/media attachments. No live Emergent conversation or private Claude canvas was retrieved. The local PDF and Brain note supply the Claude art history. See the source index for exact IDs, paths and SHA-256 provenance.

## Record validation

The final preservation check found all 256 pre-existing repository files unchanged, and all 32 local links in the three main project records resolve. `git diff --check` passed. Brain's whole-vault frontmatter checker reported six existing issues in two unrelated Living World notes and no DexArena issues; those other notes were left untouched. Whole-vault validation is not claimed passed. The prior human-verification date in the project note was retained separately from this Codex source-check date.
