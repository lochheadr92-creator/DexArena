---
title: Ownership check before the first real ingest
type: decision
permalink: decisions/manual/general/2026-11-01-ownership-check
project: general
updated: 2026-11-01
source_path: vault
source_sha256: none
---
## Decision
Keep this manual decision in place through the first real ingest run as a fixture for the ownership check.
## Why
Ingest must never read, write or archive anything under decisions/manual/. Its content hash before and after the run proves it.
## Rejected alternatives
Relying on the unit tests alone: they use a fake vault, not the real one.
## Reversible
yes: delete this note by hand once the ownership checks are no longer needed.
