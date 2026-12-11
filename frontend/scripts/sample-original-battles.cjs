require('./register-source.cjs');
const fs=require('node:fs');
const path=require('node:path');
const {originalRoster,originalCreatures}=require('../src/content/originals');
const {prepareBattle}=require('../src/game/prebattle');
const {runHeadless}=require('../src/game/step');
const {computeStarterIds}=require('../src/lib/unlocks');
const {archetypes}=require('../src/game/config');
const {makeRng}=require('../src/game/rng');
global.fetch=async()=>{throw Error('Original battle attempted a network request');};
async function main(){
  const samples=[];
  const shapes=new Set();
  const seenSpecies=new Set();
  let shieldUses=0,buffUses=0,shieldBlocks=0;
  const starters=computeStarterIds(originalCreatures);
  for(const seed of [4101,4102,4103]) for(const terrainId of ['pitch','shoreline','cavern','snowfield']) for(const archetypeId of Object.keys(archetypes.archetypes)){
    const playerIds=makeRng(seed).shuffle([...starters]).slice(0,6);
    const state=await prepareBattle({creatures:originalCreatures,unlockedIds:starters,playerIds,terrainId,archetypeId,seed,autoPick:true,slot:3,decodeSprites:false});
    for(const team of Object.values(state.teams)) for(const unit of team.units){
      seenSpecies.add(unit.creatureId);
      if(unit.moves.length!==4) throw Error('Invalid loadout');
      unit.moves.forEach(m=>shapes.add(m.shape));
    }
    const result=runHeadless(state);
    if(state.phase!=='ended'||Object.values(result.hp).flat().some(hp=>!Number.isFinite(hp)||hp<0)) throw Error('Invalid battle result');
    shieldUses+=state.log.filter(l=>l.includes('shield up for')).length;
    buffUses+=state.log.filter(l=>l.includes('used wild-resolve:')).length;
    shieldBlocks+=state.log.filter(l=>l.includes('blocked by shield')).length;
    samples.push({seed,terrainId,archetypeId,playerIds,npcIds:state.teams.npc.units.map(u=>u.creatureId),...result,timedOut:!!state.timedOut});
  }
  // Explicit all-species fixture coverage, including locked and sealed designs.
  const allSpecies=[];
  for(let i=0;i<originalRoster.length;i+=6){
    const team=Array.from({length:6},(_,j)=>originalRoster[(i+j)%150].id);
    const npcIds=Array.from({length:6},(_,j)=>originalRoster[(i+75+j)%150].id);
    const state=await prepareBattle({creatures:originalCreatures,unlockedIds:new Set(originalRoster.map(c=>c.id)),playerIds:team,npcIds,terrainId:'pitch',archetypeId:'tactician',seed:5100+i,autoPick:true,slot:3,decodeSprites:false});
    const result=runHeadless(state);
    if(state.phase!=='ended') throw Error('All-species fixture failed to terminate');
    allSpecies.push({playerIds:team,npcIds,...result,timedOut:!!state.timedOut});
  }
  const report={scope:'Headless draft-content smoke samples, not final balance or rendered-game acceptance',ordinarySamples:samples.length,ordinarySpeciesSeen:seenSpecies.size,shapes:[...shapes].sort(),shieldUses,buffUses,shieldBlocks,timeouts:samples.filter(s=>s.timedOut).length,allSpeciesFixtures:allSpecies.length,allSpeciesTimeouts:allSpecies.filter(s=>s.timedOut).length,samples,allSpecies};
  fs.writeFileSync(path.resolve(__dirname,'../../docs/original-creatures/battle-samples.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({...report,samples:undefined,allSpecies:undefined},null,2));
  if(!shieldUses||!buffUses||!shieldBlocks) throw Error('Utility behaviours were not exercised');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
