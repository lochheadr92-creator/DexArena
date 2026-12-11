import { originalRoster, originalCreatures, originalMoves, originalAssets, originalAbilityLabels } from './index';
import { buildMoveset, toBattleMove } from '@/game/moves';
import { typeChart, abilities } from '@/game/config';
import { computeStarterIds } from '@/lib/unlocks';

export function auditOriginalPlan() {
  const errors = [];
  const check = (condition,message) => { if (!condition) errors.push(message); };
  check(originalRoster.length===150,'Expected exactly 150 species');
  for (const field of ['id','number','name','displayName']) check(new Set(originalRoster.map(c=>c[field])).size===150,`Duplicate ${field}`);
  for (const c of originalRoster) {
    check(Number.isInteger(c.id)&&c.id>=100001&&c.id<=100150,`Invalid species ID: ${c.id}`);
    check(c.types.length>=1&&c.types.length<=2&&new Set(c.types).size===c.types.length&&c.types.every(t=>typeChart.attack[t]),`Invalid types: ${c.name}`);
    check(Object.keys(c.stats).length===6&&Object.values(c.stats).every(n=>Number.isInteger(n)&&n>0&&n<=255),`Invalid stats: ${c.name}`);
    check(Object.values(c.stats).reduce((a,b)=>a+b,0)===c.bst,`Invalid total: ${c.name}`);
    check(c.abilities.length>=1&&c.abilities.length<=2&&c.abilities.every(a=>abilities.defs[a]&&originalAbilityLabels[a]),`Unsupported ability: ${c.name}`);
    check(c.visualBrief.length>40&&c.animal&&c.habitat,`Incomplete visual brief: ${c.name}`);
    check(c.moves.every(m=>originalMoves[m.id]),`Unknown move: ${c.name}`);
    check(c.moves.length>=4,`Too few learnable moves: ${c.name}`);
    const set=buildMoveset(c,originalMoves);
    check(set.length===4&&new Set(set.map(m=>m.id)).size===4,`Invalid battle loadout: ${c.name}`);
    check(set.some(m=>m.power>0&&c.types.includes(m.type)),`Missing damaging same-type attack: ${c.name}`);
    const path=new Set([c.id]);
    let parent=c.evolvesFrom;
    while(parent!=null) {
      if(path.has(parent)) { errors.push(`Evolution cycle: ${c.name}`); break; }
      path.add(parent);
      if(!originalCreatures[parent]) { errors.push(`Missing parent: ${c.name}`); break; }
      parent=originalCreatures[parent].evolvesFrom;
    }
    if(c.evolvesFrom) {
      const from=originalCreatures[c.evolvesFrom];
      check(from?.evolvesTo.includes(c.id),`Missing reverse evolution: ${c.name}`);
      check(c.bst>from?.bst,`Evolution total did not increase: ${c.name}`);
    }
    for(const child of c.evolvesTo) check(originalCreatures[child]?.evolvesFrom===c.id,`Invalid child: ${c.name}`);
    check(!!originalAssets[c.id],`Missing manifest record: ${c.name}`);
  }
  for(const m of Object.values(originalMoves)) {
    const resolved=toBattleMove(m);
    check(resolved.shape===m.expectedShape,`Move shape drift: ${m.name}`);
    check((resolved.status?.kind||null)===m.expectedStatus,`Move status drift: ${m.name}`);
    check(!resolved.status||resolved.status.attaches,`Nonfunctional status claim: ${m.name}`);
    check(m.power===null||Number.isInteger(m.power)&&m.power>0,`Invalid move power: ${m.name}`);
  }
  check(originalRoster.filter(c=>c.isLegendary).length===8,'Expected 8 legendary species');
  check(originalRoster.filter(c=>c.isMythical).length===3,'Expected 3 mythical species');
  return { errors, species: originalRoster.length, moves:Object.keys(originalMoves).length, starters:computeStarterIds(originalCreatures).size };
}

const stage = c => c.isLegendary?'legendary':c.isMythical?'mythical':c.evolvesFrom?(c.evolvesTo.length?'middle':'final'):c.evolvesTo.length?'base':'standalone';
const stats = values => {
  const sorted=[...values].sort((a,b)=>a-b), n=sorted.length;
  return { count:n,min:sorted[0]??null,median:n?(sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2:null,max:sorted[n-1]??null,mean:n?+(sorted.reduce((a,b)=>a+b,0)/n).toFixed(1):null };
};
export function distributionReport(reference) {
  const row=(label,ref,actual)=>({label,reference:ref,scaled:+(ref*150/reference.length).toFixed(2),target:Math.round(ref*150/reference.length),actual,deviation:actual-Math.round(ref*150/reference.length)});
  const types=Object.keys(typeChart.attack).map(t=>row(t,reference.filter(c=>c.types.includes(t)).length,originalRoster.filter(c=>c.types.includes(t)).length));
  const starters=computeStarterIds(originalCreatures);
  const population=[
    row('single type',reference.filter(c=>c.types.length===1).length,originalRoster.filter(c=>c.types.length===1).length),
    row('dual type',reference.filter(c=>c.types.length===2).length,originalRoster.filter(c=>c.types.length===2).length),
    row('starters',reference.filter(c=>c.starter).length,starters.size),
    row('initially locked',reference.filter(c=>!c.starter).length,150-starters.size),
    row('legendary',reference.filter(c=>c.isLegendary).length,8),
    row('mythical',reference.filter(c=>c.isMythical).length,3),
    row('standalone including rare',reference.filter(c=>!c.evolvesFrom&&!c.evolvesTo.length).length,originalRoster.filter(c=>!c.evolvesFrom&&!c.evolvesTo.length).length),
  ];
  const tiers=['base','middle','final','standalone','legendary','mythical'].map(t=>({tier:t,reference:stats(reference.filter(c=>stage(c)===t).map(c=>c.bst)),actual:stats(originalRoster.filter(c=>stage(c)===t).map(c=>c.bst))}));
  return {types,population,tiers};
}
