// Explicit network operation: capture the project's actual normalized 1–493 roster.
require('./register-source.cjs');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { API_BASE, MAX_ID, normalizeCreature, flattenChain } = require('../src/lib/pokeapi');
const { normalizeMove } = require('../src/game/moveData');
const { computeStarterIds } = require('../src/lib/unlocks');
const cacheDir = path.resolve(__dirname, '../../.cache/original-reference');
const outputDir = path.resolve(__dirname, '../../docs/original-creatures');
fs.mkdirSync(cacheDir, { recursive: true });
fs.mkdirSync(outputDir, { recursive: true });
const pending = new Map();
async function get(url) {
  if (pending.has(url)) return pending.get(url);
  const work = (async () => {
    const file = path.join(cacheDir, crypto.createHash('sha256').update(url).digest('hex') + '.json');
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
    for (let attempt = 0; ; attempt++) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`${res.status}: ${url}`);
        const data = await res.json();
        fs.writeFileSync(file, JSON.stringify(data));
        return data;
      } catch (error) {
        if (attempt >= 3) throw error;
        await new Promise(resolve => setTimeout(resolve, 500 * 2 ** attempt));
      }
    }
  })();
  pending.set(url, work);
  return work;
}
async function main() {
  const queue = Array.from({ length: MAX_ID }, (_, i) => i + 1);
  const records = [];
  await Promise.all(Array.from({ length: 10 }, async () => {
    while (queue.length) {
      const id = queue.shift();
      const [pokemon, species] = await Promise.all([get(`${API_BASE}/pokemon/${id}`), get(`${API_BASE}/pokemon-species/${id}`)]);
      const nodes = flattenChain(await get(species.evolution_chain.url));
      records.push(normalizeCreature(pokemon, species, nodes));
      if (records.length % 50 === 0) console.log(`Normalized ${records.length}/${MAX_ID}`);
    }
  }));
  records.sort((a, b) => a.id - b.id);
  const starters = computeStarterIds(Object.fromEntries(records.map(c => [c.id, c])));
  const compact = records.map(c => {
    const { moves, tmMoves, sprite, spriteBack, animFront, animBack, artwork, ...data } = c;
    return { ...data, starter: starters.has(c.id) };
  });
  const reference = { capturedAt: new Date().toISOString(), source: API_BASE, normalizer: 'src/lib/pokeapi.js @ bccbff7', records: compact };
  fs.writeFileSync(path.join(outputDir, 'reference.json'), JSON.stringify(reference, null, 2) + '\n');
  const fixed = new Set([1, 4, 7, 25, 133, 143, 152, 155, 158, 179, 163, 241]);
  const creatures = records.filter(c => fixed.has(c.id));
  const ids = [...new Set([165, ...creatures.flatMap(c => [...c.moves, ...c.tmMoves].map(m => m.id))])];
  const moves = [];
  await Promise.all(Array.from({ length: 10 }, async () => {
    while (ids.length) moves.push(normalizeMove(await get(`${API_BASE}/move/${ids.shift()}`)));
  }));
  moves.sort((a,b) => a.id-b.id);
  fs.writeFileSync(path.join(outputDir, 'legacy-battle-fixture.json'), JSON.stringify({ creatures, moves }, null, 2) + '\n');
  console.log(`Captured ${records.length} species; ${starters.size} starters; ${moves.length} fixed-battle moves.`);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
