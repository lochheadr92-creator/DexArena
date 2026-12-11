# DexArena — current project state

**Later implementation checkpoint (5 November):** the selected twelve now have
reviewed front/rear PNGs and six-frame GIFs, an animation gallery and a playable
exhibition. 82 tests / 10 suites pass. See
[the batch review](docs/original-creatures/batch-01/REVIEW.md) for current paths,
evidence and limits. The consolidation below is retained as its earlier snapshot;
its all-600-assets-missing and browser-unavailable statements are superseded for
this batch. The other 138 creatures and complete roster release remain unfinished.

Recorded 5 November 2026 (Australia/Brisbane). This is the continuation entry point for this checkout. It consolidates inspected source, available DexArena chat text, the local assessment, original-creature design work, and Brain records. It is not a release certificate or a complete account-history export.

## Start here

- **Active local repository:** `C:\dev\DexArena`.
- **Origin:** `https://github.com/lochheadr92-creator/DexArena.git`.
- **Inspected branch:** `possible-designs`.
- **Inspected HEAD:** `bccbff725066b02bd919e095812b01e0190b9f72` (commit timestamp 4 November 2026, 17:51:57 UTC).
- **Working tree:** seven modified tracked frontend files plus substantial untracked original-creature work. The design work is not committed. This consolidation adds documentation only; no commit, push, branch switch, reset, or implementation change was made.
- **Product direction confirmed by owner:** add a separate selectable roster of 150 original creatures and preserve the existing Pokémon game, saves and progress. Do not silently replace the legacy roster.
- **Current result:** the legacy browser game exists; the original roster is a design/data and headless-combat checkpoint. It is not yet a complete playable roster. All 600 production asset slots remain missing, and all 150 species await visual acceptance.
- **Brain entry:** [Pokemon Dex Arena](C:/dev/brain/projects/pokemon-dex-arena.md). [Dated consolidation](C:/dev/brain/daily/2026-11-05-dexarena-project-state.md).

The owner's current request was to gather the available knowledge and save project state plus a Brain note. It did not request another implementation increment. Previous implementation authorization is recorded below for continuity, not treated as a command to start new work during this documentation task.

## Sources and authority

1. Current owner instructions and explicit owner decisions in retrieved chats govern scope.
2. Current source and executable checks establish implementation facts.
3. [The owner-confirmed 150-creature brief](docs/project-state/evidence/DexArena-150-Original-Creatures-Emergent-Prompt.md) defines the original-roster deliverable. Its current copy includes the later explicit separate-roster confirmation.
4. [SPEC.md](SPEC.md), [memory/PRD.md](memory/PRD.md), [memory/learnings.md](memory/learnings.md), and [design_guidelines.json](design_guidelines.json) describe the legacy game and historical decisions. Read later amendments before applying early phase restrictions.
5. [Original-roster checkpoint](docs/original-creatures/IMPLEMENTATION.md), [catalogue](docs/original-creatures/CATALOGUE.md), [distribution](docs/original-creatures/DISTRIBUTION.md), and [art direction](docs/original-creatures/ART-DIRECTION.md) describe the existing draft.
6. [Retrieved chat excerpts](docs/project-state/2026-11-05-chat-excerpts.md), [source index and coverage](docs/project-state/SOURCES.md), and [capture verification](docs/project-state/2026-11-05-verification.md) preserve provenance and limits.

No repository-local or nested `AGENTS.md` was found during inspection. The owner supplied the applicable engineering instructions in chat. Preserve unrelated work; inspect current branch/status and applicable instructions again before editing. Do not commit unless subsequently requested or required by an applicable workflow.

## Product and existing gameplay

DexArena, also called **Arena Dex** and **Pokemon Dex Arena**, is a mobile-first, frontend-only, real-time 1v1 creature auto-battler. Each side brings six creatures, with one active at a time. The player selects a team, terrain and rival difficulty, watches autonomous movement/combat, and controls switching and replacement choices. NPC teams are hidden until creatures are sent out.

The legacy roster contains species 1–493 (Generations I–IV), normalized from PokéAPI with Gen IV typing and non-hidden abilities. It uses 17 types, without Fairy. The proposed 1–251 restriction in an old SPEC section was **not adopted**. There are 232 initial starters and 35 sealed rare species in the captured reference (26 legendary and 9 mythical). Base non-sealed forms are starters; baby forms and their immediate next forms are available.

Existing systems represented in source:

