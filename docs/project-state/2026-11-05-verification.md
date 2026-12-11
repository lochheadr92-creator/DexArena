# Project-state consolidation verification — 5 November 2026

Timezone: Australia/Brisbane. Checkout: `C:\dev\DexArena`, branch `possible-designs`, HEAD `bccbff725066b02bd919e095812b01e0190b9f72`, with the pre-existing original-roster changes present. No production build/browser run was performed during consolidation; prior build and browser results are attributed in PROJECT_STATE.

## Fresh executable results

Commands below ran in `C:\dev\DexArena\frontend`.

`$env:CI='true'; yarn test --watchAll=false --runInBand` — exit 0:

```text
PASS src/lib/__tests__/originals.test.js
PASS src/lib/__tests__/original-designs-ui.test.js
PASS src/lib/__tests__/abilities.test.js
PASS src/lib/__tests__/loadouts.test.js
PASS src/lib/__tests__/daily.test.js
PASS src/lib/__tests__/items.test.js
PASS src/lib/__tests__/gauntlet.test.js
PASS src/lib/__tests__/credit.test.js
PASS src/lib/__tests__/rival.test.js
Test Suites: 9 passed, 9 total
Tests:       73 passed, 73 total
Snapshots:   0 total
Time:        2.8 s, estimated 3 s
```

`node scripts/verify-original-roster.cjs --plan` — exit 0:

```json
{"scope":"design/data only","errors":[],"species":150,"moves":104,"starters":71}
```

`node scripts/verify-original-roster.cjs` — exit 1, expected incomplete-release result:

```json
{
  "scope": "release readiness",
  "errors": [
    "600/600 required production assets are missing",
    "150/150 species have not passed visual review",
    "Release gate pending: asset decoding, animation checks, save/UI integration and full acceptance evidence"
  ],
  "species": 150,
  "moves": 104,
  "starters": 71
}
```

`node scripts/legacy-baseline.cjs` — exit 0:

```json
{
  "baseline": {
    "seed": 9001,
    "winner": "npc",
    "endTick": 11863,
    "durationSec": 197.72,
    "remaining": {"player": 0, "npc": 2},
    "hp": {"player": [0,0,0,0,0,0], "npc": [0,0,0,0,120,20]},
    "logHash": "cdccecff"
  },
  "replayVariants": 6,
  "matches": true
}
```

The baseline pins creature/move data from `docs/original-creatures/legacy-battle-fixture.json`. Its teams, terrain and difficulty are not interchangeable with other historical runs merely sharing seed 9001.

## Source preservation

Three prior output files were copied byte-for-byte and SHA-256 verified. The art inventory covers 21 files; image dimensions/frame counts were read without changing media. All three PDF pages were text-extracted. Existing repository files were fingerprinted separately from the new consolidation records for a final preservation check.

The main product findings remain bounded: these passing tests do not establish release readiness, comprehensive balance, original gameplay integration or artwork acceptance. The explicitly failing release validator is preserved.

## Final document and preservation checks

- All 256 pre-existing tracked/nonignored repository files in the capture manifest still match their SHA-256 hashes; zero changed files. New consolidation records are excluded from that comparison.
- All 32 local Markdown links in PROJECT_STATE.md, HANDOFF.md and SOURCES.md resolve.
- `git diff --check` passed. The seven pre-existing tracked modifications remain; new records are uncommitted.
- Brain daily note was created, moved from its title-derived filename to `daily/2026-11-05-dexarena-project-state.md`, and re-read at the final path. The project entry was updated with an accepted-checksum guard, preserving historical content and its prior human-verification date.
- Brain `tools/check_frontmatter.py` returned exit 1: six existing problems across two unrelated Living World notes (missing `updated`, disallowed types, and one filename/permalink mismatch). It reported no DexArena problems. Those notes were not changed. Whole-vault validation is therefore not claimed passed.
