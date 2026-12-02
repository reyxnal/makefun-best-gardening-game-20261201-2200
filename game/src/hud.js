// Seasonfall Beds: the heads-up display - coin purse, season
// calendar, seed inventory, harvest basket, daily order and tools.
// Big type and icons so every panel reads at thumbnail size.

import { VIEW_W, SEASONS, DAYS_PER_SEASON, CROPS, CROP_IDS, TOOLS, TOOL_LABELS, CAN_CAPACITY } from './config.js';
import { seasonOfDay } from './world.js';
import { orderProgress, canDeliver } from './orders.js';
import { roundRect, drawCropIcon } from './render.js';

export const ZONES = {
  seedRows: {},
  buyButtons: {},
  toolButtons: {},
  sellButton: { x: 1046, y: 356, w: 200, h: 40 },
  deliverButton: { x: 1046, y: 522, w: 200, h: 34 },
  endDayButton: { x: 1046, y: 640, w: 200, h: 48 },
};

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(26,40,20,0.92)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffe97a';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 14, y + 28);
}

function seasonIcon(ctx, seasonId, x, y, size) {
  if (seasonId === 'spring') {
    ctx.fillStyle = '#ff8fb2';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * size * 0.32, y + Math.sin(a) * size * 0.32, size * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe97a';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else if (seasonId === 'summer') {
    ctx.fillStyle = '#ffd24d';
    ctx.beginPath();
    ctx.arc(x, y, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * size * 0.5, y + Math.sin(a) * size * 0.5);
      ctx.lineTo(x + Math.cos(a) * size * 0.72, y + Math.sin(a) * size * 0.72);
      ctx.stroke();
    }
  } else if (seasonId === 'autumn') {
    ctx.fillStyle = '#e07b2a';
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.3, size * 0.52, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - size * 0.2, y + size * 0.4);
    ctx.lineTo(x + size * 0.2, y - size * 0.4);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#bfe8ff';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * size * 0.5, y - Math.sin(a) * size * 0.5);
      ctx.lineTo(x + Math.cos(a) * size * 0.5, y + Math.sin(a) * size * 0.5);
      ctx.stroke();
    }
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(26,40,20,0.94)';
  ctx.fillRect(0, 0, VIEW_W, 92);
  ctx.fillStyle = '#ffd24d';
  ctx.beginPath();
  ctx.arc(44, 46, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a00';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', 44, 57);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins}`, 80, 60);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#b6ff9e';
  ctx.fillText(`SCORE ${state.earned}`, 80, 84);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`DAY ${state.day}/28`, 250, 58);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#9be2ff';
  ctx.fillText(state.weather ? state.weather.name.toUpperCase() : '', 252, 84);

  // season calendar: four season chips plus seven day dots
  const season = seasonOfDay(state.day);
  const dayInSeason = ((state.day - 1) % DAYS_PER_SEASON) + 1;
  SEASONS.forEach((s, i) => {
    const x = 458 + i * 124;
    const active = s.id === season.id;
    ctx.fillStyle = active ? '#ffe97a' : 'rgba(255,255,255,0.16)';
    roundRect(ctx, x, 12, 116, 52, 10);
    ctx.fill();
    seasonIcon(ctx, s.id, x + 22, 38, 24);
    ctx.fillStyle = active ? '#20301c' : '#ffffff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(s.name, x + 42, 44);
  });
  for (let i = 0; i < DAYS_PER_SEASON; i++) {
    ctx.fillStyle = i < dayInSeason ? '#ffe97a' : 'rgba(255,255,255,0.3)';
    ctx.beginPath();
    ctx.arc(500 + i * 30, 80, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(`${season.name} DAY ${dayInSeason}/7`, 720, 86);
  ctx.fillStyle = '#9be2ff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`TEMP ${season.temp}`, 880, 86);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('SEASONFALL BEDS', VIEW_W - 20, 42);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#b6ff9e';
  ctx.fillText('Plant - Water - Harvest - Deliver', VIEW_W - 20, 70);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#9be2ff';
  ctx.fillText(`TOMORROW: ${state.forecast ? state.forecast.name.toUpperCase() : ''}`, VIEW_W - 20, 88);
  ctx.textAlign = 'left';
}

function drawSeedPanel(ctx, state) {
  panel(ctx, 14, 108, 232, 300, 'SEEDS');
  CROP_IDS.forEach((id, i) => {
    const y = 172 + i * 60;
    ZONES.seedRows[id] = { x: 24, y: y - 24, w: 150, h: 52 };
    ZONES.buyButtons[id] = { x: 182, y: y - 22, w: 52, h: 44 };
    if (state.tool === id) {
      ctx.fillStyle = 'rgba(255,233,122,0.25)';
      roundRect(ctx, 22, y - 26, 216, 54, 9);
      ctx.fill();
    }
    drawCropIcon(ctx, id, 52, y, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`${CROPS[id].name}`, 82, y - 2);
    ctx.font = 'bold 22px sans-serif';
    ctx.fillStyle = '#ffe97a';
    ctx.fillText(`x ${state.seeds[id]}`, 82, y + 22);
    ctx.fillStyle = '#3f9e2e';
    roundRect(ctx, 182, y - 22, 52, 44, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+${CROPS[id].seedCost}c`, 208, y + 7);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#9be2ff';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText(`Water can: ${state.canWater}/${CAN_CAPACITY}`, 28, 394);
}