| System | Existing behaviour / ownership |
|---|---|
| Roster | Search, generation/type/availability/ability filters, detail sheets, stats, family navigation, move and ability selection; `pages/RosterPage.jsx`, `components/CreatureDetailSheet.jsx` |
| Battles | Seeded 60 Hz fixed-step simulation, level-50 neutral stats, four-move loadouts, 1×/2×/4× speed, pause, manual switch, forced replacement and Auto pick; `game/` |
| Terrains | Pitch, Shoreline, Cavern, Snowfield; 16×28 grids in a 9:16 arena, type/tile effects, walls/pillars/ice; `game/config/terrains.json`, `modifiers.json` |
| Trainer AI | Brawler, Wall, Kiter, Tactician, Specialist, Champion; shared creature AI, archetype parameters, rival levels 1–6 and expanded pools at higher levels |
| Progression | Team species-win credit on player wins; direct-pre-evolution thresholds 3/5 for stage 2/3; one Seal Key per ten total wins; `lib/progression.js`, `unlocks.js` |
| Bonus credit | Separate +1 direct-KO and +1 entered-and-standing credits for the winning player side. Raw wins and win rate stay separate. Current duplicate guard stores the last credited battle ID; this is not a general historical deduplication ledger |
| Items | Evolution item inventory, drops and in-battle evolution preserving relevant battle state; 12 custom species mappings plus the legacy item catalogue; `lib/items.js`, `game/config/items.json` |
| Gauntlet | Six trainers, first five archetypes in seeded nonrepeating order and Champion last; HP/faints carry; last 20 run records; `lib/gauntlet.js` |
| Abilities/weather | 126 legacy ability identities in the reference, 75 implemented definitions; choice of supported abilities, entry/contact/offense/defense/status/weather effects. Legend Shoreline opens in rain; Legend Snowfield opens in hail |
| Daily challenge | UTC-based seeded rival/terrain/archetype; retry battle RNG varies while challenge stays fixed; score, attempts, best result, 60-day personal history and streak/month summaries; this is device-local, not an online global leaderboard |
| Presets | Up to five named six-creature teams including ability choices; load, overwrite, rename, delete |
| Replays | Share links and gallery of up to 20 records; read-only replay playback with no progression credit; legacy v1/v2 plus draft original-content v3 support described below |
| Graphics | Canvas sprites, lazy GIF decoding, typed move effects, ability banners, weather overlays, low/high/ultra quality, adaptive downgrade and reduced-motion support |

The engine has a 10-second Wall patience rule, a damage ramp after 300 seconds and a 600-second battle time limit. Those are existing rules, not evidence that all combinations are balanced or never stall. Historical follow-ups include no-attack Wall matchups reaching the time limit, status moves being uncommon in default legacy loadouts, right-edge control overlap, full offline sprite caching and roster virtualization. The PRD's ideas list repeats daily history and replay gallery even though later sections describe their implementation; do not implement them again from that stale list.

## Architecture and persistence

The frontend uses React 19, Create React App 5 with CRACO, React Router, Tailwind/Radix components and canvas rendering. `backend/server.py` is a FastAPI/MongoDB scaffold that the PRD explicitly says is unused by this game. No backend or game API key is required to run the existing frontend.

Data flow: PokéAPI → `lib/pokeapi.js` normalization → `lib/dex.js` / IndexedDB → `context/GameContext.jsx` → roster/team choices → `game/prebattle.js` → battle state and fixed-step simulation → result/progression → local save. Rendering consumes state/events independently of simulation. Replays encode battle inputs/data needed to reproduce the run.

| Concern | Owning paths / current version |
|---|---|
| Creature and move retrieval | `frontend/src/lib/pokeapi.js`, `lib/dex.js`, `game/moveData.js` |
| Main rule configuration | `frontend/src/game/config/` (types, terrains, modifiers, moves, archetypes, difficulty, abilities, engine numbers, visuals) |
| Simulation | `game/state.js`, `step.js`, `ai.js`, `physics.js`, `combat.js`, `damage.js`, `abilities.js` |
| Rendering | `game/render/`, `components/battle/`; `sprites.js` uses gifuct-js |
| Save | `lib/save.js`, key `arenadex.save.v1`, save version 1; normalization/export/import via existing UI |
| Cache | `lib/idb.js`, IndexedDB `arenadex-cache`, database version 2; creature **record** schema 5; 30-day creature TTL. These are different version numbers |
| Replay | `lib/replay.js`; v1 disables abilities, v2 includes abilities/weather, draft v3 identifies original content |
| UI routes | `/`, `/arena`, `/gauntlet`, `/save`, `/battle`, `/replay`; new `/designs` runs outside `GameProvider` |

