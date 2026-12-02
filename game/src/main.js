// Seasonfall Beds: entry point. Wires input, garden rules and
// drawing into one requestAnimationFrame loop; screenshot poses
// render a single frozen frame instead of playing.

import { VIEW_W, VIEW_H, TOOLS, CROP_IDS } from './config.js';
import { makeRandom, seedFromQuery } from './random.js';
import { createInput, moveVector, takeTap, takeClick } from './input.js';
import {
  createState, bedRect, nearestBed, useToolOnBed, refillCan,
  sellBasket, buySeed, endDay, stepEffects,
} from './world.js';
import { deliverOrder } from './orders.js';
import { drawGarden, drawBanner, drawEndScreen } from './render.js';
import { drawHud, ZONES, hitZone } from './hud.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const frozen = shotState();
let state = frozen || createState(makeRandom(seedFromQuery()));
const input = createInput(canvas);

function render() {
  drawGarden(ctx, state);
  drawHud(ctx, state);
  drawBanner(ctx, state);
  if (state.finished) drawEndScreen(ctx, state);
}

function handleClick(click) {
  for (const id of CROP_IDS) {
    if (ZONES.buyButtons[id] && hitZone(ZONES.buyButtons[id], click.x, click.y)) {
      buySeed(state, id);
      return;
    }
    if (ZONES.seedRows[id] && hitZone(ZONES.seedRows[id], click.x, click.y)) {
      state.tool = id;
      return;
    }
  }
  for (const tool of TOOLS) {
    if (ZONES.toolButtons[tool] && hitZone(ZONES.toolButtons[tool], click.x, click.y)) {
      state.tool = tool;
      return;
    }
  }
  if (hitZone(ZONES.sellButton, click.x, click.y)) { sellBasket(state); return; }
  if (hitZone(ZONES.deliverButton, click.x, click.y)) { deliverOrder(state); return; }
  if (hitZone(ZONES.endDayButton, click.x, click.y)) { endDay(state); return; }
  if (Math.hypot(click.x - 1006, click.y - 588) < 70) { refillCan(state); return; }
  for (let i = 0; i < state.beds.length; i++) {
    const r = bedRect(i);
    if (click.x >= r.x && click.x <= r.x + r.w && click.y >= r.y && click.y <= r.y + r.h) {
      state.selectedBed = i;
      useToolOnBed(state, i);
      return;
    }
  }
}

function update(dt) {
  if (state.finished) {
    if (takeTap(input, 'r')) state = createState(makeRandom(seedFromQuery()));
    return;
  }
  const move = moveVector(input);
  const speed = 230;
  state.gardener.x = Math.max(270, Math.min(1010, state.gardener.x + move.dx * speed * dt));
  state.gardener.y = Math.max(180, Math.min(620, state.gardener.y + move.dy * speed * dt));
  const near = nearestBed(state);
  if (near >= 0) state.selectedBed = near;

  for (let i = 0; i < TOOLS.length; i++) {
    if (takeTap(input, String(i + 1))) state.tool = TOOLS[i];
  }
  if (takeTap(input, 'e') || takeTap(input, ' ')) useToolOnBed(state, state.selectedBed);
  if (takeTap(input, 'q')) sellBasket(state);
  if (takeTap(input, 'f')) deliverOrder(state);
  if (takeTap(input, 'n')) endDay(state);
  if (takeTap(input, 'r')) state = createState(makeRandom(seedFromQuery()));

  const click = takeClick(input);
  if (click) handleClick(click);
  stepEffects(state, dt);
}

if (frozen) {
  render();
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
