// Seasonfall Beds: one market order per day. Delivering the asked
// crop from the harvest basket pays its shelf price plus a bonus.

import { CROPS, CROP_IDS, SEASONS } from './config.js';

export function makeOrder(rng, day) {
  const seasonId = SEASONS[Math.floor((day - 1) / 7)].id;
  const seasonal = CROP_IDS.filter((id) => CROPS[id].best.includes(seasonId));
  const kind = rng.next() < 0.65 ? rng.pick(seasonal) : rng.pick(CROP_IDS);
  const qty = 2 + rng.int(3);
  const base = qty * CROPS[kind].price;
  const bonus = 12;
  return { kind, qty, base, bonus, reward: base + bonus, daysLeft: 2, done: false };
}

export function orderProgress(state) {
  if (!state.order) return 0;
  return Math.min(state.order.qty, state.basket[state.order.kind] || 0);
}

export function canDeliver(state) {
  return state.order && !state.order.done && orderProgress(state) >= state.order.qty;
}

export function deliverOrder(state) {
  if (!canDeliver(state)) return 0;
  state.basket[state.order.kind] -= state.order.qty;
  state.coins += state.order.reward;
  state.earned += state.order.reward;
  state.order.done = true;
  state.ordersDone += 1;
  return state.order.reward;
}
