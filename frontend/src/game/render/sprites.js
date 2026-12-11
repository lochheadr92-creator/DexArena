import { parseGIF, decompressFrames } from "gifuct-js";
import { idbGet, idbPut, STORE_SPRITES } from "@/lib/idb";
import { animations } from "@/game/config";
import { originalAssets } from "@/content/originals";

const cache = new Map();
export const spriteReport = { fallbacks: [], decoded: [] };

export const spriteKey = (creatureId, facing) => originalAssets[creatureId]
  ? `originals:v1:${originalAssets[creatureId].assetVersion || 'missing'}:${creatureId}:${facing}`
  : `${creatureId}:${facing}`;
export const getSprite = (key) => cache.get(key);

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`image failed ${url}`));
    img.src = url;
  });
}

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function composeFrames(buffer) {
  const gif = parseGIF(buffer);
  const frames = decompressFrames(gif, true);
  const W = gif.lsd.width;
  const H = gif.lsd.height;
  const work = makeCanvas(W, H);
  const wctx = work.getContext("2d", { willReadFrequently: true });
  const temp = makeCanvas(W, H);
  const tctx = temp.getContext("2d");
  const out = [];
  const delays = [];
  let prev = null;
  for (const f of frames) {
    if (prev && prev.disposalType === 2) wctx.clearRect(prev.dims.left, prev.dims.top, prev.dims.width, prev.dims.height);
    const img = new ImageData(new Uint8ClampedArray(f.patch), f.dims.width, f.dims.height);
    temp.width = f.dims.width;
    temp.height = f.dims.height;
    tctx.putImageData(img, 0, 0);
    wctx.drawImage(temp, f.dims.left, f.dims.top);
    out.push(new Uint8ClampedArray(wctx.getImageData(0, 0, W, H).data));
    delays.push(f.delay > 0 ? f.delay : 100);
    prev = f;
  }
  return { width: W, height: H, frames: out, delays };
}

function entryFromStored(stored) {
  const canvases = stored.frames.map((data) => {
    const c = makeCanvas(stored.width, stored.height);
    c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(data), stored.width, stored.height), 0, 0);
    return c;
  });
  const total = stored.delays.reduce((a, b) => a + b, 0);
  return { kind: "anim", frames: canvases, delays: stored.delays, total, width: stored.width, height: stored.height };
}

export async function ensureSprite(creature, facing) {
  const key = spriteKey(creature.id, facing);
  if (cache.has(key)) return cache.get(key);
  const t0 = performance.now();
  const animUrl = facing === "front" ? creature.animFront : creature.animBack;
  const staticUrl = facing === "front" ? creature.sprite : creature.spriteBack;
  let entry = null;
  let source = "static";
  if (animations.animatedSprites && animUrl) {
    try {
      let stored = await idbGet(STORE_SPRITES, key).catch(() => null);
      if (creature.rosterId === 'originals' && stored?.url !== animUrl) stored = null;
      if (stored) source = "idb";
      else {
        const res = await fetch(animUrl);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        stored = { key, creatureId: creature.id, url: animUrl, ...composeFrames(await res.arrayBuffer()), cachedAt: Date.now() };
        idbPut(STORE_SPRITES, stored).catch(() => {});
        source = "network";
      }
      entry = entryFromStored(stored);
      if (creature.rosterId === 'originals' && (entry.frames.length !== originalAssets[creature.id]?.frameCount || entry.width !== 96 || entry.height !== 96 || entry.delays.some(d => d !== originalAssets[creature.id]?.frameDelayMs))) throw new Error('Invalid original animation');
    } catch (err) {
      if (creature.rosterId === 'originals') throw new Error(`${creature.displayName} ${facing} animation failed: ${err.message}`);
      spriteReport.fallbacks.push({ id: creature.id, name: creature.name, facing, reason: err.message });
    }
  }
  if (!entry) {
    if (creature.rosterId === 'originals' && (!staticUrl || (animations.animatedSprites && !animUrl))) throw new Error(`Missing original artwork: ${creature.displayName}`);
    try {
      const img = await loadImage(staticUrl);
      entry = { kind: "static", img, width: img.naturalWidth, height: img.naturalHeight, frames: [img], delays: [1000], total: 1000 };
      if (animations.animatedSprites && animUrl && !spriteReport.fallbacks.some((f) => f.id === creature.id && f.facing === facing)) {
        spriteReport.fallbacks.push({ id: creature.id, name: creature.name, facing, reason: "no animated url" });
      }
    } catch (err) {
      if (creature.rosterId === 'originals') throw err;
      entry = { kind: "none", frames: [], delays: [], total: 1, width: 1, height: 1 };
    }
  }
  entry.key = key;
  entry.ms = performance.now() - t0;
  entry.source = source;
  cache.set(key, entry);
  spriteReport.decoded.push({ id: creature.id, name: creature.name, facing, frames: entry.frames.length, ms: +entry.ms.toFixed(1), source, size: `${entry.width}x${entry.height}` });
  return entry;
}

export function frameFor(entry, timeMs) {
  if (!entry || !entry.frames.length) return null;
  if (entry.frames.length === 1 || !animations.animationsEnabled) return entry.frames[0];
  let t = timeMs % entry.total;
  for (let i = 0; i < entry.delays.length; i++) {
    t -= entry.delays[i];
    if (t < 0) return entry.frames[i];
  }
  return entry.frames[entry.frames.length - 1];
}

export function clearSpriteMemory() {
  cache.clear();
  spriteReport.fallbacks.length = 0;
  spriteReport.decoded.length = 0;
}
