require('./register-source.cjs');
const fs=require('node:fs');
const path=require('node:path');
const {auditOriginalPlan,distributionReport}=require('../src/content/originals/audit');
const {originalRoster,originalAssets,originalAbilityLabels,originalMoves}=require('../src/content/originals');
const {buildMoveset}=require('../src/game/moves');
const reference=require('../../docs/original-creatures/reference.json');
const report=distributionReport(reference.records);
const result=auditOriginalPlan();
for(const r of [...report.types,...report.population]) if(Math.abs(r.deviation)>2) result.errors.push(`${r.label} distribution deviates by ${r.deviation}`);
const docs=path.resolve(__dirname,'../../docs/original-creatures');
if(process.argv.includes('--write-report')) {
  fs.writeFileSync(path.resolve(__dirname,'../src/content/originals/distribution.json'),JSON.stringify(report,null,2)+'\n');
  const table=rows=>['| Measure | Reference | Scaled | Target | Actual | Deviation |','|---|---:|---:|---:|---:|---:|',...rows.map(r=>`| ${r.label} | ${r.reference} | ${r.scaled} | ${r.target} | ${r.actual} | ${r.deviation} |`)].join('\n');
  const tierRows=report.tiers.map(r=>`| ${r.tier} | ${r.reference.count} | ${r.reference.min} / ${r.reference.median} / ${r.reference.max} | ${r.reference.mean} | ${r.actual.count} | ${r.actual.min} / ${r.actual.median} / ${r.actual.max} | ${r.actual.mean} |`);
  fs.writeFileSync(path.join(docs,'DISTRIBUTION.md'),`# Draft roster distribution\n\nReference captured ${reference.capturedAt} using ${reference.normalizer}.\n\n${table(report.types)}\n\n${table(report.population)}\n\n## Base-stat totals by tier\n\n| Tier | Ref n | Ref min / median / max | Ref mean | Draft n | Draft min / median / max | Draft mean |\n|---|---:|---|---:|---:|---|---:|\n${tierRows.join('\n')}\n\nDraft stat totals sample the measured tier distribution. Evolutions gain at least 20 total points. Ordinary species cap at 600 rather than borrowing exceptional 670-point totals balanced by drawback abilities; rare species cap at 680. Individual stat allocations depend on combat role. These are initial tuning decisions, not evidence of final gameplay balance.\n`);
  const rows=originalRoster.map(c=>`| ${String(c.number).padStart(3,'0')} | ${c.displayName} | ${c.types.join(' / ')} | ${c.familyId} / ${c.stage} | ${c.rarity} | ${Object.values(c.stats).join('/')} (${c.bst}) | ${c.abilities.map(a=>originalAbilityLabels[a].name).join(', ')} | ${buildMoveset(c,originalMoves).map(m=>originalMoves[m.id].displayName).join(', ')} |`);
  fs.writeFileSync(path.join(docs,'CATALOGUE.md'),`# Original creatures — draft catalogue\n\n150 design records. Artwork and final balance are not complete. Stats: HP/Atk/Def/SpA/SpD/Speed (total). IDs 100001–100150 are separate from display numbers. Ability labels map to supported mechanic IDs in the content module.\n\n| No. | Name | Types | Family / stage | Rarity | Stats | Abilities | Automatic battle loadout |\n|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\n## Visual briefs\n\n${originalRoster.map(c=>`### ${String(c.number).padStart(3,'0')} ${c.displayName}\n\n${c.visualBrief}\n\nAnimal: ${c.animal}. Habitat: ${c.habitat}. Role: ${c.role}.\n`).join('\n')}`);
}
if(!process.argv.includes('--plan')) {
  let missing=0,unfinished=0;
  for(const c of originalRoster) {
    const a=originalAssets[c.id];
    for(const field of ['front','back','animatedFront','animatedBack']) {
      if(!a?.[field]) {missing++;continue;}
      const local=path.resolve(__dirname,'../public',a[field].replace(/^\//,''));
      if(!local.startsWith(path.resolve(__dirname,'../public/originals')+path.sep)||!fs.existsSync(local)) result.errors.push(`Invalid local asset: ${c.name}/${field}`);
    }
    if(a?.status!=='complete'||!a?.visualReview) unfinished++;
  }
  if(missing) result.errors.push(`${missing}/600 required production assets are missing`);
  if(unfinished) result.errors.push(`${unfinished}/150 species have not passed visual review`);
  // This initial gate deliberately cannot award release approval before the
  // decoding/animation checks and complete UI integration exist.
  result.errors.push('Release gate pending: asset decoding, animation checks, save/UI integration and full acceptance evidence');
}
console.log(JSON.stringify({scope:process.argv.includes('--plan')?'design/data only':'release readiness',...result},null,2));
if(result.errors.length) process.exitCode=1;
