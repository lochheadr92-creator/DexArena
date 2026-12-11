require('./register-source.cjs');
const fs = require('node:fs');
const path = require('node:path');
const fixture = require('../../docs/original-creatures/legacy-battle-fixture.json');
const moveMap = Object.fromEntries(fixture.moves.map(m => [m.id, m]));
// Pin network inputs, then exercise the real prebattle and replay paths.
require('../src/game/moveData').ensureMoves = async ids => Object.fromEntries(ids.map(id => {
  if (!moveMap[id]) throw new Error(`Missing baseline move ${id}`);
  return [id, moveMap[id]];
}));
const { prepareBattle } = require('../src/game/prebattle');
const { runHeadless, summary, step } = require('../src/game/step');
const { encodeReplay, decodeReplay } = require('../src/lib/replay');
const { animations } = require('../src/game/config');
const creatures = Object.fromEntries(fixture.creatures.map(c => [c.id, c]));
const options = { creatures, unlockedIds: new Set(Object.keys(creatures).map(Number)), playerIds: [1,4,7,25,133,143], npcIds: [152,155,158,179,163,241], seed: 9001, terrainId: 'pitch', archetypeId: 'tactician', slot: 3, autoPick: true, decodeSprites: false };
function result(state) {
  let hash = 5381;
  for (const char of state.log.join('\n')) hash = ((hash * 33) ^ char.charCodeAt(0)) >>> 0;
  return { ...summary(state), logHash: hash.toString(16) };
}
async function main() {
  const state = await prepareBattle(options);
  runHeadless(state);
  const baseline = result(state);
  const replay = encodeReplay(state);
  const variants = [];
  for (const speed of [1,2,4]) {
    for (const enabled of [true,false]) {
      animations.animationsEnabled = enabled;
      const copy = await prepareBattle({ ...options, ...decodeReplay(replay) });
      while (copy.phase === 'running' && copy.tick < 36001) {
        for (let i=0; i<speed && copy.phase === 'running'; i++) step(copy);
      }
      if (JSON.stringify(result(copy)) !== JSON.stringify(baseline)) throw new Error('Replay drift');
      variants.push({ speed, animations: enabled, matches: true });
    }
  }
  const report = { sourceHead: 'bccbff7', fixture: 'legacy-battle-fixture.json', baseline, replay, variants };
  const file = path.resolve(__dirname, '../../docs/original-creatures/legacy-baseline.json');
  if (process.argv.includes('--capture')) fs.writeFileSync(file, JSON.stringify(report,null,2)+'\n');
  else {
    const expected = JSON.parse(fs.readFileSync(file,'utf8'));
    if (JSON.stringify(expected) !== JSON.stringify(report)) throw new Error('Legacy baseline changed');
  }
  console.log(JSON.stringify({ baseline, replayVariants: variants.length, matches: true }, null, 2));
}
main().catch(error => { console.error(error); process.exitCode=1; });
