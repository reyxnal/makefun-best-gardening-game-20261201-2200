// Seasonfall Beds: four fixed screenshot poses. Each pose builds a
// real game state through the normal rules, then freezes effects so
// the render is identical on every capture.

import { CROPS } from './config.js';
import { createState, useToolOnBed, endDay } from './world.js';
import { plantCrop } from './crops.js';
import { makeRandom } from './random.js';

function setCrop(state, index, kind, growth, moisture) {
  const bed = state.beds[index];
  bed.crop = plantCrop(kind);
  bed.crop.growth = growth;
  bed.moisture = moisture;
  bed.fertility = 75;
}

function coverPose() {
  const state = createState(makeRandom(7101));
  state.day = 9;
  state.coins = 86;
  state.earned = 132;
  state.seeds = { carrot: 4, tomato: 5, pumpkin: 3, snowpea: 2 };
  state.basket = { carrot: 2, tomato: 1, pumpkin: 0, snowpea: 0 };
  state.order = { kind: 'tomato', qty: 3, base: 48, bonus: 8, reward: 56, daysLeft: 1, done: false };
  state.forecast = { id: 'rain', name: 'Rain' };
  setCrop(state, 0, 'tomato', CROPS.tomato.growDays, 80);
  setCrop(state, 1, 'tomato', 6.4, 70);
  setCrop(state, 2, 'carrot', 3.4, 62);
  setCrop(state, 3, 'carrot', 0.5, 55);
  setCrop(state, 4, 'pumpkin', 5.2, 66);
  setCrop(state, 5, 'tomato', CROPS.tomato.growDays, 84);
  setCrop(state, 6, 'snowpea', 1.4, 58);
  setCrop(state, 8, 'carrot', CROPS.carrot.growDays, 76);
  setCrop(state, 9, 'tomato', 2.2, 64);
  state.beds[4].mulched = true;
  state.beds[6].mulched = true;
  state.beds[1].pop = 0.8;
  state.tool = 'water';
  state.canWater = 4;
  state.selectedBed = 5;
  state.gardener = { x: 640, y: 348 };
  state.time = 3.2;
  useToolOnBed(state, 5);
  return state;
}

function rainPose() {
  const state = coverPose();
  state.day = 13;
  state.weather = { id: 'rain', name: 'Rain' };
  state.coins = 136;
  state.earned = 182;
  state.basket = { carrot: 1, tomato: 0, pumpkin: 0, snowpea: 0 };
  state.order = { kind: 'tomato', qty: 3, base: 48, bonus: 8, reward: 56, daysLeft: 1, done: true };
  state.forecast = { id: 'sunny', name: 'Sunny' };
  state.ordersDone = 3;
  for (const bed of state.beds) bed.moisture = Math.min(100, bed.moisture + 30);
  state.tool = 'water';
  state.selectedBed = 1;
  state.gardener = { x: 470, y: 352 };
  state.banner = 'ORDER DELIVERED +56';
  state.bannerUntil = state.time + 9;
  state.floaters.push({ x: 640, y: 300, text: '+56 COINS', color: '#ffe97a', life: 1.2 });
  return state;
}

function pumpkinPose() {
  const state = createState(makeRandom(7202));
  state.day = 19;
  state.coins = 210;
  state.earned = 340;
  state.seeds = { carrot: 2, tomato: 1, pumpkin: 4, snowpea: 5 };
  state.basket = { carrot: 0, tomato: 0, pumpkin: 2, snowpea: 1 };
  state.order = { kind: 'pumpkin', qty: 3, base: 108, bonus: 8, reward: 116, daysLeft: 1, done: false };
  state.forecast = { id: 'dry', name: 'Dry wind' };
  state.beds[0].mulched = true;
  state.harvested = 17;
  state.ordersDone = 6;
  setCrop(state, 0, 'pumpkin', CROPS.pumpkin.growDays, 72);
  setCrop(state, 1, 'pumpkin', 9.2, 68);
  setCrop(state, 2, 'pumpkin', CROPS.pumpkin.growDays, 80);
  setCrop(state, 4, 'snowpea', 3.2, 60);
  setCrop(state, 5, 'pumpkin', 4.6, 64);
  setCrop(state, 6, 'carrot', 3.4, 57);
  setCrop(state, 8, 'pumpkin', CROPS.pumpkin.growDays, 78);
  setCrop(state, 10, 'snowpea', 0.5, 52);
  state.weather = { id: 'sunny', name: 'Sunny' };
  state.tool = 'harvest';
  state.selectedBed = 2;
  state.gardener = { x: 806, y: 352 };
  state.time = 4.1;
  useToolOnBed(state, 2);
  setCrop(state, 2, 'pumpkin', CROPS.pumpkin.growDays, 80);
  return state;
}

function endPose() {
  const state = pumpkinPose();
  state.day = 28;
  state.coins = 388;
  state.earned = 612;
  state.harvested = 41;
  state.ordersDone = 15;
  endDay(state);
  state.floaters = [];
  state.particles = [];
  state.time = 5.0;
  return state;
}

export function shotState() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot === '1') return coverPose();
  if (shot === '2') return rainPose();
  if (shot === '3') return pumpkinPose();
  if (shot === '4') return endPose();
  return null;
}
