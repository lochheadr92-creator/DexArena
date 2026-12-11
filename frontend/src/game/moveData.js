const memory = new Map();

// Only bundled moves can participate in an Original battle or replay.
export async function ensureMoves(ids, onProgress) {
  const unique = [...new Set(ids)];
  const moves = {};
  unique.forEach((id, index) => {
    if (memory.has(id)) moves[id] = memory.get(id);
    onProgress?.(index + 1, unique.length);
  });
  return moves;
}

export function registerMoves(list) {
  for (const m of list) memory.set(m.id, m);
}

export const getMoveSync = (id) => memory.get(id);
export const moveMapSnapshot = () => Object.fromEntries(memory);
