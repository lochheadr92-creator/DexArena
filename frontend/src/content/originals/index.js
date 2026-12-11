import roster from './roster.json';
import moves from './moves.json';
import assets from './assets.json';
import abilityLabels from './abilities.json';

export const ORIGINAL_CONTENT_VERSION = 1;
export const ORIGINAL_ROSTER_ID = 'originals';
export const originalRoster = roster.map(c => {
  const a = assets.find(a => a.id === c.id);
  const url = field => a?.[field] ? `${a[field]}?v=${a.assetVersion}` : null;
  return { ...c, sprite: url('front'), spriteBack: url('back'), animFront: url('animatedFront'), animBack: url('animatedBack') };
});
export const originalCreatures = Object.fromEntries(originalRoster.map(c => [c.id,c]));
export const originalMoves = Object.fromEntries(moves.map(m => [m.id,m]));
export const originalAssets = Object.fromEntries(assets.map(a => [a.id,a]));
export const originalAbilityLabels = abilityLabels;
export const isOriginalMoveId = id => Number.isInteger(id) && id >= 200000;
export const originalAssetsReady = c => {
  const asset = originalAssets[c.id];
  return asset?.status === 'complete' && !!asset.visualReview && asset.visualReview.assetVersion === asset.assetVersion &&
    [asset.front,asset.back,asset.animatedFront,asset.animatedBack].every(Boolean);
};
// Explicitly bounded art exhibition; this is not the campaign unlock pool.
export const ORIGINAL_PREVIEW_SLUGS = ['reedlet','thimblereed','sedgewarden','cindrick','hearthorn','rillip','prismantis','voltrivet','breakerbill','bastilimp','drakarn','bathyridge'];
export const originalPreviewReady = c => ORIGINAL_PREVIEW_SLUGS.includes(c.name) &&
  ['review','complete'].includes(originalAssets[c.id]?.status) &&
  [c.sprite,c.spriteBack,c.animFront,c.animBack].every(Boolean);
export const originalPreviewRoster = originalRoster.filter(originalPreviewReady);