function drawBasketPanel(ctx, state) {
  panel(ctx, 1034, 108, 232, 300, 'HARVEST BASKET');
  CROP_IDS.forEach((id, i) => {
    const y = 168 + i * 48;
    drawCropIcon(ctx, id, 1066, y, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(`${CROPS[id].name}`, 1094, y + 7);
    ctx.fillStyle = '#ffe97a';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${state.basket[id]}`, 1248, y + 8);
    ctx.textAlign = 'left';
  });
  const b = ZONES.sellButton;
  ctx.fillStyle = '#3f9e2e';
  roundRect(ctx, b.x, b.y, b.w, b.h, 9);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL ALL (Q)', b.x + b.w / 2, b.y + 28);
  ctx.textAlign = 'left';
}

function drawOrderPanel(ctx, state) {
  panel(ctx, 1034, 420, 232, 140, "TODAY'S ORDER");
  if (!state.order) return;
  const order = state.order;
  drawCropIcon(ctx, order.kind, 1072, 476, 40);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`${order.qty} x ${CROPS[order.kind].name}`, 1104, 472);
  ctx.font = 'bold 18px sans-serif';
  ctx.fillStyle = '#ffe97a';
  ctx.fillText(`Pays ${order.reward}c (+${order.bonus || 0})`, 1104, 496);
  ctx.fillStyle = order.done ? '#b6ff9e' : '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(order.done ? 'DELIVERED!' : `Basket ${orderProgress(state)}/${order.qty} - ${order.daysLeft || 1}d left`, 1048, 518);
  const b = ZONES.deliverButton;
  ctx.fillStyle = canDeliver(state) ? '#3f9e2e' : 'rgba(255,255,255,0.18)';
  roundRect(ctx, b.x, b.y, b.w, b.h, 9);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DELIVER (F)', b.x + b.w / 2, b.y + 24);
  ctx.textAlign = 'left';
}

function drawToolBar(ctx, state) {
  panel(ctx, 14, 420, 232, 140, 'TOOLS');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`Compost: ${state.compost}  Mulch: ${state.mulch || 0}`, 28, 468);
  ctx.font = 'bold 17px sans-serif';
  ctx.fillStyle = '#b6ff9e';
  ctx.fillText('Keys 1-8 pick a tool', 28, 494);
  ctx.fillText('E uses it on a bed', 28, 518);
  ctx.fillText('Mulch slows drying', 28, 542);

  const startX = 262;
  TOOLS.forEach((tool, i) => {
    const x = startX + i * 88;
    const y = 640;
    ZONES.toolButtons[tool] = { x, y, w: 82, h: 64 };
    ctx.fillStyle = state.tool === tool ? '#ffe97a' : 'rgba(26,40,20,0.92)';
    roundRect(ctx, x, y, 82, 64, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.stroke();
    const ink = state.tool === tool ? '#20301c' : '#ffffff';
    if (CROP_IDS.includes(tool)) drawCropIcon(ctx, tool, x + 41, y + 24, 30);
    else {
      ctx.fillStyle = ink;
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tool === 'water' ? '~' : tool === 'harvest' ? 'V' : tool === 'mulch' ? 'M' : '+', x + 41, y + 32);
    }
    ctx.fillStyle = ink;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1} ${TOOL_LABELS[tool].split(' ')[0]}`, x + 41, y + 56);
    ctx.textAlign = 'left';
  });

  const b = ZONES.endDayButton;
  ctx.fillStyle = '#e07b2a';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('END DAY (N)', b.x + b.w / 2, b.y + 32);
  ctx.textAlign = 'left';

  ctx.fillStyle = 'rgba(26,40,20,0.85)';
  roundRect(ctx, 262, 606, 720, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('WASD move - E work bed - Q sell - F deliver - N end day - refill the can at the well', 274, 626);
}

export function drawHud(ctx, state) {
  drawTopBar(ctx, state);
  drawSeedPanel(ctx, state);
  drawBasketPanel(ctx, state);
  drawOrderPanel(ctx, state);
  drawToolBar(ctx, state);
}

export function hitZone(zone, x, y) {
  return x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h;
}
