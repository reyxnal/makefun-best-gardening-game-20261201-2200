// Seasonfall Beds: the garden state and every rule that changes it:
// planting, watering, harvesting, compost, the well and day turns.

import {
  BED_COLS, BED_ROWS, BED_ORIGIN_X, BED_ORIGIN_Y, BED_W, BED_H, BED_GAP_X, BED_GAP_Y,
  CAN_CAPACITY, WATER_GAIN, FERTILITY_LOSS, COMPOST_GAIN, COMPOST_PER_DAY, MULCH_EVAP_FACTOR,
  SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, CROPS, CROP_IDS,
} from './config.js';
import { plantCrop, growOneDay, isRipe, harvestValue } from './crops.js';
import { rollWeather, applyWeatherToBeds } from './weather.js';
import { makeOrder } from './orders.js';

export function bedRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  return {
    x: BED_ORIGIN_X + col * (BED_W + BED_GAP_X),
    y: BED_ORIGIN_Y + row * (BED_H + BED_GAP_Y),
    w: BED_W, h: BED_H,
  };
}

export function seasonOfDay(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function createState(rng) {
  const beds = [];
  for (let i = 0; i < BED_COLS * BED_ROWS; i++) {
    beds.push({ crop: null, moisture: 55, fertility: 80, compostPool: 0, mulched: false, pop: 0 });
  }
  const state = {
    rng,
    day: 1,
    beds,
    gardener: { x: 600, y: 600 },
    tool: 'carrot',
    selectedBed: 0,
    canWater: CAN_CAPACITY,
    coins: 20,
    earned: 0,
    seeds: { carrot: 6, tomato: 4, pumpkin: 3, snowpea: 4 },
    basket: { carrot: 0, tomato: 0, pumpkin: 0, snowpea: 0 },
    compost: 4,
    mulch: 4,
    harvested: 0,
    ordersDone: 0,
    weather: null,
    forecast: null,
    waterFx: null,
    order: null,
    particles: [],
    floaters: [],
    banner: '',
    bannerUntil: 0,
    finished: false,
    time: 0,
  };
  state.weather = rollWeather(rng);
  state.forecast = rollWeather(rng);
  state.order = makeOrder(rng, state.day);
  return state;
}

export function nearestBed(state) {
  let best = -1;
  let bestDist = Infinity;
  state.beds.forEach((bed, i) => {
    const r = bedRect(i);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const d = Math.hypot(state.gardener.x - cx, state.gardener.y - cy);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  return bestDist <= 190 ? best : -1;
}

function splash(state, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x, y,
      vx: (state.rng.next() - 0.5) * 130,
      vy: -40 - state.rng.next() * 110,
      life: 0.55 + state.rng.next() * 0.3,
      color,
    });
  }
}

function floater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color, life: 1.4 });
}

export function useToolOnBed(state, index) {
  if (index < 0 || state.finished) return;
  const bed = state.beds[index];
  const r = bedRect(index);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const tool = state.tool;
  if (CROP_IDS.includes(tool)) {
    if (bed.crop || state.seeds[tool] <= 0) return;
    state.seeds[tool] -= 1;
    bed.crop = plantCrop(tool);
    splash(state, cx, cy, '#8a5a2b', 8);
    floater(state, cx, cy - 26, CROPS[tool].name, '#ffffff');
    return;
  }
  if (tool === 'water') {
    if (state.canWater <= 0) { floater(state, cx, cy - 26, 'CAN EMPTY', '#ffd24d'); return; }
    state.canWater -= 1;
    bed.moisture = Math.min(100, bed.moisture + WATER_GAIN);
    state.waterFx = { bed: index, until: state.time + 0.7 };
    splash(state, cx, cy - 18, '#4db8ff', 16);
    return;
  }
  if (tool === 'harvest') {
    if (!bed.crop || !isRipe(bed.crop)) return;
    const kind = bed.crop.kind;
    const value = harvestValue(bed);
    state.basket[kind] += 1;
    state.harvested += 1;
    if (state.harvested % 2 === 0) state.compost += 1;
    if (state.harvested % 3 === 0) state.mulch += 1;
    bed.crop = null;
    bed.mulched = false;
    bed.fertility = Math.max(0, bed.fertility - FERTILITY_LOSS);
    splash(state, cx, cy, '#ffd24d', 14);
    floater(state, cx, cy - 30, `+1 ${CROPS[kind].name}`, '#ffe97a');
    floater(state, cx, cy - 6, `${value}c`, '#ffffff');
    return;
  }
  if (tool === 'compost') {
    if (state.compost <= 0) return;
    state.compost -= 1;
    // Compost feeds the bed gradually over the next few days.
    bed.compostPool += COMPOST_GAIN;
    splash(state, cx, cy, '#5fbf4d', 10);
    floater(state, cx, cy - 26, 'COMPOST IN', '#b6ff9e');
    return;
  }
  if (tool === 'mulch') {
    if (bed.mulched || state.mulch <= 0) return;
    state.mulch -= 1;
    bed.mulched = true;
    splash(state, cx, cy, '#e8c24d', 10);
    floater(state, cx, cy - 26, 'MULCHED', '#ffe97a');
  }
}

