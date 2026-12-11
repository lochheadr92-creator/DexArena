import { abilities } from "@/game/config";
import { ORIGINAL_CONTENT_VERSION, originalCreatures, originalMoves } from "@/content/originals";

const b64 = (s) => btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s) => atob(s.replace(/-/g, "+").replace(/_/g, "/"));

export function encodeReplay(state) {
  const sets = (side) => state.teams[side].units.map((u) => (u.originalMoves || u.moves).map((m) => m.id));
  const payload = {
    v: 2,
    seed: state.seed,
    t: state.terrain.id,
    a: state.meta.archetype,
    s: state.meta.slot,
    p: state.teams.player.units.map((u) => u.evolvedFrom ?? u.creatureId),
    n: state.teams.npc.units.map((u) => u.creatureId),
    pm: sets("player"),
    nm: sets("npc"),
    pa: state.teams.player.units.map((u) => (state.abilitiesEnabled ? u.originalAbility ?? u.ability : null)),
    na: state.teams.npc.units.map((u) => (state.abilitiesEnabled ? u.ability : null)),
    ab: state.abilitiesEnabled ? 1 : 0,
    ap: state.initialAutoPick ? 1 : 0,
    i: state.inputLog.map((x) => (x.type === "auto" ? [x.tick, 2, x.value ? 1 : 0] : x.type === "item" ? [x.tick, 3, x.index, x.itemId] : [x.tick, x.type === "pick" ? 1 : 0, x.index])),
  };
  if (state.meta.initialHp) payload.hp = state.meta.initialHp;
  if (state.initialWeather) payload.w = state.initialWeather;
  if (state.meta.content?.rosterId === 'originals') {
    payload.v = 3;
    payload.content = state.meta.content;
  }
  return b64(JSON.stringify(payload));
}

const WEATHER_KINDS = Object.keys(abilities.weather);
const isMovesetList = (sets) => Array.isArray(sets) && sets.length === 6 && sets.every((s) => Array.isArray(s) && s.every((id) => Number.isInteger(id)));

export function decodeReplay(code) {
  let d;
  try {
    d = JSON.parse(unb64(code));
  } catch {
    throw new Error("This replay link is not valid");
  }
  const okIds = (arr) => Array.isArray(arr) && arr.length === 6 && arr.every((id) => Number.isInteger(id));
  const okAbilities = (arr) => Array.isArray(arr) && arr.length === 6 && arr.every((a) => a === null || (typeof a === "string" && /^[a-z0-9-]+$/.test(a)));
  if (![1, 2, 3].includes(d.v) || !okIds(d.p) || !okIds(d.n) || !isMovesetList(d.pm) || !isMovesetList(d.nm) || !Array.isArray(d.i)) throw new Error("This replay link is not valid");
  if (d.v >= 2 && (!okAbilities(d.pa) || !okAbilities(d.na))) throw new Error("This replay link is not valid");
  if (d.v === 3) {
    if (d.content?.rosterId !== 'originals' || d.content?.version !== ORIGINAL_CONTENT_VERSION) throw new Error('Unsupported original roster content version');
    if ([...d.p,...d.n].some(id => !originalCreatures[id]) || [...d.pm,...d.nm].some(set => set.length !== 4 || set.some(id => !originalMoves[id]))) throw new Error('Invalid original roster replay');
    for (const [ids,sets,picks] of [[d.p,d.pm,d.pa],[d.n,d.nm,d.na]]) {
      if (new Set(ids).size !== 6) throw new Error('Invalid original roster team');
      ids.forEach((id,i) => {
        const c = originalCreatures[id];
        const learnable = new Set([...c.moves,...c.tmMoves].map(m => m.id));
        if (new Set(sets[i]).size !== 4 || sets[i].some(moveId => !learnable.has(moveId)) || (picks[i] !== null && !c.abilities.includes(picks[i]))) throw new Error('Invalid original roster loadout');
      });
    }
  }
  if (d.w !== undefined && !WEATHER_KINDS.includes(d.w)) throw new Error("This replay link is not valid");
  const overrides = (ids, sets) => Object.fromEntries(ids.map((id, k) => [id, sets[k]]));
  const abilitiesEnabled = d.v >= 2 && d.ab !== 0;
  return {
    ...(d.v === 3 ? { content: d.content } : {}),
    abilitiesEnabled,
    initialWeather: d.w || null,
    playerAbilityIds: abilitiesEnabled ? d.pa : null,
    npcAbilityIds: abilitiesEnabled ? d.na : null,
    seed: d.seed >>> 0,
    terrainId: d.t,
    archetypeId: d.a,
    slot: d.s,
    playerIds: d.p,
    npcIds: d.n,
    movesetOverrides: overrides(d.p, d.pm),
    npcMovesetOverrides: overrides(d.n, d.nm),
    autoPick: !!d.ap,
    initialHp: d.hp || null,
    replayInputs: d.i.map(([tick, kind, v, item]) => (kind === 2 ? { tick, type: "auto", side: "player", value: !!v } : kind === 3 ? { tick, type: "item", side: "player", index: v, itemId: String(item) } : { tick, type: kind === 1 ? "pick" : "switch", side: "player", index: v })),
  };
}

export const replayUrl = (state) => `${window.location.origin}/replay#${encodeReplay(state)}`;
