# TASK: Create and integrate 150 original creatures into DexArena

Create a complete roster of **150 original, uniquely named, visually distinct animal-inspired fantasy creatures** for the existing DexArena game.

Use the Pokémon sprites currently available in the project as a reference for **pixel-art quality, readability, animation polish, personality, and consistency**. Create the new designs from scratch.

The finished result must include actual sprite assets, animations, complete gameplay data, and working integration into the existing game. A list of concepts, renamed existing creatures, placeholder icons, or a small demonstration does not complete this task.

## 1. Inspect the existing project first

Before editing, read the current project instructions, `SPEC.md`, `memory/PRD.md`, relevant design documents, and the actual implementation.

Inspect:

- Creature loading, normalization, IDs, and caching.
- Roster filtering, team selection, creature details, and evolution.
- Moves, abilities, type matchups, stats, and NPC team generation.
- Sprite loading, animation playback, and canvas rendering.
- Progression, saves, presets, gauntlets, daily challenges, and replays.
- Existing tests and the current working tree.

The present game uses a frontend-only architecture, a seeded fixed-tick battle engine, 17 Gen IV-era types, and separate simulation and rendering code. Preserve those foundations.

Record the existing test/build results and a reproducible legacy battle/replay baseline before making changes.

## 2. Scope and roster size

Create **exactly 150 species records**. Evolution stages count toward the 150.

For example, a three-stage evolutionary family contributes three species, not one.

Deliver:

- 150 unique creature designs and names.
- Complete, internally consistent creature data.
- Static front and back sprites.
- Animated front and back battle sprites.
- Evolution families and standalone species.
- Types, stats, abilities, learnsets, and four-move battle loadouts.
- Working roster, battle, progression, and replay integration.

**Owner-confirmed scope (5 November 2026):** Add an **Original Creatures** roster option as a separate selectable roster. Preserve the existing Pokémon game, roster, saves, and player progress.

Keep the two rosters separate for team building, NPC drafting, progression, and daily challenges in this task. Mixed-roster battles are outside scope.

Do not reset existing saves, silently convert existing Pokémon into new creatures, or reuse existing species IDs for unrelated designs.

## 3. Originality and creature design

Every creature needs:

- A unique, pronounceable, memorable name.
- A distinct silhouette.
- A clear animal or wildlife-inspired foundation.
- A coherent fantasy adaptation connected to its habitat, type, or behaviour.
- Recognizable anatomy, facial features, and personality.
- A design that remains identifiable at the actual battle rendering size.

Use a broad range of inspirations: mammals, birds, reptiles, amphibians, fish, insects, arachnids, crustaceans, molluscs, and other wildlife. Spectral, botanical, mineral, and mythical adaptations are welcome where they fit the creature.

Do not create an entire roster from the same few animal templates.

Do not:

- Recolour, trace, splice, or edit existing Pokémon sprites into “new” species.
- Keep a recognizable Pokémon silhouette and change a few details.
- Rename existing Pokémon or copy their signature combinations of anatomy, markings, and accessories.
- Produce dozens of nearly identical animals distinguished mainly by colour.
- Count palette swaps, alternate poses, or cosmetic variants as additional species.
- Use obvious near-matches to existing creature names.

Related evolutionary stages should share a coherent identity while showing meaningful development in anatomy, proportions, materials, and personality. An evolution must be more than a larger copy of its earlier form.

Create original descriptions and visual briefs. Avoid one-to-one mappings such as “our version of [existing Pokémon].”

## 4. Types, rarity, and evolutionary distribution

Match the **overall distribution of the current roster**, scaled to 150. Do not divide all types equally.

First measure the actual active reference roster using the project’s normalized Gen IV data. Record:

- Total species.
- Number of species containing each type.
- Single-type and dual-type counts.
- Legendary and mythical counts.
- Evolution-stage and standalone-species distribution.
- Starter/unlocked versus initially locked distribution.
- Stat distributions by evolution stage and rarity.

Use the existing 17 types:

**Normal, Fire, Water, Electric, Grass, Ice, Fighting, Poison, Ground, Flying, Psychic, Bug, Rock, Ghost, Dragon, Dark, and Steel.**

Preserve the existing matchup chart. Do not add Fairy or introduce new types.

For type distribution:

- Calculate each target from `reference type count × 150 / reference species count`.
- Count dual-type creatures in both applicable type totals.
- Do not incorrectly force the sum of type occurrences to equal 150.
- Match the single/dual-type ratio within two species of the scaled target.
- Aim for each type’s occurrence count within two species of its scaled target.
- Represent all 17 types.
- Show a reference-versus-target-versus-actual table, including deviations.

The current project documents 35 sealed legendary/mythical species among 493. Scale that to **11 rare sealed species within the 150**, leaving **139 ordinary species**. Split those 11 between legendary and mythical classifications proportionally to the measured reference counts.

Make the rare creatures feel special through their design, presentation, lore, and gameplay identity. Do not make all of them Dragon types or simply oversized versions of ordinary animals.

Keep a comparable mixture of standalone species and evolutionary families. Maintain enough available starters and ordinary species for viable six-creature teams and the existing trainer archetypes.