export function refillCan(state) {
  state.canWater = CAN_CAPACITY;
  floater(state, state.gardener.x, state.gardener.y - 56, 'CAN FULL', '#9be2ff');
}

export function sellBasket(state) {
  let total = 0;
  for (const id of CROP_IDS) {
    total += state.basket[id] * CROPS[id].price;
    state.basket[id] = 0;
  }
  if (total > 0) {
    state.coins += total;
    state.earned += total;
    floater(state, state.gardener.x, state.gardener.y - 56, `+${total} COINS`, '#ffe97a');
  }
  return total;
}

export function buySeed(state, kind) {
  const cost = CROPS[kind].seedCost;
  if (state.coins < cost) return false;
  state.coins -= cost;
  state.seeds[kind] += 1;
  return true;
}

export function endDay(state) {
  if (state.finished) return;
  const season = seasonOfDay(state.day);
  let grown = 0;
  state.beds.forEach((bed, i) => {
    const before = bed.crop ? bed.crop.growth : 0;
    const result = growOneDay(bed, season.id);
    if (result === 'frost-killed') {
      const r = bedRect(i);
      floater(state, r.x + r.w / 2, r.y + 30, 'FROST KILLED IT', '#bfe8ff');
      bed.crop = null;
    }
    if (bed.crop && bed.crop.growth > before) { grown += 1; bed.pop = 1; }
    // Hot seasons pull more water out of raised beds; mulch slows it.
    const evap = season.evaporation * (bed.mulched ? MULCH_EVAP_FACTOR : 1);
    bed.moisture = Math.max(0, bed.moisture - evap);
    if (bed.compostPool > 0) {
      const release = Math.min(COMPOST_PER_DAY, bed.compostPool);
      bed.compostPool -= release;
      bed.fertility = Math.min(100, bed.fertility + release);
    }
  });
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.day = TOTAL_DAYS;
    state.finished = true;
    state.banner = 'SEASON COMPLETE';
    return;
  }
  state.weather = state.forecast || rollWeather(state.rng);
  state.forecast = rollWeather(state.rng);
  applyWeatherToBeds(state.beds, state.weather);
  if (state.order && !state.order.done && (state.order.daysLeft || 1) > 1) {
    // An undelivered order lingers one more day, its bonus fading.
    state.order.daysLeft -= 1;
    state.order.bonus = Math.max(0, (state.order.bonus || 0) - 4);
    state.order.reward = (state.order.base || state.order.reward) + state.order.bonus;
  } else {
    state.order = makeOrder(state.rng, state.day);
  }
  const nextSeason = seasonOfDay(state.day);
  state.banner = nextSeason.id !== season.id
    ? `${nextSeason.name} BEGINS - DAY ${state.day}`
    : `DAY ${state.day} - ${state.weather.name.toUpperCase()}`;
  state.bannerUntil = state.time + 2.2;
}

export function stepEffects(state, dt) {
  state.time += dt;
  for (const bed of state.beds) bed.pop = Math.max(0, (bed.pop || 0) - dt * 1.6);
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) {
    f.y -= 26 * dt;
    f.life -= dt;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);
}
