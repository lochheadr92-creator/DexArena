import { originalRoster, originalCreatures, originalMoves } from '@/content/originals';
import { auditOriginalPlan } from '@/content/originals/audit';
import { ensureMoves } from '@/game/moveData';
import { buildMovesets, prepareBattle } from '@/game/prebattle';
import { computeStarterIds } from '@/lib/unlocks';
import { runHeadless, step, summary } from '@/game/step';
import { animations, archetypes } from '@/game/config';
import { encodeReplay, decodeReplay } from '@/lib/replay';
import { defaultSave, normalizeSave } from '@/lib/save';

const starters=computeStarterIds(originalCreatures);
const playerIds=[...starters].slice(0,6);
const base={creatures:originalCreatures,unlockedIds:starters,playerIds,terrainId:'pitch',seed:81,autoPick:true,decodeSprites:false,archetypeId:'tactician',slot:3};
let originalFetch;
beforeEach(()=>{originalFetch=global.fetch;global.fetch=jest.fn(()=>Promise.reject(new Error('Unexpected network')));});
afterEach(()=>{expect(global.fetch).not.toHaveBeenCalled();global.fetch=originalFetch;});

test('all authored designs pass schema, lineage, supported mechanics and loadout checks',()=>{
  expect(auditOriginalPlan()).toEqual({errors:[],species:150,moves:104,starters:71});
});

test('all 150 automatic movesets load offline with four distinct local moves',async()=>{
  const sets=await buildMovesets(originalRoster);
  expect(sets).toHaveLength(150);
  for(const set of sets){
    expect(set).toHaveLength(4);
    expect(new Set(set.map(m=>m.id)).size).toBe(4);
    expect(set.every(m=>originalMoves[m.id])).toBe(true);
  }
  expect(new Set(sets.flat().map(m=>m.shape))).toEqual(new Set(['projectile','area','melee','dash','shield','buff']));
});

test('unknown reserved move IDs fail without falling through to PokeAPI',async()=>{
  await expect(ensureMoves([299999])).rejects.toThrow('Unknown original move');
});

test('original overrides reject foreign, repeated and unlearnable moves before loading',async()=>{
  const c=originalRoster[0];
  await expect(buildMovesets([c],{[c.id]:[165,165,165,165]})).rejects.toThrow('Invalid original moveset');
  await expect(buildMovesets([c],{[c.id]:Array(4).fill(c.moves[0].id)})).rejects.toThrow('Invalid original moveset');
  const foreign=Object.keys(originalMoves).map(Number).filter(id=>!c.moves.some(m=>m.id===id)).slice(0,4);
  await expect(buildMovesets([c],{[c.id]:foreign})).rejects.toThrow('Invalid original moveset');
});

test.each(Object.keys(archetypes.archetypes))('%s drafts a six-creature original team with four moves each',async archetypeId=>{
  const state=await prepareBattle({...base,archetypeId});
  const npc=state.teams.npc.units;
  expect(npc).toHaveLength(6);
  expect(new Set(npc.map(u=>u.creatureId)).size).toBe(6);
  expect(npc.every(u=>originalCreatures[u.creatureId]&&u.moves.length===4)).toBe(true);
});

test('mixed rosters and unfinished production sprites cannot enter rendered battles',async()=>{
  await expect(prepareBattle({...base,creatures:{...originalCreatures,1:{id:1}}})).rejects.toThrow('Mixed-roster');
  await expect(prepareBattle({...base,decodeSprites:true})).rejects.toThrow('artwork is still in production');
});

test('original replay identifies content and reproduces at all speeds with animations on/off',async()=>{
  const state=await prepareBattle(base);
  const expected=runHeadless(state);
  const decoded=decodeReplay(encodeReplay(state));
  expect(decoded.content).toEqual({rosterId:'originals',version:1});
  const previous=animations.animationsEnabled;
  try {
    for(const speed of [1,2,4]) for(const enabled of [true,false]) {
      animations.animationsEnabled=enabled;
      const replay=await prepareBattle({...base,...decoded});
      while(replay.phase==='running'&&replay.tick<36001) for(let i=0;i<speed&&replay.phase==='running';i++) step(replay);
      expect(summary(replay)).toEqual(expected);
      expect(replay.log).toEqual(state.log);
    }
  } finally {animations.animationsEnabled=previous;}
});

test('original replay rejects unknown content versions and foreign species',async()=>{
  const state=await prepareBattle(base);
  const code=encodeReplay(state);
  const data=JSON.parse(atob(code.replace(/-/g,'+').replace(/_/g,'/')));
  const encode=d=>btoa(JSON.stringify(d));
  expect(()=>decodeReplay(encode({...data,content:{rosterId:'originals',version:2}}))).toThrow('Unsupported');
  expect(()=>decodeReplay(encode({...data,p:[1,...data.p.slice(1)]}))).toThrow('Invalid original');
});

test('legacy save shape and species progress remain unchanged',()=>{
  const save={...defaultSave(),team:[1,4,7,25,133,143],unlocked:[2,5],speciesWins:{1:8},abilities:{1:1}};
  expect(normalizeSave(save)).toEqual(save);
});