Preserve deterministic RNG, fixed tick order, rule ownership, render-only visual randomness, and old save/replay interpretation. Current damage scale is 0.12 and damaging cooldown bounds are 1.5–6 seconds, with 8-second status cooldowns. Do not restore preliminary values from earlier SPEC prose without a deliberate rule change.

Move names and effect text participate in mechanical classification (`game/moves.js`, `config/shapeMapping.json`). A renamed move can change shape or supported status unless validated. Original ability display labels must retain stable mechanic IDs. Sprite front/back animation is currently one continuous loop per facing; separate idle/move/attack states were only proposed in art discussions.

## Owner decisions and chronology

- **2 November:** Brain recorded this as an active Emergent project without an authoritative local checkout. That was a historical starting point, now superseded by the local clone and owner-directed design work.
- **Earlier feature prompt:** the owner asked for KO/standing bonus credit and more representative move/ability visuals. The retrieved prompt separated those tasks. Current source and later SPEC/PRD sections contain both; the prompt is not evidence they remain unimplemented.
- **5 November — local assessment:** in chat `01a1a7b1-78a1-7b63-8ac2-fd2045ff8803`, the owner requested cloning DexArena from their GitHub into `C:/dev` and assessing it. The assessment cloned this repository, installed dependencies and exercised the legacy game.
- **5 November — original creature brief:** the owner requested 150 original animal-inspired species with unique names/appearances, similar supported abilities/moves/types, proportional type/rarity distribution and comparable sprite quality. The generated brief counts evolution stages within the 150 and requires complete front/back stills and genuine animation.
- **5 November — branch and initial implementation:** in chat `01a1a824-5ddb-70f3-b73a-1c787271b42e`, the owner attached the brief and instructed “Create a new branch called \"possible designs \" and begin designing and implementing”. The branch became `possible-designs` because Git branch names cannot contain spaces.
- **5 November — explicit roster choice:** the owner answered “Add a separate original roster and preserve the existing game”. The source brief was updated accordingly. This supersedes earlier replacement proposals and is not merely an agent assumption.
- **Separate art exploration:** six named creatures, vector concepts, generated fronts/turnarounds and GIFs were discussed in Claude and ChatGPT. These are related exploratory assets, not automatically members of the implemented 150-species roster.

The brief authorizes an internal twelve-species quality checkpoint and continued production when checks pass; it does not require a new owner approval for every art batch. None of the records establishes a final art acceptance, a finished roster release, a history rewrite or a published build.

## Original-roster work currently present

The branch contains:

- `frontend/src/content/originals/`: authored family concepts, generated roster/moves/ability labels, asset manifest, distribution and audit code.
- A searchable `/designs` catalogue of 150 records, with type, rarity and role filters, animal/habitat/name search, stats, loadouts and family navigation.
- 104 original moves, 25 original ability presentation labels mapped to supported mechanics.
- Stable draft species IDs `100001–100150`; move IDs begin at `200001`; display numbers remain `001–150`. Keep identity/order stable. Do not hand-edit generated roster JSON; `families.txt` and the generator own it.
- Local original-move lookup before network/cache paths. Unknown reserved IDs and invalid original loadouts fail.
- Headless original battle preparation, mixed-roster rejection, and rejection of rendered original battles while required art is unfinished.
- Development replay v3 tagged with `{rosterId:"originals", version:1}`. Unknown versions, foreign IDs and invalid loadouts are rejected. This does not establish fully integrated browser replay selection or original saves.
- Scripts for reference capture, roster generation/audit, frozen legacy regression and original battle sampling.

Distribution: **82 single-type / 68 dual-type / 71 starters / 79 initially locked / 139 ordinary / 8 legendary / 3 mythical**. All rounded type occurrence targets match the captured 493-species reference. There are 18 three-stage families, 34 two-stage families, five additional branching evolutions and 23 standalone species including rare species. Dual types count in both type totals.

Balance remains preliminary: middle-stage BST mean 401.7 versus reference 383.4; ordinary standalone mean 449.1 versus 432.1; mythical mean 626.7 versus 600 with only three originals. Ordinary totals cap at 600; rare totals cap at 680. Successful battle samples do not establish competitive balance or every loadout's quality.

The first representative study covers Reedlet → Thimblereed → Sedgewarden, Cindrick, Hearthorn, Rillip, Prismantis, Voltrivet, Breakerbill, Bastilimp, Drakarn and Bathyridge. Its single 1536×1024 opaque image is `frontend/public/originals/design/representative-study-v1.png`. It is not split production art and has no animation.

