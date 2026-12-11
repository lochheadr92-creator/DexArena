// Deterministically compile the authored family designs into editable gameplay
// records. This is design-time tooling, never a runtime content generator.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const dir = path.join(root, 'src/content/originals');
const reference = require('../../docs/original-creatures/reference.json').records;
const typeNames = Object.keys(require('../src/game/config/typeChart.json').attack);
const write = (name, value) => fs.writeFileSync(path.join(dir, name), JSON.stringify(value, null, 2) + '\n');
const weights = {
  physical: [17,25,18,10,13,17], special: [16,10,13,26,19,16],
  defense: [23,15,24,10,22,6], speed: [13,20,11,18,12,26],
  balanced: [18,18,17,17,16,14], utility: [21,10,17,18,20,14],
};
const statKeys = ['hp','atk','def','spa','spd','spe'];
const tier = c => c.isLegendary ? 'legendary' : c.isMythical ? 'mythical' : c.evolvesFrom ? (c.evolvesTo.length ? 'middle' : 'final') : c.evolvesTo.length ? 'base' : 'standalone';
const aliases = {
  overgrow: ['Last Leaf', 'Grass attacks grow stronger when health is low.'],
  blaze: ['Banked Ember', 'Fire attacks grow stronger when health is low.'],
  torrent: ['Undertow Heart', 'Water attacks grow stronger when health is low.'],
  swarm: ['Colony Will', 'Bug attacks grow stronger when health is low.'],
  static: ['Crackle Coat', 'Contact attackers may become paralysed.'],
  'volt-absorb': ['Storm Reservoir', 'Electric hits restore health instead of dealing damage.'],
  'thick-fat': ['Dense Mantle', 'Insulating tissue reduces incoming Fire and Ice damage.'],
  guts: ['Defiant Blood', 'Burn or paralysis strengthens physical attacks.'],
  'shed-skin': ['Fresh Hide', 'Periodically has a chance to shed burn or paralysis.'],
  sturdy: ['Last Bastion', 'Survives a single hit from full health with at least one health.'],
  'keen-eye': ['Far Sight', 'Reserved; not assigned because it has no Arena implementation.'],
  levitate: ['Driftborne', 'Floats above Ground attacks and terrain effects.'],
  synchronize: ['Shared Echo', 'Returns received burn or paralysis to the attacker.'],
  'rough-skin': ['Bristle Guard', 'Contact attackers take damage from hard bristles.'],
  'solid-rock': ['Layered Shell', 'Layered armour softens super-effective hits.'],
  'clear-body': ['Steady Form', 'Entry intimidation cannot lower its Attack.'],
  'water-veil': ['Dew Mantle', 'A wet protective film prevents burns.'],
  'swift-swim': ['Current Rider', 'Moves faster in rain or on water.'],
  'compound-eyes': ['Facet Focus', 'Multiple lenses improve move accuracy.'],
  'speed-boost': ['Gathering Pace', 'Builds speed the longer it remains active.'],
  'natural-cure': ['Quiet Renewal', 'Switching out clears burn and paralysis.'],
  pressure: ['Sovereign Weight', 'Its presence lengthens the opponent\'s move cooldowns.'],
  intimidate: ['Dominant Bearing', 'Entry lowers the opponent\'s Attack until it switches.'],
  'magic-guard': ['Unbroken Aura', 'Only direct attacks can damage it.'],
  'snow-cloak': ['Rime Shroud', 'Improves dodging in hail or on snow and ice.'],
  chlorophyll: ['Sunstride', 'Sunlight and grassy Pitch terrain increase speed.'],
};
delete aliases['keen-eye'];
write('abilities.json', Object.fromEntries(Object.entries(aliases).map(([mechanicId,[name,description]]) => [mechanicId,{ mechanicId,name,description }])));
const byType = { normal: 'guts', fire: 'blaze', water: 'torrent', grass: 'overgrow', electric: 'static', ice: 'thick-fat', fighting: 'guts', poison: 'shed-skin', ground: 'sturdy', flying: 'speed-boost', psychic: 'synchronize', bug: 'swarm', rock: 'solid-rock', ghost: 'levitate', dragon: 'pressure', dark: 'intimidate', steel: 'clear-body' };
const secondByType = { normal: 'natural-cure', fire: 'clear-body', water: 'swift-swim', grass: 'chlorophyll', electric: 'volt-absorb', ice: 'snow-cloak', fighting: 'sturdy', poison: 'rough-skin', ground: 'rough-skin', flying: 'clear-body', psychic: 'magic-guard', bug: 'compound-eyes', rock: 'sturdy', ghost: 'synchronize', dragon: 'shed-skin', dark: 'pressure', steel: 'sturdy' };
const roots = { normal:'hearth',fire:'cinder',water:'rill',grass:'briar',electric:'arc',ice:'rime',fighting:'knuckle',poison:'caustic',ground:'loam',flying:'zephyr',psychic:'glyph',bug:'chitin',rock:'shale',ghost:'wisp',dragon:'elder',dark:'gloam',steel:'rivet' };
const moves = [];
const kits = {};
for (const type of typeNames) {
  const baseId = 200001 + typeNames.indexOf(type)*10;
  const specs = [
    ['flick','physical',45,'melee'], ['rush','physical',85,'dash'],
    ['shot','special',60,'projectile'], ['bloom','special',85,'area'],
    ['beam','special',90,'projectile'], ['cleave','physical',90,'melee'],
  ];
  kits[type] = [];
  for (const [i,[suffix,damageClass,power,shape]] of specs.entries()) {
    const name = `${roots[type]}-${suffix}`;
    const kind = type==='fire' && i===2 ? 'burn' : type==='electric' && i===2 ? 'paralysis' : null;
    const effectText = kind==='burn' ? 'May burn the target.' : kind==='paralysis' ? 'May paralyze the target.' : 'Deals direct damage.';
    const move = { id: baseId+i, name, displayName: name.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' '), type, damageClass, power, accuracy: i===4 ? 90 : 100, priority: 0, effectChance: kind ? 20 : null, effectText, description: `${shape==='projectile' ? 'Sends a straight' : shape==='area' ? 'Unfurls a delayed' : shape==='dash' ? 'Rushes into contact with a' : 'Strikes nearby with a'} ${type} attack.${kind ? ` Has a 20% chance to cause ${kind}.` : ''}`, expectedShape: shape, expectedStatus: kind };
    moves.push(move); kits[type].push(move);
  }
}
const utilities = [
  { id: 200901, name: 'woven-bastion', displayName: 'Woven Bastion', type: 'normal', effectText: 'A protective barrier blocks the next hit.', description: 'Blocks the next hit within three seconds.', expectedShape: 'shield' },
  { id: 200902, name: 'wild-resolve', displayName: 'Wild Resolve', type: 'normal', effectText: 'Raises inner resolve.', description: 'Raises Speed or Attack for five seconds, according to the creature\'s stats.', expectedShape: 'buff' },
];
for (const u of utilities) moves.push({ ...u, damageClass:'status',power:null,accuracy:null,priority:0,effectChance:null,expectedStatus:null });
write('moves.json', moves);
const lines = fs.readFileSync(path.join(dir,'families.txt'),'utf8').split(/\r?\n/).filter(l=>l&&!l.startsWith('#'));
const records = [];
let familyNumber=0;
const familyMap = {};
for (const line of lines) {
  const [family,animal,habitat,role,namesText,typesText,briefText] = line.split('|');
  const names = namesText.split(',');
  const types = typesText.split(';').map(s=>s.split('/'));
  const briefs = briefText.split(';');
  if (names.length!==types.length || names.length!==briefs.length) throw Error(`Malformed family ${family}`);
  const branch = family.endsWith('.alt');
  const ordinaryFamily = !['solitary','legendary','mythical'].includes(family) && !branch;
  if (ordinaryFamily) familyNumber++;
  const familyId = branch ? family.slice(0,-4) : ordinaryFamily ? family : names[0].toLowerCase();
  const baseIndex = records.length;
  names.forEach((displayName,index)=> {
    const id=100001+records.length;
    const rarity=['legendary','mythical'].includes(family)?family:'ordinary';
    const evolvesFrom = branch ? familyMap[familyId][1].id : index ? id-1 : null;
    const evolvesTo = index<names.length-1 ? [id+1] : [];
    const data = { id, number:records.length+1, name:displayName.toLowerCase(), displayName, rosterId:'originals', contentVersion:1, familyId, animal, habitat, role, rarity, types:types[index], evolvesFrom, evolvesTo, isLegendary:rarity==='legendary',isMythical:rarity==='mythical',isBaby: ordinaryFamily&&familyNumber<=7&&index===0, visualBrief:briefs[index].trim(), description:briefs[index].trim(), sprite:null,spriteBack:null,animFront:null,animBack:null,artwork:null, generation:0, height:null,weight:null,captureRate:null,chainId:100000+baseIndex,genus:`${animal[0].toUpperCase()+animal.slice(1)} creature`,evolution:evolvesFrom?{ trigger:'level-up',item:null,heldItem:null }:null };
    data.stage=tier(data);
    if (branch) data.chainId=familyMap[familyId][0].chainId;
    data.abilities = [...new Set([byType[data.types[0]],secondByType[data.types[1]||data.types[0]]])];
    const pool=reference.filter(c=>tier(c)===data.stage).map(c=>c.bst).sort((a,b)=>a-b);
    // A stable stratified distribution, calibrated by tier without copying a
    // reference species or giving every final evolution the same power.
    const percentile=((data.number*37)%101)/100;
    const parent=records.find(c=>c.id===evolvesFrom);
    const rawBst=pool[Math.round(percentile*(pool.length-1))];
    // Avoid inheriting exceptional 670+ ordinary totals whose reference species
    // have strong drawback abilities. Evolutions must still increase total power.
    const ceiling=rarity==='ordinary'?600:680;
    const bst=Math.min(ceiling,Math.max(rawBst,parent?parent.bst+20:0));
    const w=weights[role].map((v,i)=>Math.max(5,v+((data.number*(i+3))%7)-3));
    const sum=w.reduce((a,b)=>a+b,0);
    const values=w.map(v=>Math.floor(bst*v/sum));
    let remainder=bst-values.reduce((a,b)=>a+b,0);
    for(let i=0;remainder>0;i=(i+1)%6,remainder--) values[i]++;
    data.stats=Object.fromEntries(statKeys.map((k,i)=>[k,values[i]])); data.bst=bst;
    const kit=kits[data.types[0]], secondary=kits[data.types[1]||'normal'];
    const basic=data.stage==='base';
    const special=role==='special'||role==='utility';
    let loadout;
    if(role==='defense'||role==='utility') loadout=[kit[special?2:0],secondary[special?3:1],...utilities];
    else loadout=[kit[special?(basic?2:4):(basic?0:5)],kit[special?3:1],secondary[special?2:0],kits.normal[special?4:5],...utilities];
    loadout=[...new Map(loadout.map(m=>[m.id,m])).values()];
    data.moves=loadout.map((m,i)=>({id:m.id,name:m.name,level:1+i*8})); data.tmMoves=[];
    records.push(data);
  });
  if(ordinaryFamily) familyMap[familyId]=records.slice(baseIndex);
  if(branch) familyMap[familyId][1].evolvesTo.push(records[baseIndex].id);
}
// Branch additions do not change a middle stage's tier. Validate, never silently
// reassign existing IDs: the authored row order is stable after draft publication.
if(records.length!==150) throw Error(`Expected 150 records, found ${records.length}`);
write('roster.json',records);
const manifest = records.map(c=>({id:c.id,slug:c.name,number:c.number,status:'planned',front:null,back:null,animatedFront:null,animatedBack:null,visualReview:null}));
// A later asset production run owns this manifest. Never overwrite its progress.
const manifestPath=path.join(dir,'assets.json');
if(!fs.existsSync(manifestPath)) write('assets.json',manifest);
else {
  const existing=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
  if(existing.some((m,i)=>m.id!==manifest[i]?.id||m.slug!==manifest[i]?.slug)||existing.length!==manifest.length) throw Error('Stable asset identities changed');
}
console.log(`Compiled ${records.length} design records, ${moves.length} local moves and ${Object.keys(aliases).length} supported ability labels.`);