## 5. Stats, abilities, and moves

Use the existing stat system:

- HP
- Attack
- Defense
- Special Attack
- Special Defense
- Speed

Create varied roles: physical attackers, special attackers, defensive creatures, fast fragile attackers, balanced creatures, and supported utility roles.

Balance stats against the existing roster’s evolution and rarity tiers. Preserve the general power curve and trade-offs. Do not give every original creature unusually high stats or make every final evolution equally strong.

Report base-stat-total distributions by tier and compare them with the reference roster. Explain material deviations.

Each creature must have:

- One or two appropriate ability choices.
- A coherent learnset with enough valid choices for a four-move battle loadout.
- Exactly four valid moves when entering battle.
- Appropriate same-type attacks, varied coverage, and supported status options where suitable.

Use abilities that actually work in this engine. Similar mechanical concepts are wanted: elemental boosts, immunities, contact reactions, defensive traits, speed changes, weather interactions, and entry effects.

Give the original roster suitable original ability display names and descriptions while mapping them to stable, supported mechanical implementations. Preserve the internal identities needed by engine hooks, saves, filters, and replays.

Do not add impressive-sounding abilities whose effects are not implemented.

Create original move names and descriptions using the supported move system:

- Projectile
- Area
- Melee
- Dash
- Shield
- Buff

Distribute moves sensibly across types and combat roles. Creatures may share moves and abilities; each species does not need an entirely exclusive move library.

Preserve the existing damage formulas, cooldown rules, accuracy handling, type effectiveness, status rules, and seeded randomness.

**Important implementation detail:** the current engine uses move names and effect text when classifying shapes and statuses. Renaming a move must not accidentally turn a projectile into an area attack, a dash into a melee attack, or change its status effect.

Validate the resolved gameplay behaviour of every original move after naming it. Keep presentation labels and mechanical definitions consistent through a shared, deterministic data path.

Do not claim support for effects such as sleep, poison, healing moves, or other mechanics unless the current engine actually implements them. Unsupported effects are outside this task.

Ensure shield/buff and other intended utility behaviour is exercised in real test battles, rather than existing only as unused data.

## 6. Sprite quality and animation requirements

The artwork is a core deliverable.

Aim for a consistent, professionally finished pixel-art creature roster comparable in visual polish to the existing battle sprites.

Before production, inspect a representative selection of the current assets at native resolution and at the size used in the actual game. Establish a consistent art specification covering:

- Pixel density and source canvas dimensions.
- Outlines and edge treatment.
- Palette discipline and shading.
- Lighting direction.
- Character scale and ground alignment.
- Front/back viewing angles.
- Animation timing and motion style.

Use transparent backgrounds and lossless image assets. Preserve crisp pixel edges. Avoid blurred enlargement, photographic rendering, smooth vector icons, or inconsistent mixtures of art styles.

For every species provide:

1. A static front sprite for the roster and relevant UI.
2. A static back sprite.
3. A looping animated front battle sprite.
4. A looping animated back battle sprite.

The back view must be a properly designed rear view of the same creature, with matching anatomy, markings, colours, and proportions. Mirroring the front sprite does not satisfy this requirement.

Animations must include actual character motion: breathing, blinking, tail movement, wing movement, stance shifts, or other anatomy-appropriate actions. Simple whole-image bouncing or rotation is not sufficient.

Use enough distinct frames for a natural loop. Do not pad frame counts with duplicates. Maintain consistent anatomy and pixel placement between frames, with no flickering colours, changing limb counts, unstable outlines, or accidental scale changes.

Check each sprite for:

- Readability at the game’s normal display size.
- Clean transparency without halos or opaque backgrounds.
- Correct framing without clipped ears, tails, wings, or effects.
- Stable anchors and ground contact.
- Matching front/back identity.
- Consistent style across the roster.
- Distinctiveness from other species and existing Pokémon.
- Smooth loop transitions.

Use a format compatible with the current rendering pipeline, or add the smallest necessary loader adaptation. Animation must remain render-only and must not affect battle outcomes or consume simulation RNG.

Generate the actual assets using suitable art/image tools. If those tools are unavailable, report that specific limitation. Do not substitute emoji, generic SVG animals, coloured silhouettes, or copied sprites and describe the art as complete.

## 7. Production workflow

Complete the work in manageable batches.

First create a complete roster plan for all 150 species so names, types, rarity, evolutionary families, and visual themes can be checked before mass asset production.

Then create an initial representative set of approximately 12 species covering:

- Small and large body sizes.
- Several animal families.
- Single and dual types.
- An evolutionary family.
- A legendary or mythical creature.
- Front/back views and animation.

Review that set against the real reference assets and the game’s rendering size. Correct style, readability, and consistency problems before expanding production.

This is an internal quality checkpoint, not a new approval requirement. Continue through the complete roster when the checks pass.

Produce the remaining species in batches, reviewing each batch and comparing it with earlier batches to prevent style drift.

Keep an asset manifest showing what is actually finished. Do not mark a species complete until its data and all required sprite assets pass validation and visual review.

## 8. Integration and compatibility

