// Seasonfall Beds: draws the garden itself - soil beds, crops at
// four growth stages, the gardener with watering can, the well and
// weather effects. All art is bold canvas shapes, no images.

import { VIEW_W, VIEW_H, CROPS } from './config.js';
import { bedRect, seasonOfDay } from './world.js';
import { cropStage } from './crops.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function soilColor(moisture) {
  const t = moisture / 100;
  const r = Math.round(150 - t * 62);
  const g = Math.round(102 - t * 40);
  const b = Math.round(58 - t * 24);
  return `rgb(${r},${g},${b})`;
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size * 0.34, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCropIcon(ctx, kind, x, y, size) {
  if (kind === 'carrot') {
    ctx.fillStyle = '#f07d1a';
    ctx.beginPath();
    ctx.moveTo(x - size * 0.3, y - size * 0.1);
    ctx.lineTo(x + size * 0.3, y - size * 0.1);
    ctx.lineTo(x, y + size * 0.55);
    ctx.closePath();
    ctx.fill();
    leaf(ctx, x, y - size * 0.12, size * 0.7, -0.4, '#3f9e2e');
    leaf(ctx, x, y - size * 0.12, size * 0.7, 0.4, '#57b83e');
  } else if (kind === 'tomato') {
    ctx.fillStyle = '#e63a2e';
    ctx.beginPath();
    ctx.arc(x, y + size * 0.1, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, x, y - size * 0.22, size * 0.5, 0, '#3f9e2e');
  } else if (kind === 'pumpkin') {
    ctx.fillStyle = '#f59a1d';
    ctx.beginPath();
    ctx.ellipse(x, y + size * 0.12, size * 0.52, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9740f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y + size * 0.12, size * 0.24, size * 0.4, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x - 3, y - size * 0.42, 6, size * 0.2);
  } else {
    ctx.fillStyle = '#5fbf4d';
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.22, size * 0.5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eaf7ff';
    ctx.beginPath();
    ctx.arc(x - size * 0.3, y - size * 0.3, size * 0.1, 0, Math.PI * 2);
    ctx.arc(x + size * 0.28, y + size * 0.25, size * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function featheryTop(ctx, cx, cy, size) {
  ctx.strokeStyle = '#3f9e2e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(cx + i * size * 0.3, cy - size * 0.6, cx + i * size * 0.5, cy - size);
    ctx.stroke();
  }
}

function flower(ctx, x, y, petal) {
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe97a';
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function trellis(ctx, cx, cy) {
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy + 16);
  ctx.lineTo(cx, cy - 34);
  ctx.lineTo(cx + 16, cy + 16);
  ctx.moveTo(cx - 10, cy - 8);
  ctx.lineTo(cx + 10, cy - 8);
  ctx.stroke();
}

function drawCrop(ctx, crop, cx, cy, time) {
  const stage = cropStage(crop);
  const kind = crop.kind;
  if (stage === 0) {
    // A seed mound with the first sprout breaking the soil.
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, cx, cy + 8, 16, -0.5, '#7ed957');
    leaf(ctx, cx, cy + 8, 16, 0.5, '#57b83e');
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = '#3f9e2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 12);
    ctx.lineTo(cx, cy - 8);
    ctx.stroke();
    leaf(ctx, cx, cy - 2, 24, -0.7, '#57b83e');
    leaf(ctx, cx, cy - 2, 24, 0.7, '#3f9e2e');
    leaf(ctx, cx, cy - 10, 20, 0, '#7ed957');
    return;
  }
  const sway = Math.sin(time * 2 + cx * 0.05) * 2;
  if (kind === 'carrot') {
    featheryTop(ctx, cx + sway, cy + 8, stage >= 3 ? 44 : 32);
    if (stage >= 3) {
      // The orange shoulder rises out of the soil as the root thickens.
      ctx.fillStyle = '#f07d1a';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 10, stage === 4 ? 15 : 9, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'tomato') {
    ctx.strokeStyle = '#2f7d24';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 16);
    ctx.quadraticCurveTo(cx + 8, cy - 6, cx + sway, cy - 28);
    ctx.stroke();
    leaf(ctx, cx + sway, cy - 8, 42, -0.9, '#57b83e');
    leaf(ctx, cx + sway, cy - 8, 42, 0.9, '#3f9e2e');
    leaf(ctx, cx + sway, cy - 26, 36, 0, '#7ed957');
    if (stage === 3) {
      flower(ctx, cx - 14, cy - 14, '#ffd24d');
      ctx.fillStyle = '#8fd14f';
      ctx.beginPath();
      ctx.arc(cx + 13, cy + 2, 9, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'pumpkin') {
    // A low spreading vine with broad leaves along the soil.
    ctx.strokeStyle = '#2f7d24';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 24, cy + 12);
    ctx.quadraticCurveTo(cx, cy - 2, cx + 24, cy + 10);
    ctx.stroke();
    leaf(ctx, cx - 14, cy + 6, 40, -1.1, '#57b83e');
    leaf(ctx, cx + 12, cy + 4, 44, 1.0, '#3f9e2e');
    leaf(ctx, cx, cy - 2, 38, 0.1, '#7ed957');
    if (stage === 3) {
      flower(ctx, cx - 8, cy - 12, '#ffb703');
      ctx.fillStyle = '#8fd14f';
      ctx.beginPath();
      ctx.ellipse(cx + 14, cy + 6, 12, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    trellis(ctx, cx, cy);
    ctx.strokeStyle = '#57b83e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 14);
    ctx.quadraticCurveTo(cx + 10, cy - 6, cx, cy - 26);
    ctx.stroke();
    leaf(ctx, cx - 4, cy - 6, 26, -0.8, '#7ed957');
    leaf(ctx, cx + 4, cy - 16, 24, 0.8, '#57b83e');
    if (stage === 3) {
      flower(ctx, cx - 12, cy - 18, '#ffffff');
      ctx.fillStyle = '#5fbf4d';
      ctx.beginPath();
      ctx.ellipse(cx + 10, cy - 4, 5, 11, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 4) {
    const pulse = 1 + Math.sin(time * 4 + cx) * 0.06;
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = '#ffe97a';
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 32 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    if (kind === 'tomato') {
      drawCropIcon(ctx, kind, cx - 12, cy, 34);
      drawCropIcon(ctx, kind, cx + 14, cy + 6, 28);
    } else if (kind === 'snowpea') {
      drawCropIcon(ctx, kind, cx - 10, cy - 6, 36);
      drawCropIcon(ctx, kind, cx + 12, cy + 4, 30);
    } else if (kind === 'carrot') {
      drawCropIcon(ctx, kind, cx, cy + 2, 40);
    } else {
      drawCropIcon(ctx, kind, cx, cy + 2, 60);
    }
  }
}

function drawBed(ctx, bed, index, state) {
  const r = bedRect(index);
  // Raised bed: a wooden plank frame around the soil.
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, r.x - 7, r.y - 7, r.w + 14, r.h + 14, 12);
  ctx.fill();
  ctx.strokeStyle = '#6d4a26';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r.x - 7, r.y + 6);
  ctx.lineTo(r.x + r.w + 7, r.y + 6);
  ctx.moveTo(r.x - 7, r.y + r.h - 6);
  ctx.lineTo(r.x + r.w + 7, r.y + r.h - 6);
  ctx.stroke();
  ctx.fillStyle = '#5d3d1e';
  for (const [px, py] of [[r.x - 7, r.y - 7], [r.x + r.w - 3, r.y - 7], [r.x - 7, r.y + r.h - 3], [r.x + r.w - 3, r.y + r.h - 3]]) {
    ctx.fillRect(px, py, 10, 10);
  }
  ctx.fillStyle = soilColor(bed.moisture);
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (r.h / 3) * i);
    ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 3) * i);
    ctx.stroke();
  }
  if (state.selectedBed === index) {
    ctx.strokeStyle = '#ffe97a';
    ctx.lineWidth = 4;
    roundRect(ctx, r.x - 8, r.y - 8, r.w + 16, r.h + 16, 14);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 8;
  if (bed.crop) {
    drawCrop(ctx, bed.crop, cx - 34, cy, state.time);
    drawCrop(ctx, bed.crop, cx + 34, cy, state.time);
  }
  // root-zone moisture meter with a droplet marker
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 18, r.y + r.h - 14, r.w - 26, 7);
  ctx.fillStyle = '#4db8ff';
  ctx.fillRect(r.x + 18, r.y + r.h - 14, ((r.w - 26) * bed.moisture) / 100, 7);
  ctx.fillStyle = '#4db8ff';
  ctx.beginPath();
  ctx.moveTo(r.x + 11, r.y + r.h - 20);
  ctx.lineTo(r.x + 16, r.y + r.h - 10);
  ctx.lineTo(r.x + 6, r.y + r.h - 10);
  ctx.closePath();
  ctx.fill();
  // fertility dots
  ctx.fillStyle = '#b6ff9e';
  const dots = Math.round(bed.fertility / 25);
  for (let i = 0; i < dots; i++) {
    ctx.beginPath();
    ctx.arc(r.x + 14 + i * 12, r.y + 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawGardener(ctx, state) {
  const { x, y } = state.gardener;
  const bob = Math.sin(state.time * 3) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 30, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs and body
  ctx.fillStyle = '#37507a';
  ctx.fillRect(x - 13, y + 8, 10, 22);
  ctx.fillRect(x + 3, y + 8, 10, 22);
  ctx.fillStyle = '#d9534f';
  roundRect(ctx, x - 16, y - 22 + bob, 32, 34, 8);
  ctx.fill();
  // head and straw hat
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(x, y - 32 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c24d';
  ctx.beginPath();
  ctx.ellipse(x, y - 42 + bob, 24, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 11, y - 54 + bob, 22, 12);
  // arm holding the watering can, always in hand
  const tilt = state.tool === 'water' ? -0.5 : -0.12;
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 12 + bob);
  ctx.lineTo(x + 32, y + 2 + bob);
  ctx.stroke();
  ctx.save();
  ctx.translate(x + 42, y + 8 + bob);
  ctx.rotate(tilt);
  ctx.fillStyle = '#3f8fd2';
  roundRect(ctx, -14, -8, 28, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#2f6fa8';
  ctx.fillRect(-14, -14, 28, 7);
  ctx.beginPath();
  ctx.moveTo(12, -2);
  ctx.lineTo(30, -12);
  ctx.lineTo(32, -5);
  ctx.lineTo(14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2f6fa8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-4, -14, 10, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
  if (state.tool === 'water' && state.canWater > 0) {
    ctx.strokeStyle = 'rgba(120,200,255,0.8)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const sx = x + 66 + i * 4;
      const sy = y - 2 + bob + ((state.time * 90 + i * 14) % 26);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 6, sy + 12);
      ctx.stroke();
    }
  }
}

function drawWell(ctx) {
  const x = 1006;
  const y = 588;
  ctx.fillStyle = '#8d8d94';
  roundRect(ctx, x - 44, y - 20, 88, 52, 10);
  ctx.fill();
  ctx.fillStyle = '#4db8ff';
  ctx.beginPath();
  ctx.ellipse(x, y - 20, 40, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d4a26';
  ctx.fillRect(x - 40, y - 74, 8, 56);
  ctx.fillRect(x + 32, y - 74, 8, 56);
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 72);
  ctx.lineTo(x, y - 100);
  ctx.lineTo(x + 52, y - 72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', x, y + 52);
}

function drawRain(ctx, state) {
  if (!state.weather || state.weather.id !== 'rain') return;
  ctx.strokeStyle = 'rgba(140,210,255,0.75)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 70; i++) {
    const x = (i * 173 + ((state.time * 420) % 1280)) % VIEW_W;
    const y = (i * 97 + state.time * 520) % VIEW_H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, y + 22);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(70,110,160,0.16)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

export function drawGarden(ctx, state) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 211) % VIEW_W;
    const y = 150 + ((i * 131) % 520);
    ctx.beginPath();
    ctx.ellipse(x, y, 42, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (season.id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 40; i++) {
      ctx.beginPath();
      ctx.arc((i * 167) % VIEW_W, 160 + ((i * 89) % 500), 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Gravel paths between the raised beds keep feet off the soil.
  ctx.fillStyle = 'rgba(210,190,150,0.55)';
  for (let row = 0; row < 2; row++) {
    const y = 196 + (row + 1) * 104 + row * 16 + 2;
    ctx.fillRect(258, y, 700, 12);
  }
  for (let col = 0; col < 3; col++) {
    const x = 268 + (col + 1) * 150 + col * 18 + 3;
    ctx.fillRect(x, 188, 12, 356);
  }
  state.beds.forEach((bed, i) => drawBed(ctx, bed, i, state));
  drawWell(ctx);
  drawGardener(ctx, state);
  drawRain(ctx, state);
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.font = 'bold 24px sans-serif';
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 5;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

export function drawBanner(ctx, state) {
  if (!state.banner || state.time > state.bannerUntil) return;
  ctx.fillStyle = 'rgba(24,36,18,0.88)';
  roundRect(ctx, VIEW_W / 2 - 300, 128, 600, 52, 14);
  ctx.fill();
  ctx.fillStyle = '#ffe97a';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.banner, VIEW_W / 2, 164);
}

export function drawEndScreen(ctx, state) {
  ctx.fillStyle = 'rgba(18,28,14,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#ffe97a';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEASON COMPLETE', VIEW_W / 2, 230);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(`FINAL SCORE ${state.earned}`, VIEW_W / 2, 310);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`Crops harvested: ${state.harvested}   Orders done: ${state.ordersDone}`, VIEW_W / 2, 370);
  ctx.fillText(`Coins in purse: ${state.coins}`, VIEW_W / 2, 418);
  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = '#b6ff9e';
  ctx.fillText('Press R to garden again', VIEW_W / 2, 500);
  CROP_IDS_DRAW.forEach((id, i) => {
    drawCropIcon(ctx, id, VIEW_W / 2 - 150 + i * 100, 570, 54);
  });
}

const CROP_IDS_DRAW = ['carrot', 'tomato', 'pumpkin', 'snowpea'];
export { CROPS };
