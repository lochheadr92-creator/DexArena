---
title: Destinations for personal, AI personality and lessons-learned notes
type: decision
permalink: decisions/manual/general/2026-11-06-personal-ai-and-lessons-destinations
updated: 2026-11-06
project: general
source_path: vault
source_sha256: none
---

## Decision

Owner decision on 2026-11-06, given in a Claude chat while auditing account memory and past chats for transfer into the brain. The vault gains three note areas, each with its own folder:

- `personal/` holds the owner's own context by domain: health, money rules, career, working style, interests, tools and environment. The owner chose to include health and money rules in the brain.
- `ai/` holds one note per AI personality, separate and equally important: Cairn (the working handle for this Claude relationship), Nova, Fenn, and observed notes on other AIs the owner works with.
- `knowledge/lessons-learned/` holds the Simulation Sandbox and Simulation 3 history as archived, non-authoritative material kept for lessons learned. Each note carries `authoritative: false` and `status: archived`. Nothing in it is current direction.

`people/` continues to hold individuals: the owner, family and contacts. Business, game and app work that has real history gets its own `projects/<slug>.md`. Ideas with no work done share one catalogue note, `projects/idea-catalogue.md`, and graduate to their own note once work exists.

Active simulation work stays as decided on 2026-11-02: Living World Integrate and its sibling branches only. See [[decisions/manual/general/2026-11-02-active-project-continuity]].

## Privacy rule

`tools/export_brain.py` copies `decisions/manual/general/` into every project repo it exports, and some of those repos are or have been public. Therefore: no personal, health, money or AI personality content is ever written under `decisions/manual/general/`. Those belong in `personal/`, `people/` and `ai/`, which the exporter does not copy. Any change to the exporter that could reach those folders needs a new decision first.

The local model and the read-only dashboard read the whole note set, so these folders are visible to them.

## Why

The README note set had no home for who the owner is, how he works, or how his AI relationships work, so about half of account memory could not move across. Separate folders keep each kind of content findable and let the exporter exclude the private ones by omission. Archiving the simulation history as non-authoritative keeps its lessons without letting an agent treat it as live direction.

## Rejected alternatives

- Putting everything in `people/ryan.md`: one note would mix health, money and AI relationship content, and could not be excluded or edited by domain.
- Putting standing personal rules in `decisions/manual/general/`: that folder is exported to project repos.
- Storing the simulation history under `_archive/`: that path is excluded from the index and from query, which defeats keeping it for lessons learned.
- Merging Cairn, Nova and Fenn into one note: the owner asked for separate, equally important notes.

## Reversible

Yes. Folders can be moved or merged with a superseding dated decision and checksum-guarded edits. Tooling change needed: `tools/vault.py` NOTE_DIRS and `tools/check_frontmatter.py` FILENAME_PATTERNS add the three folders. Approval source: owner messages of 2026-11-06 in the Claude chat, answers to items 1, 2, 3, 4, 5, 6, 7 and 9 of the audit decision list. Item 8, fixes to account memory, is not yet decided.