Keep original creature definitions and assets in a clearly owned local content module. Do not mix large data tables into central UI or simulation files.

Use stable, noncolliding creature and move IDs. Keep display numbers such as `001–150` separate from underlying identities where necessary.

Update roster counts, filters, placeholders, and loading logic to use the selected roster’s definitions. Do not simply change the Pokémon maximum-ID constant or accidentally fetch fictional creature IDs from PokéAPI.

Original creature data, moves, and sprites must be supplied as application assets. Selecting the original roster must not require downloading the entire Pokémon roster first.

Preserve existing behaviour for the legacy roster. In particular:

- Existing saves, unlocks, presets, and inventory remain valid.
- Existing replay formats remain readable.
- Sprite and data caches cannot collide between rosters or asset versions.
- New replay/save data identifies the relevant roster and content version where needed.
- NPC teams and daily challenges use the intended roster.
- Ability selections and evolution choices survive save/export/import.
- Original species can appear in battles, evolution flows, results, presets, and replay playback with the correct assets.

Handle changes to persistent formats explicitly. Do not silently reinterpret old data or wipe caches/progress as a shortcut.

Reuse the existing frontend architecture and battle engine. Do not add a backend, database, accounts, multiplayer, new combat rules, or a broad UI redesign.

Report unrelated existing defects separately rather than expanding this task to repair them.

## 9. Verification and acceptance

Add an executable validation command named:

`yarn verify:original-roster`

It must check, at minimum:

- Exactly 150 species.
- Unique IDs, slugs, and display names.
- Correct ordinary/legendary/mythical totals.
- Valid types and documented distribution comparisons.
- Valid stats and reported tier distributions.
- Valid evolution references without cycles or missing stages.
- Valid ability and move references.
- Exactly four usable moves in generated battle loadouts.
- Correct resolved move shapes and supported effects.
- Presence and successful decoding of every required asset.
- Non-empty transparent sprites and valid animation timings.
- No original species using Pokémon sprite URLs as fallback artwork.

Run the existing test suite and production build using the project’s actual package manager and scripts. For the current frontend, the baseline commands are:

`CI=true yarn test --watchAll=false --runInBand`

`yarn build`

Also run the new validation command and focused integration tests.

Verify in the browser:

- All 150 original creatures can be browsed and searched.
- Type, ability, and availability filters return correct results.
- Six-creature team selection and presets work.
- Quick battles work on all four terrains.
- The trainer archetypes can draft valid original teams.
- Evolution, unlocks, sealed rare creatures, and items work.
- Gauntlet progression and daily challenges use the correct content.
- Save export/import preserves original-roster state.
- Recorded original-roster battles replay consistently.
- Legacy saves and legacy replay examples still work.
- Fixed original battles match at 1×, 2×, and 4×, and with animations disabled.
- There are no missing sprites, silent asset substitutions, console crashes, or horizontal overflow at 360px mobile width.

Use repeatable multi-seed battle samples to look for invalid teams, unusable movesets, crashes, and excessive timeouts. Report adverse findings. Do not retune global battle rules or weaken tests just to make the new roster pass.

Automated checks do not prove artistic quality. Visually inspect every species, both views, and its animation.

## 10. Required deliverables

Provide:

- The complete integrated roster and gameplay data.
- All final sprite and animation assets.
- The roster and asset manifests.
- A roster catalogue listing name, types, evolution family/stage, rarity, stats, abilities, and moves.
- Contact sheets covering all 150 front sprites and all 150 back sprites, labelled with ID and name.
- Enlarged nearest-neighbour previews for pixel inspection.
- An animation gallery that makes every species easy to inspect.
- Screenshots of original creatures in the actual roster and battle UI.
- Reference-versus-actual distribution tables.
- The commands run and actual verification results.
- A clear list of unresolved defects, missing assets, or quality limitations.

Keep final filenames and asset references stable.

## 11. Completion and scope discipline

This task is complete only when all 150 species have finished original artwork, required animations, complete playable data, working integration, and the stated verification evidence.

Do not claim completion after producing only concepts, names, data records, a sample batch, or a contact sheet that has not been separated into usable assets.

Make ordinary creative and implementation decisions independently within this brief. Record meaningful assumptions.

If a necessary art capability, compatibility decision, or existing architecture prevents a requirement from being met, identify the exact blocker and continue independent work that remains possible. Do not silently lower the requested quality or invent successful test results.

Keep changes limited to this task and preserve unrelated work. Follow the project’s existing checkpoint/commit workflow without including unrelated files.

### Confirmed roster decision

- The new creatures form a separate selectable roster.
- The existing Pokémon game, roster, saves, and player progress remain available.

### Remaining assumptions for this task

- 150 means total species, including evolution stages.
- The existing 17-type matchup system and battle mechanics are retained.
- Approximately the same rarity distribution means 11 sealed rare species among the 150.
- Originality applies to creature identities, names, descriptions, and artwork; supported gameplay mechanics can be reused.
- Comparable sprite quality includes coherent front/back artwork and genuine animation, not static placeholders.

Proceed with inspection, roster planning, asset creation, integration, and verification.