The draft art specification calls for 96×96 transparent pixel assets, readable at 48×48; upper-left lighting, crisp outlined clusters, about 12–24 colours, anchor `(48,86)`, distinct three-quarter front/rear anatomy, and approximately six real frames per facing at 140 ms/frame. Final reserved paths are `/originals/v1/<slug>/front.png`, `back.png`, `front.gif`, `back.gif`. A mirrored front is not a rear view; whole-image bouncing is not genuine anatomy motion.

### Remaining original-roster deliverables

1. Complete and inspect the representative twelve-species sprite/animation sets, then produce the remaining species in batches. All 600 required asset slots are currently absent.
2. Implement the actual roster selector and isolated original progression/save namespaces, original labels throughout battle UI, versioned sprite caches, original daily/gauntlet/preset/item/evolution and export/import routing.
3. Finish the release validator's asset decoding/transparency/frame/timing checks. Its current unconditional incomplete-release error is intentional and means it cannot certify completion even if asset paths are filled.
4. Deliver labelled front/back contact sheets, nearest-neighbour previews and animation gallery; inspect every species and animation.
5. Run the complete browser, legacy-compatibility, progression and multi-seed acceptance matrix from the brief. No 360px original-roster browser acceptance was established.

## Separate six-creature art archive

Sources: [Brain's Claude art assessment](C:/dev/brain/daily/2026-11-05-dex-arena-ip-assessment.md), [local three-page PDF](C:/Users/RJLoc/OneDrive/Pictures/Dex%20Arena/DexArena%20Original%20Creatures.pdf), retrieved ChatGPT prompts, and the [local art-file inventory](docs/project-state/evidence/art-file-inventory.json). The PDF's text is also [preserved locally](docs/project-state/evidence/DexArena-Original-Creatures-pdf-text.txt). These are historical author reviews, not fresh visual approval by this consolidation.

| Creature | Type / concept | Recorded concerns and direction |
|---|---|---|
| Mossplod | Water; mossy tardigrade, first stage | Plain tube mouth with stylets; avoid pig snout and final-form porthole; small moss tufts preferred over one large mound |
| Mosshull | Water; plated tardigrade, middle stage | Segmented arched plates, rivets and moss seams, not a turtle dome |
| Bathyward | Water/Steel; final tardigrade/diving bell | Riveted hull, brass mouth porthole, vent and steel boots; source animation clip cuts the vent top |
| Fernokka | Grass/Dark; okapi grazer | Plain ossicones, fern stripes, no head plants/antlers; stockier shorter legs improve 48px readability; regenerate true rear view |
| Musquawk | Poison/Flying; hoatzin | Plum body, crest, glowing crop; owner requested branch removal; needs true rear and a planted idle rather than constant takeoff/hop |
| Rapparition | Ghost/Bug; aye-aye spirit | Side-swept ears, long tapping finger, mist tail and floating grubs; owner requested log removal; looping tap is an idle candidate, front only in animated review |

The three-page PDF adds draft stats (HP/Atk/Def/SpA/SpD/Spe): Mossplod `60/42/68/45/60/25` (300), Mosshull `78/60/95/60/82/33` (408), Bathyward `95/85/130/80/100/35` (525). It proposes Husk Curl as the survive-at-1-HP mechanic for the first two, Pressure Hull as 25% reduction of super-effective hits for Bathyward, and 3/5-win evolution thresholds. These are exploratory values, not installed data for the 150-species draft.

Claude's note records transparent 96px stills and 512px fronts, then four 64px animated cutouts with 192px previews (12 frames, 110 ms), decoded with gifuct-js 2.1.2 but not run in-game. The later PDF also reports splitting the tardigrade clip into three-frame hold/shift/blink idles. That split is not independently verified here. Tracing to SVG was rejected in the earlier investigation because it produced large files without useful separate animation parts.

The retrieved ChatGPT prompts explicitly ask for slight but fluid Gen-IV-like sprite motion, then movement appropriate to traversing the battlefield. The live engine's continuous loop constrains how walking/hopping art behaves while stationary. Do not silently add a new animation state machine from that preference alone.

There are **21 files** in `C:\Users\RJLoc\OneDrive\Pictures\Dex Arena` at capture: PNG/GIF source media and the PDF, including some named copies. Their sizes, dimensions/frame counts where applicable and SHA-256 hashes are inventoried. No media was altered. The previous `dexarena-batch1-sprites.zip` and `dexarena-animated-sprites.zip` are reported deliveries in Brain; this session did not locate or recover those ZIPs. The private Claude design canvas is a source pointer, not inspected live. Name searches reported in those documents do not establish legal clearance or current uniqueness.

## Verification and unresolved defects

Fresh checks during this consolidation, on the dirty `possible-designs` worktree:

| Check | Result |
|---|---|
| Full current Jest suite | **73 tests / 9 suites passed** |
| `node scripts/verify-original-roster.cjs --plan` | **PASS**, 150 species, 104 moves, 71 starters, no data errors |
| `node scripts/legacy-baseline.cjs` | **PASS**, frozen legacy result and six replay variants match; NPC wins at tick 11863, hash `cdccecff` |
| `node scripts/verify-original-roster.cjs` | **FAIL as expected**, 600 missing assets, 150 species not visually reviewed, remaining release checks incomplete |

Earlier evidence, retained with its scope:

- Local legacy assessment: 58 tests/7 suites and build passed; 493 cards loaded, six-creature team survived reload, no page overflow at 390×844, sampled live battle and deterministic smoke/replay checks passed. Cold load was about 57 seconds in that development-browser run, not a universal performance benchmark.
- Original implementation checkpoint: 73 tests/9 suites and production build passed; 72 ordinary drafts across three seeds, four terrains and six archetypes completed with no timeouts, plus 25 fixed all-species fixtures. The ordinary sample used 46 species; the fixtures covered all 150 by deliberately bypassing progression. Shield/buff use was observed. These samples were not rerun during consolidation.
- Original UI was tested in jsdom with network prohibited and legacy save bytes preserved. Browser inspection for that earlier checkpoint was blocked by the then-current tool setting. Do not convert that historical limitation into a claim that browser use is still disabled today.
- Historical seed-9001 results in old documents use different teams/data/rival levels and hashes. Use the frozen fixture for current regression; do not compare unlike seed-only results.

Open assessment findings, still represented in inspected source:

1. **Malformed save import:** `validateSave` accepts `speciesWins: null` because `typeof null` is `object`; normalization retains it; `speciesCredit` indexes it. The earlier actual import/detail flow blanked the app. No fix exists in this branch's diff.
2. **Silent storage-write failure:** `persistSave` catches `localStorage.setItem` errors and returns updated state anyway. The prior diagnostic simulated quota failure; no current fix is present.
3. **Network-policy discrepancy:** legacy SPEC limits hosts to PokéAPI/sprites, while the shipped page includes Google Fonts, Emergent script and PostHog. The earlier assessment observed those hosts. This is a specification/implementation conflict, not evidence of a data breach.
4. **Reproducibility gaps:** no committed dependency lockfile or GitHub Actions workflow; root README is a placeholder; `scripts/verify_type_chart.py` assumes `/app/frontend`. Installed dependencies and one successful build do not guarantee repeatable future resolution.
5. **Loading/performance:** production cold/warm loading and real phone performance remain unverified.

These are recorded findings, not fixes made by this task. Full release readiness, every ability/item/terrain interaction, complete original UI integration, artistic quality, long-session stability and exhaustive save/replay validation remain unproven.

## Local commands and continuation

Installed assessment environment: Node 24.19.0 and Yarn 1.22.22. The initial install needed Node's system CA support; TLS verification was not disabled. No lockfile was created. Recheck the environment before reinstalling dependencies.

```powershell
Set-Location -LiteralPath 'C:\dev\DexArena'
git status --short
git branch --show-current
git rev-parse HEAD
git diff --stat
Set-Location -LiteralPath 'C:\dev\DexArena\frontend'
$env:CI='true'
yarn test --watchAll=false --runInBand
yarn verify:original-plan
yarn verify:legacy-baseline
yarn build
yarn start
```

`yarn design:originals` regenerates draft data/reports and is a write operation. `yarn sample:original-battles` writes sampling evidence. `yarn verify:original-roster` currently fails by design while the release is incomplete. Read those scripts before running them; do not erase adverse findings or overwrite the baseline to make checks pass.

Earlier preview addresses were `http://127.0.0.1:3137` (legacy assessment) and `http://127.0.0.1:3100/designs` (design checkpoint). They are historical process addresses; this consolidation did not confirm that either process is still running. `/designs` on a freshly started frontend is the catalogue route.

**Proposed continuation:** preserve the draft and resolve the current art-production requirements in the original brief. Save validation/write-error repair is a separately identified high-priority engineering need. Do not merge the six exploratory designs into the stable 150 IDs, invent a house-style acceptance, change global battle balance, rewrite repository history or publish anything solely because this summary exists.
