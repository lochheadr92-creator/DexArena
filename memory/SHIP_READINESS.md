# ArenaDex — Ship-Readiness Audit & Roadmap (2026-06)

Goal: get the app to a commercial "shop-worthy" standard and remove all copyrighted Pokémon IP.

## 1. Architecture snapshot
- **Web** (`/app/frontend`, React 19 + CRA + Tailwind + Radix/shadcn): the whole game. Deterministic 60Hz Canvas auto-battler, fully offline (localStorage + IndexedDB). No server round-trips for gameplay.
- **Mobile** (`/app/mobile`, Expo): thin `react-native-webview` shell that loads the web app.
- **Backend** (`/app/backend`, FastAPI): stub only (a `/api/status` demo route). No game logic, no DB dependency for the game.
- **Asset pipeline** (`/app/scripts`): Fal.ai (Emergent Universal Key) generates the 150 original sprites/frames. Build-time only, not a runtime dependency.

## 2. Copyright / IP inventory (what makes it NOT shop-worthy today)
| Item | Where | Risk | Action |
|---|---|---|---|
| **Pokémon roster** (493 species: names, dex, stats) | `lib/pokeapi.js`, `lib/dex.js`, `game/moveData.js`, `context/GameContext.jsx` (pokemon branch), `lib/rosters.js` | HIGH — Nintendo/Game Freak IP | REMOVE |
| **Pokémon sprites + official artwork** | `pokeapi.js` `SPRITE_BASE`/`ANIM_BASE` (raw.githubusercontent PokeAPI/sprites) | HIGH — copyrighted images | REMOVE |
| **Pokémon move data** (names, effects) | PokeAPI `move/*` via `moveData.js` | HIGH | REMOVE (originals have their own `moves.json`) |
| **Pokémon item sprites** | `lib/items.js` `ITEM_SPRITE_BASE` (PokeAPI items) | HIGH | REMOVE |
| **Custom evolution items target Pokémon IDs** (Espeon 196, Umbreon 197, Leafeon 470…) | `game/config/items.json` `custom` | MED — only meaningful for Pokémon roster | REMOVE / repurpose (originals use 0 evo-items today) |
| **Branding "built on PokéAPI data (Gen I–IV)"** | `public/index.html` meta, `components/RosterToggle.jsx` subtitle | MED — names a third party | REWORD |
| **"ArenaDex" / "…Dex" name** | app title/logo | LOW — "Pokédex" is a trademark; "Dex" alone is generic-ish | REVIEW with counsel; safe alt names ready if needed |
| **Ability internal keys** (`blaze`, `intimidate`, `huge-power`…) | `content/original/abilityNames.json` keys | LOW — not player-visible; player names already original (Emberheart, Dreadroar…); game mechanics aren't copyrightable | OPTIONAL rename for cleanliness |
| **17-type effectiveness chart** | `game/config/typeChart.json` | LOW — functional game system; type names are common words | KEEP |
| **Original roster** (150 creatures, moves, abilities, AI art) | `content/original/*` | NONE — original/AI-generated | KEEP (this becomes the whole game) |

Good news: the Original roster has **zero** dependency on PokeAPI — it's bundled (`creatures.json`, `moves.json`, `abilityNames.json`) and pre-registered into the move cache. Removing Pokémon does not touch original gameplay.

## 3. Runtime dependencies
Keep (used): react 19, react-dom, react-router-dom, framer-motion, tailwind(+animate, merge), lucide-react, the Radix primitives actually imported by shadcn components in use, sonner, recharts (if charts used), zod/react-hook-form (if forms used).
Remove after Pokémon removal: **gifuct-js** (only decodes Pokémon Gen-V animated GIFs), and likely **axios / @tanstack/react-query / swr / dayjs / date-fns / embla / vaul / input-otp / cmdk** if unused by the game (to confirm by import-scan). Trimming shrinks bundle + attack surface.
No new runtime third-party needed for an offline single-player game. New deps only appear if you add accounts/cloud-save (DB), payments (Stripe web / RevenueCat mobile), or analytics.

## 4. Roadmap to "shop-worthy"
### Phase A — IP removal (makes it legally shippable) — the current ask
1. Delete the Pokémon roster: drop the `pokemon` entry in `rosters.js`; make `original` the only + default roster.
2. Remove PokeAPI code paths: `lib/pokeapi.js`, the fetch/patch halves of `lib/dex.js`, the PokeAPI branch of `moveData.js`, and the Pokémon load branch in `GameContext.jsx` (keep the bundled-original path + run-token guard).
3. Remove the roster switcher UI (`RosterToggle`) or collapse it to a static title.
4. Strip Pokémon item sprites + Pokémon-targeted custom items; keep the evolution-item engine only if originals use it (today they don't).
5. Rebrand copy: index.html title/description, remove "PokéAPI / Gen I–IV", review the "Dex" name.
6. Prune now-dead deps (gifuct-js etc.) and dead code; re-run tests.

### Phase B — Product polish
- First-run onboarding / how-to-play; settings (audio, reduced-motion, reset).
- Audio: music + SFX (hits, KO, send-out) — none today.
- Robust loading / empty / error states; 404 route.
- Performance: virtualized roster grid (backlog); verify 60fps on mobile WebView.
- Accessibility: focus states, keyboard nav, contrast, screen-reader labels.
- Save safety: export/import (exists), plus a clear "reset progress".

### Phase C — Commercial & legal shippables
- Privacy Policy, Terms of Service / EULA, and an asset-ownership/AI-content statement (+ credits page).
- Monetization decision (see questions): free, one-time unlock, or in-app purchases.
- Optional: lightweight, privacy-respecting analytics + crash reporting.

### Phase D — Deploy & store
- Web: Publish → custom domain + SSL, favicon/OG images, SEO meta, social preview.
- Mobile: app icon + splash, store screenshots + description, iOS privacy manifest / Android data-safety, run the App/Play store readiness review, then build via Publish.

## 5. Open decisions (asked to the user)
- Platform focus: Web, Mobile stores, or both.
- Monetization: free / one-time paid / in-app purchases.
- Whether to keep or rename "ArenaDex".
