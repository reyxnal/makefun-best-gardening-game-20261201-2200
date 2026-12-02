// Seasonfall Beds: crop growth rules, modelled on real gardens.
// Five visible stages: sprout, seedling, adult leaves, flower or
// young fruit, then ripe. Seeds need moist soil to germinate,
// established plants tolerate drier soil, soggy soil slows roots,
// frost kills warm-season crops and summer heat checks snow peas.

import { CROPS, GERMINATE_MIN, WET_MIN, ADULT_WET_MIN, SOGGY_MIN } from './config.js';

export function plantCrop(kind) {
  return { kind, growth: 0 };
}

export function cropStage(crop) {
  if (!crop) return -1;
  const ratio = crop.growth / CROPS[crop.kind].growDays;
  if (ratio >= 1) return 4;
  if (ratio >= 0.65) return 3;
  if (ratio >= 0.35) return 2;
  if (ratio >= 0.15) return 1;
  return 0;
}

export function isRipe(crop) {
  return cropStage(crop) === 4;
}

export function seasonFactor(kind, seasonId) {
  const def = CROPS[kind];
  if (def.best.includes(seasonId)) return 1.3;
  if (kind === 'snowpea' && seasonId === 'summer') return 0.45;
  if (kind === 'carrot' && seasonId === 'winter') return 0.6;
  return 0.8;
}

export function growOneDay(bed, seasonId) {
  const crop = bed.crop;
  if (!crop || isRipe(crop)) return 'none';
  const def = CROPS[crop.kind];
  if (seasonId === 'winter' && !def.frostHardy) {
    crop.growth -= 1.2;
    return crop.growth <= 0 ? 'frost-killed' : 'frost-damaged';
  }
  const stage = cropStage(crop);
  if (stage === 0 && bed.moisture < GERMINATE_MIN) return 'waiting';
  let step = seasonFactor(crop.kind, seasonId);
  const wetMin = stage >= 2 ? ADULT_WET_MIN : WET_MIN;
  if (bed.moisture < wetMin) step *= stage >= 2 ? 0.7 : 0.4;
  if (bed.moisture >= SOGGY_MIN) step *= 0.6;
  crop.growth = Math.min(def.growDays, crop.growth + step);
  return 'grew';
}

export function harvestValue(bed) {
  const def = CROPS[bed.crop.kind];
  const soilBonus = 0.7 + (bed.fertility / 100) * 0.6;
  return Math.round(def.price * soilBonus);
}
