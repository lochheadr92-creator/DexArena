"""Full fairness rebalance of all 150 original movesets.

Every creature gets a clean, type-appropriate kit drawn from the themed move palette
(same power tiers for all, so no creature carries an off-type/overloaded advantage):
  1. Primary-type STAB, main hit (offensive class)
  2. Primary-type STAB, spread hit (offensive class)
  3. Secondary-type STAB main (dual-type) OR primary-type opposite-class main (mono-type)
  4. A utility move that fits the creature (shield for bulky, buff for offensive)
Battle math and save files stay compatible (moves reference existing palette ids).
Run:  python3 rebalance_movesets.py            (write)
      python3 rebalance_movesets.py --dry-run  (audit only)
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CPATH = ROOT / "frontend" / "src" / "content" / "original" / "creatures.json"
MPATH = ROOT / "frontend" / "src" / "content" / "original" / "moves.json"

MOVES = json.loads(MPATH.read_text())
BY_ID = {m["id"]: m for m in MOVES}

# palette[type] = {"specMain":id, "specSpread":id, "physMain":id, "physSpread":id}
palette = {}
for m in MOVES:
    if m["damageClass"] == "status":
        continue
    t = m["type"]
    slot = palette.setdefault(t, {})
    if m["damageClass"] == "special":
        slot["specMain" if m["power"] >= 85 else "specSpread"] = m["id"]
    else:
        slot["physMain" if m["power"] >= 80 else "physSpread"] = m["id"]

STATUS_SHIELD = 20071   # Stonewall
STATUS_BUFF_ATK = 20070  # Battle Rouse (atk/spe)
STATUS_BUFF = 20072     # Adrenal Surge


def fam(t):
    return palette.get(t) or palette["normal"]


def kit_for(c):
    types = c["types"]
    st = c["stats"]
    physical = st["atk"] >= st["spa"]
    off = st["atk"] if physical else st["spa"]
    primary = fam(types[0])
    main = primary["physMain"] if physical else primary["specMain"]
    spread = primary["physSpread"] if physical else primary["specSpread"]
    if len(types) > 1:
        sec = fam(types[1])
        cover = sec["physMain"] if physical else sec["specMain"]
    else:
        cover = primary["specMain"] if physical else primary["physMain"]
    if st["def"] >= off + 5:
        util = STATUS_SHIELD
    elif physical:
        util = STATUS_BUFF_ATK
    else:
        util = STATUS_BUFF
    # (id, level) in learnset order
    ordered = [(util, 1), (spread, 14), (cover, 22), (main, 34)]
    seen, out = set(), []
    for mid, lvl in ordered:
        if mid in seen:
            continue
        seen.add(mid)
        out.append({"id": mid, "name": BY_ID[mid]["name"], "level": lvl})
    return out


def audit_issue(c):
    types = set(c["types"])
    issues = []
    dmg = [BY_ID[m["id"]] for m in c["moves"] if BY_ID.get(m["id"]) and BY_ID[m["id"]]["damageClass"] != "status"]
    if not any(m["type"] in types for m in dmg):
        issues.append("no STAB")
    off_types = {m["type"] for m in dmg if m["type"] not in types}
    if len(off_types) >= 2:
        issues.append(f"scattered off-type coverage ({','.join(sorted(off_types))})")
    total = sum(m["power"] for m in dmg)
    return issues, total


def main():
    dry = "--dry-run" in sys.argv
    creatures = json.loads(CPATH.read_text())
    flagged = 0
    for c in creatures:
        issues, before_total = audit_issue(c)
        if issues:
            flagged += 1
            print(f"#{c.get('displayOrder','?'):>3} {c['displayName']:<14} [{'/'.join(c['types'])}]  pow {before_total}  -> {', '.join(issues)}")
        if not dry:
            c["moves"] = kit_for(c)
            c["contentVersion"] = 2
    print(f"\n{flagged}/{len(creatures)} creatures had an unfair/unusual moveset.")
    if not dry:
        CPATH.write_text(json.dumps(creatures, indent=2) + "\n")
        print(f"Rebalanced all {len(creatures)} movesets and bumped contentVersion -> 2.")


if __name__ == "__main__":
    main()
