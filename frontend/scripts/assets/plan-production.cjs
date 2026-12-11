const fs=require('node:fs'),path=require('node:path');
const roster=require('../../src/content/originals/roster.json');
const assets=require('../../src/content/originals/assets.json');
const first=require('./batch-01.json');
const approved=new Set(first.map(j=>j.slug));
const common=first.find(j=>j.slug==='thimblereed').prompt.split('ONE original creature')[0];
const jobs=roster.filter(c=>!approved.has(c.name)).map(c=>({
  slug:c.name,id:c.id,number:c.number,
  source:`../docs/original-creatures/batch-02/source/${c.name}.png`,
  prompt:common+`ONE original creature ${c.displayName}. Animal foundation: ${c.animal}. Evolution stage: ${c.stage}. Types: ${c.types.join(' and ')}. Exact character design: ${c.visualBrief} Habitat: ${c.habitat}. Translate this into a readable, charming original wildlife monster with clear eyes and anatomy. Keep identical limb, horn, fin, feather and marking counts across all twelve drawings. Anatomy-specific idle: breathe, blink, gently move the tail/ears/antennae/fins as appropriate. For swimming/floating animals, body stays level and in place while fins/tentacles articulate. Rear six drawings must show the back anatomy and rear of head, with face turned away to the right. No scenery, no floor, no ground shadow, no effects outside creature. Actual transparent RGBA alpha-zero backdrop throughout, including spaces between limbs; NEVER white background. Every cell must contain only this same species, no text.`
}));
const output=path.join(__dirname,'batch-02.json');
if(fs.existsSync(output))throw Error('Production plan already exists; preserve its authored prompts.');
fs.writeFileSync(output,JSON.stringify(jobs,null,2)+'\n');
console.log(`${jobs.length} production sheets planned; ${assets.filter(a=>a.status==='complete').length} existing species preserved.`);
