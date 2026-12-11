import { originalPreviewRoster, originalCreatures, originalAssets, originalPreviewReady } from '@/content/originals';
import { spriteKey, ensureSprite, clearSpriteMemory, frameFor, spriteReport } from '@/game/render/sprites';
import { animations } from '@/game/config';
import { prepareBattle } from '@/game/prebattle';
import { runHeadless, step, summary } from '@/game/step';

jest.mock('@/lib/idb',()=>({idbGet:async()=>null,idbPut:async()=>{},STORE_SPRITES:'sprites'}));
const creatures=Object.fromEntries(originalPreviewRoster.map(c=>[c.id,c]));
const ids=originalPreviewRoster.map(c=>c.id);
const base={creatures,unlockedIds:new Set(ids),playerIds:ids.slice(0,6),npcIds:ids.slice(6),terrainId:'pitch',seed:12001,autoPick:true,archetypeId:'tactician',slot:3,artPreview:true,decodeSprites:false};

test('the exhibition includes exactly the authored twelve and revisioned local assets',()=>{
  expect(ids).toHaveLength(12);
  expect(originalPreviewRoster.every(originalPreviewReady)).toBe(true);
  expect(originalPreviewRoster.every(c=>[c.sprite,c.spriteBack,c.animFront,c.animBack].every(u=>u.startsWith('/originals/v1/')&&u.includes('?v=')))).toBe(true);
  expect(originalPreviewReady(originalCreatures[100005])).toBe(false);
});

test('original sprite keys include the asset revision; legacy keys are unchanged',()=>{
  expect(spriteKey(25,'back')).toBe('25:back');
  expect(spriteKey(100001,'front')).toBe(`originals:v1:${originalAssets[100001].assetVersion}:100001:front`);
});

test('a failed original GIF fails clearly without static or legacy fallback',async()=>{
  clearSpriteMemory();
  const previous=global.fetch;
  global.fetch=jest.fn(async()=>({ok:false,status:404}));
  try {
    await expect(ensureSprite(originalPreviewRoster[0],'front')).rejects.toThrow('Reedlet front animation failed: HTTP 404');
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect(spriteReport.fallbacks).toEqual([]);
  } finally {global.fetch=previous;clearSpriteMemory();}
});

test('frame clock selects all six frames, loops, and obeys animation disabling',()=>{
  const before=animations.animationsEnabled;
  const entry={frames:[0,1,2,3,4,5],delays:Array(6).fill(140),total:840};
  try {
    animations.animationsEnabled=true;
    expect([0,140,280,420,560,700,840].map(t=>frameFor(entry,t))).toEqual([0,1,2,3,4,5,0]);
    animations.animationsEnabled=false;
    expect(frameFor(entry,700)).toBe(0);
  } finally {animations.animationsEnabled=before;}
});

test('preview authorization cannot admit unfinished species from the larger roster',async()=>{
  await expect(prepareBattle({...base,creatures:originalCreatures,decodeSprites:true})).rejects.toThrow('artwork is still in production');
});

test.each(['pitch','shoreline','cavern','snowfield'])('the twelve-species exhibition replays identically on %s at every speed and animation setting',async terrainId=>{
  const previous=animations.animationsEnabled;
  const initial=await prepareBattle({...base,terrainId});
  const expected=runHeadless(initial);
  expect(initial.phase).toBe('ended');
  expect(initial.timedOut).toBeFalsy();
  try {
    for(const speed of [1,2,4])for(const enabled of [true,false]){
      animations.animationsEnabled=enabled;
      const state=await prepareBattle({...base,terrainId});
      while(state.phase==='running'&&state.tick<36001)for(let n=0;n<speed&&state.phase==='running';n++)step(state);
      expect(summary(state)).toEqual(expected);
      expect(state.log).toEqual(initial.log);
    }
  } finally {animations.animationsEnabled=previous;}
});
