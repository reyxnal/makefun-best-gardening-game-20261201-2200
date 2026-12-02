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

function hash01(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function softShadow(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = `rgba(20,35,15,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}

function pineTree(ctx, x, baseY, h, color) {
  ctx.fillStyle = 'rgba(80,55,30,0.8)';
  ctx.fillRect(x - 2, baseY - h * 0.18, 4, h * 0.18);
  ctx.fillStyle = color;
  for (let tier = 0; tier < 3; tier++) {
    const w = h * (0.62 - tier * 0.15);
    const ty = baseY - h * (0.12 + tier * 0.3);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, ty);
    ctx.lineTo(x, ty - h * 0.38);
    ctx.lineTo(x + w / 2, ty);
    ctx.closePath();
    ctx.fill();
  }
}

function mountainRidge(ctx, points, baseY, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], baseY);
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.lineTo(points[points.length - 1][0], baseY);
  ctx.closePath();
  ctx.fill();
}

function snowCap(ctx, x, y, w, depth) {
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + depth);
  ctx.lineTo(x, y);
  ctx.lineTo(x + w / 2, y + depth);
  ctx.lineTo(x + w * 0.22, y + depth * 0.72);
  ctx.lineTo(x, y + depth * 0.92);
  ctx.lineTo(x - w * 0.22, y + depth * 0.7);
  ctx.closePath();
  ctx.fill();
}

function drawAlpineBackdrop(ctx, state, season) {
  const winter = season.id === 'winter';
  const autumn = season.id === 'autumn';
  // Far snow peaks, pale so the beds and HUD keep the contrast.
  const farPeaks = [[210, 196], [300, 128], [392, 168], [486, 112], [588, 162], [684, 120], [790, 170], [884, 126], [982, 168], [1060, 196]];
  mountainRidge(ctx, farPeaks, 200, winter ? 'rgba(148,175,200,0.85)' : 'rgba(126,158,188,0.8)');
  const snowDepth = winter ? 30 : 20;
  snowCap(ctx, 300, 128, 58, snowDepth);
  snowCap(ctx, 486, 112, 66, snowDepth + 4);
  snowCap(ctx, 684, 120, 60, snowDepth);
  snowCap(ctx, 884, 126, 56, snowDepth);
  // Nearer alpine slopes in soft meadow green.
  const slope = winter ? 'rgba(168,192,178,0.9)' : autumn ? 'rgba(150,158,92,0.9)' : 'rgba(104,168,104,0.9)';
  mountainRidge(ctx, [[210, 202], [330, 158], [470, 186], [620, 152], [770, 188], [920, 160], [1060, 202]], 204, slope);
  if (winter) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(620, 162, 90, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(330, 168, 70, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // A small alpine lake glints between the slopes.
  const lakeX = 560;
  const lakeY = 190;
  ctx.fillStyle = season.id === 'spring' ? 'rgba(150,220,255,0.95)' : 'rgba(120,195,240,0.9)';
  ctx.beginPath();
  ctx.ellipse(lakeX, lakeY, 96, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const sx = lakeX - 60 + i * 38 + Math.sin(state.time * 2 + i * 2.1) * 5;
    ctx.beginPath();
    ctx.moveTo(sx, lakeY - 2 + (i % 2) * 4);
    ctx.lineTo(sx + 18, lakeY - 2 + (i % 2) * 4);
    ctx.stroke();
  }
  // Pine forest along the foot of the slopes.
  const pineColor = winter ? 'rgba(52,92,74,0.92)' : 'rgba(34,84,48,0.92)';
  for (let i = 0; i < 26; i++) {
    const x = 228 + i * 33 + hash01(i * 13) * 14;
    if (x > lakeX - 105 && x < lakeX + 105) continue;
    pineTree(ctx, x, 204, 26 + hash01(i * 17) * 20, pineColor);
  }
  // A tiny chalet on the left slope, kept small behind the beds.
  const chX = 316;
  const chY = 186;
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(chX - 22, chY - 16, 44, 18);
  ctx.fillStyle = '#6d4a26';
  ctx.beginPath();
  ctx.moveTo(chX - 30, chY - 16);
  ctx.lineTo(chX, chY - 34);
  ctx.lineTo(chX + 30, chY - 16);
  ctx.closePath();
  ctx.fill();
  if (winter) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(chX - 30, chY - 16);
    ctx.lineTo(chX, chY - 34);
    ctx.lineTo(chX + 30, chY - 16);
    ctx.lineTo(chX + 18, chY - 16);
    ctx.lineTo(chX, chY - 28);
    ctx.lineTo(chX - 18, chY - 16);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(chX - 13, chY - 11, 8, 8);
  ctx.fillRect(chX + 5, chY - 11, 8, 8);
  // A small red barn on the right slope completes the village.
  const bX = 928;
  const bY = 188;
  ctx.fillStyle = '#b34a3a';
  ctx.fillRect(bX - 20, bY - 18, 40, 20);
  ctx.fillStyle = '#7a3a2e';
  ctx.beginPath();
  ctx.moveTo(bX - 26, bY - 18);
  ctx.lineTo(bX, bY - 34);
  ctx.lineTo(bX + 26, bY - 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f4efe6';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(bX - 8, bY - 14, 16, 16);
  ctx.beginPath();
  ctx.moveTo(bX - 8, bY - 14);
  ctx.lineTo(bX + 8, bY + 2);
  ctx.moveTo(bX + 8, bY - 14);
  ctx.lineTo(bX - 8, bY + 2);
  ctx.stroke();
  // Valley mist drifts slowly across the pine line.
  for (let i = 0; i < 4; i++) {
    const mx = ((i * 280 + state.time * 9) % (VIEW_W + 320)) - 160;
    const my = 176 + (i % 2) * 14;
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(mx, my, 120, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(mx + 60, my + 4, 80, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSkyAndBackdrop(ctx, state, season) {
  const sky = ctx.createLinearGradient(0, 92, 0, 210);
  sky.addColorStop(0, season.skyTop);
  sky.addColorStop(1, season.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 92, VIEW_W, 118);
  // The sun rides a slow arc so light feels alive between frames.
  const dayFrac = (state.time % 24) / 24;
  const sunX = 180 + dayFrac * 920;
  const sunY = 150 - Math.sin(dayFrac * Math.PI) * 34;
  ctx.fillStyle = 'rgba(255,224,130,0.35)';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd24d';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 20, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds, two depth layers.
  for (let layer = 0; layer < 2; layer++) {
    ctx.fillStyle = layer === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 4; i++) {
      const speed = layer === 0 ? 6 : 11;
      const x = ((i * 340 + state.time * speed + layer * 120) % (VIEW_W + 240)) - 120;
      const y = 112 + layer * 26 + hash01(i * 7 + layer) * 14;
      ctx.beginPath();
      ctx.ellipse(x, y, 46, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 30, y + 3, 34, 10, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 32, y + 4, 30, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Serene alpine backdrop: snow peaks, green slopes, pines, mist.
  drawAlpineBackdrop(ctx, state, season);
  ctx.strokeStyle = 'rgba(109,74,38,0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(252, 192);
  ctx.lineTo(974, 192);
  ctx.stroke();
  for (let x = 262; x < 970; x += 44) {
    ctx.fillStyle = 'rgba(138,90,43,0.75)';
    ctx.fillRect(x, 180, 7, 20);
  }
}

function drawAmbientLife(ctx, state, season) {
  // A butterfly wanders the beds; autumn sheds leaves; spring blooms.
  const bx = 640 + Math.sin(state.time * 0.7) * 260;
  const by = 330 + Math.cos(state.time * 1.1) * 70;
  const flap = Math.sin(state.time * 18) * 0.7;
  ctx.save();
  ctx.translate(bx, by);
  ctx.fillStyle = '#ff8fb2';
  ctx.beginPath();
  ctx.ellipse(-7, 0, 8, 5, flap, 0, Math.PI * 2);
  ctx.ellipse(7, 0, 8, 5, -flap, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20301c';
  ctx.fillRect(-1.5, -5, 3, 10);
  ctx.restore();
  if (season.id === 'spring') {
    for (let i = 0; i < 22; i++) {
      const x = 270 + hash01(i * 11) * 690;
      const y = 200 + hash01(i * 13) * 350;
      ctx.fillStyle = i % 2 ? '#ffb7d5' : '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (season.id === 'autumn') {
    ctx.fillStyle = 'rgba(224,123,42,0.85)';
    for (let i = 0; i < 14; i++) {
      const x = 270 + ((i * 97 + state.time * 26) % 700);
      const y = 200 + ((i * 61 + state.time * 38) % 350);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(state.time * 2 + i);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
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

function drawCrop(ctx, crop, cx, cy, time, pop) {
  const stage = cropStage(crop);
  const kind = crop.kind;
  const popScale = 1 + (pop || 0) * 0.16;
  ctx.save();
  ctx.translate(cx, cy + 14);
  ctx.scale(popScale, popScale);
  ctx.translate(-cx, -(cy + 14));
  if (stage === 0) {
    // A seed mound with the first sprout breaking the soil.
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    leaf(ctx, cx, cy + 8, 16, -0.5, '#7ed957');
    leaf(ctx, cx, cy + 8, 16, 0.5, '#57b83e');
    ctx.restore();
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
    ctx.restore();
    return;
  }
  const sway = Math.sin(time * 2.2 + cx * 0.05) * 3 + Math.sin(time * 5.1 + cy) * 0.8;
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
    // A garden stake with twine ties holds the vine upright.
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy + 16);
    ctx.lineTo(cx - 7, cy - 32);
    ctx.stroke();
    ctx.strokeStyle = '#d9c9a3';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy - 10);
    ctx.lineTo(cx + 2, cy - 12);
    ctx.moveTo(cx - 11, cy - 24);
    ctx.lineTo(cx + 2, cy - 26);
    ctx.stroke();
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
    ctx.strokeStyle = '#7ed957';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx + 26, cy + 2, 6, 0, Math.PI * 1.6);
    ctx.stroke();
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
    ctx.strokeStyle = '#a5e88f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + 12, cy - 22, 5, 0, Math.PI * 1.7);
    ctx.arc(cx - 12, cy - 14, 4, 0, Math.PI * 1.5);
    ctx.stroke();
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
  ctx.restore();
}

function drawBed(ctx, bed, index, state) {
  const r = bedRect(index);
  softShadow(ctx, r.x + r.w / 2 + 6, r.y + r.h + 12, r.w * 0.58, 10, 0.22);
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
  // Wood grain streaks along the planks.
  ctx.strokeStyle = 'rgba(70,45,20,0.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    const gy = r.y - 4 + hash01(index * 31 + i) * (r.h + 8);
    ctx.beginPath();
    ctx.moveTo(r.x - 5, gy);
    ctx.lineTo(r.x + r.w * (0.3 + hash01(i * 7 + index) * 0.6), gy + 1.5);
    ctx.stroke();
  }
  ctx.fillStyle = soilColor(bed.moisture);
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  // Soil clumps give the bed a dug, real texture.
  for (let i = 0; i < 16; i++) {
    const sx = r.x + 10 + hash01(index * 41 + i * 3) * (r.w - 20);
    const sy = r.y + 8 + hash01(index * 43 + i * 5) * (r.h - 30);
    ctx.fillStyle = hash01(i + index) > 0.5 ? 'rgba(255,235,200,0.13)' : 'rgba(30,18,8,0.16)';
    ctx.beginPath();
    ctx.ellipse(sx, sy, 4 + hash01(i * 9) * 5, 2.6, hash01(i) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 10, r.y + (r.h / 3) * i);
    ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 3) * i);
    ctx.stroke();
  }
  if (bed.mulched) {
    // Straw mulch: pale strokes lying over the soil surface.
    ctx.strokeStyle = 'rgba(232,194,77,0.85)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 22; i++) {
      const sx = r.x + 8 + hash01(index * 53 + i * 7) * (r.w - 24);
      const sy = r.y + 6 + hash01(index * 59 + i * 11) * (r.h - 26);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 12 + hash01(i * 3) * 10, sy + 2);
      ctx.stroke();
    }
  }
  if (seasonOfDay(state.day).id === 'winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(r.x + 8 + hash01(index * 61 + i) * (r.w - 16), r.y + 3 + hash01(i * 17) * 6, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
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
    drawCrop(ctx, bed.crop, cx - 34, cy, state.time, bed.pop);
    drawCrop(ctx, bed.crop, cx + 34, cy, state.time, bed.pop);
  }
  // root-zone moisture meter with a droplet marker
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 18, r.y + r.h - 14, r.w - 26, 7);
  ctx.fillStyle = '#4db8ff';
  ctx.fillRect(r.x + 18, r.y + r.h - 14, ((r.w - 26) * bed.moisture) / 100, 7);
  // fertility bar above it, leaf-green
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 18, r.y + r.h - 24, r.w - 26, 6);
  ctx.fillStyle = '#8fe388';
  ctx.fillRect(r.x + 18, r.y + r.h - 24, ((r.w - 26) * bed.fertility) / 100, 6);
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
  // legs, boots and body with a garden apron
  ctx.fillStyle = '#37507a';
  ctx.fillRect(x - 13, y + 8, 10, 22);
  ctx.fillRect(x + 3, y + 8, 10, 22);
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(x - 15, y + 27, 13, 6);
  ctx.fillRect(x + 2, y + 27, 13, 6);
  ctx.fillStyle = '#d9534f';
  roundRect(ctx, x - 16, y - 22 + bob, 32, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#7a9a5b';
  roundRect(ctx, x - 11, y - 14 + bob, 22, 26, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 6, y + 2 + bob, 12, 8);
  // head and straw hat
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(x, y - 32 + bob, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20301c';
  ctx.beginPath();
  ctx.arc(x - 4, y - 34 + bob, 1.8, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 34 + bob, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 29 + bob, 5, 0.2, Math.PI - 0.2);
  ctx.stroke();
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
  if (state.waterFx && state.time < state.waterFx.until && state.canWater >= 0) {
    // Droplets arc from the spout down onto the bed being watered.
    const r = bedRect(state.waterFx.bed);
    const tx = r.x + r.w / 2;
    const ty = r.y + r.h / 2;
    const sx0 = x + 72;
    const sy0 = y - 6 + bob;
    ctx.fillStyle = 'rgba(120,200,255,0.9)';
    for (let i = 0; i < 14; i++) {
      const t = (i / 14 + state.time * 1.6) % 1;
      const px = sx0 + (tx - sx0) * t;
      const py = sy0 + (ty - sy0) * t - Math.sin(t * Math.PI) * 34;
      ctx.beginPath();
      ctx.arc(px, py, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(160,220,255,0.7)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const rr = 8 + ((state.time * 40 + i * 12) % 26);
      ctx.beginPath();
      ctx.ellipse(tx, ty + 10, rr, rr * 0.32, 0, 0, Math.PI * 2);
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
  // rope and bucket hanging in the well mouth
  ctx.strokeStyle = '#d9c9a3';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 78);
  ctx.lineTo(x, y - 44);
  ctx.stroke();
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 44);
  ctx.lineTo(x + 10, y - 44);
  ctx.lineTo(x + 7, y - 30);
  ctx.lineTo(x - 7, y - 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', x, y + 52);
}

function drawCompostPile(ctx, state) {
  const x = 1150;
  const y = 596;
  softShadow(ctx, x, y + 16, 52, 9, 0.22);
  ctx.fillStyle = '#5d3d1e';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 52, 20, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#6d4a26';
  ctx.beginPath();
  ctx.ellipse(x - 12, y - 2, 30, 14, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 30 + i * 14, y + 6);
    ctx.lineTo(x - 24 + i * 14, y - 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`COMPOST ${state.compost}`, x, y + 38);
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
  // Puddles glint on the gravel paths while it rains.
  for (let i = 0; i < 8; i++) {
    const x = 300 + hash01(i * 19) * 640;
    const y = 240 + hash01(i * 23) * 300;
    ctx.fillStyle = 'rgba(160,220,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,245,255,0.7)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(x, y, 6 + ((state.time * 22 + i * 9) % 16), 2.4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawCow(ctx, x, y, time, flip) {
  const graze = Math.sin(time * 0.9 + x * 0.05) * 3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 26, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4efe6';
  roundRect(ctx, -24, -12, 48, 24, 10);
  ctx.fill();
  ctx.fillStyle = '#8a5a3a';
  ctx.beginPath();
  ctx.ellipse(-8, -4, 10, 7, 0.4, 0, Math.PI * 2);
  ctx.ellipse(10, 2, 8, 6, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(-18, 10, 6, 10);
  ctx.fillRect(12, 10, 6, 10);
  ctx.save();
  ctx.translate(26, -6 + graze);
  ctx.rotate(0.5 + graze * 0.03);
  ctx.fillStyle = '#f4efe6';
  roundRect(ctx, -4, -6, 18, 12, 5);
  ctx.fill();
  ctx.fillStyle = '#e8b7b0';
  ctx.beginPath();
  ctx.ellipse(12, 4, 5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#20301c';
  ctx.beginPath();
  ctx.arc(4, -2, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#d8cfc0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, -8);
  ctx.quadraticCurveTo(-30, 2, -27, 12 + Math.sin(time * 2 + x) * 2);
  ctx.stroke();
  ctx.restore();
}

function drawSheep(ctx, x, y, time) {
  const graze = Math.sin(time * 1.1 + x * 0.07) * 2.4;
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.ellipse(x, y + 11, 18, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7f3e8';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(x - 14 + i * 6, y - 4 + (i % 2) * 3, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5a4a3a';
  ctx.fillRect(x - 12, y + 4, 4, 8);
  ctx.fillRect(x + 8, y + 4, 4, 8);
  ctx.save();
  ctx.translate(x + 18, y - 2 + graze);
  ctx.rotate(0.45);
  ctx.fillStyle = '#5a4a3a';
  roundRect(ctx, -3, -5, 13, 10, 4);
  ctx.fill();
  ctx.restore();
}

function drawChicken(ctx, x, y, time, seed) {
  const walk = Math.sin(time * 0.35 + seed * 2.4) * 16;
  const peck = Math.max(0, Math.sin(time * 2.6 + seed * 3.1)) * 0.5;
  ctx.save();
  ctx.translate(x + walk, y);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(0, 7, 9, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = seed % 2 ? '#f7f3e8' : '#d9a05b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-8, -2);
  ctx.lineTo(-14, -8);
  ctx.lineTo(-6, -7);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.translate(8, -4);
  ctx.rotate(peck);
  ctx.fillStyle = seed % 2 ? '#f7f3e8' : '#d9a05b';
  ctx.beginPath();
  ctx.arc(2, -2, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e63a2e';
  ctx.beginPath();
  ctx.arc(2, -7, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f59a1d';
  ctx.beginPath();
  ctx.moveTo(6, -2);
  ctx.lineTo(11, -1 + peck * 4);
  ctx.lineTo(6, 1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawAmbientGardener(ctx, x, y, time, kind) {
  const bob = Math.sin(time * 2.2 + x * 0.04) * 1.4;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(0.72, 0.72);
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 26, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a5a6a';
  ctx.fillRect(-10, 6, 8, 18);
  ctx.fillRect(2, 6, 8, 18);
  ctx.fillStyle = kind === 'hoe' ? '#5b8a4a' : kind === 'basket' ? '#c98a3a' : '#5a7fa8';
  roundRect(ctx, -13, -18, 26, 28, 7);
  ctx.fill();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(0, -26, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c24d';
  ctx.beginPath();
  ctx.ellipse(0, -34, 18, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 6;
  if (kind === 'hoe') {
    const swing = Math.sin(time * 2.4) * 7;
    ctx.beginPath();
    ctx.moveTo(10, -8);
    ctx.lineTo(22, 4 + swing * 0.4);
    ctx.stroke();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(22, 2 + swing * 0.4);
    ctx.lineTo(34, 22 + swing);
    ctx.stroke();
    ctx.strokeStyle = '#9aa3a8';
    ctx.beginPath();
    ctx.moveTo(34, 22 + swing);
    ctx.lineTo(42, 26 + swing);
    ctx.stroke();
  } else if (kind === 'basket') {
    ctx.beginPath();
    ctx.moveTo(10, -8);
    ctx.lineTo(24, 2);
    ctx.stroke();
    ctx.fillStyle = '#b07a3a';
    ctx.beginPath();
    ctx.moveTo(16, 2);
    ctx.lineTo(34, 2);
    ctx.lineTo(30, 16);
    ctx.lineTo(20, 16);
    ctx.closePath();
    ctx.fill();
    drawCropIcon(ctx, 'carrot', 25, 0, 16);
  } else {
    ctx.beginPath();
    ctx.moveTo(10, -8);
    ctx.lineTo(24, 2);
    ctx.stroke();
    ctx.fillStyle = '#3f8fd2';
    roundRect(ctx, 22, -2, 20, 15, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(120,200,255,0.85)';
    for (let i = 0; i < 5; i++) {
      const t = (i / 5 + time * 1.4) % 1;
      ctx.beginPath();
      ctx.arc(44 + t * 12, 2 + t * 16, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPasture(ctx, state, season) {
  const y0 = 550;
  ctx.fillStyle = season.id === 'winter' ? 'rgba(226,238,230,0.85)' : 'rgba(112,176,86,0.85)';
  roundRect(ctx, 252, y0, 520, 52, 12);
  ctx.fill();
  ctx.strokeStyle = season.grass;
  ctx.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    const x = 262 + hash01(i * 43) * 500;
    const y = y0 + 8 + hash01(i * 47) * 40;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2, y - 6);
    ctx.stroke();
  }
  if (season.id === 'spring') {
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 ? '#ffb7d5' : '#ffffff';
      ctx.beginPath();
      ctx.arc(270 + hash01(i * 53) * 480, y0 + 10 + hash01(i * 59) * 34, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(138,90,43,0.9)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(256, y0 + 12);
  ctx.lineTo(768, y0 + 12);
  ctx.moveTo(256, y0 + 26);
  ctx.lineTo(768, y0 + 26);
  ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  for (let x = 266; x < 766; x += 52) ctx.fillRect(x, y0 + 4, 7, 30);
  drawCow(ctx, 330, y0 + 30, state.time, false);
  drawCow(ctx, 640, y0 + 34, state.time + 2, true);
  drawSheep(ctx, 450, y0 + 34, state.time);
  drawSheep(ctx, 520, y0 + 28, state.time + 1);
  drawSheep(ctx, 720, y0 + 30, state.time + 3);
  drawChicken(ctx, 400, y0 + 42, state.time, 1);
  drawChicken(ctx, 560, y0 + 44, state.time, 2);
  drawChicken(ctx, 700, y0 + 44, state.time, 3);
  drawAmbientGardener(ctx, 286, y0 + 30, state.time, 'hoe');
  drawAmbientGardener(ctx, 486, y0 + 30, state.time + 1.4, 'water');
  drawAmbientGardener(ctx, 748, y0 + 30, state.time + 2.6, 'basket');
}

export function drawGarden(ctx, state) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = season.ground;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawSkyAndBackdrop(ctx, state, season);
  // Grass texture: short blades scattered over the ground.
  ctx.strokeStyle = season.grass;
  ctx.lineWidth = 2;
  for (let i = 0; i < 130; i++) {
    const x = 256 + hash01(i * 29) * 712;
    const y = 196 + hash01(i * 31) * 372;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2, y - 6 - hash01(i * 7) * 5);
    ctx.stroke();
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
  ctx.fillStyle = 'rgba(120,100,70,0.5)';
  for (let i = 0; i < 60; i++) {
    const x = 262 + hash01(i * 37) * 692;
    const y = 200 + hash01(i * 41) * 344;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  state.beds.forEach((bed, i) => drawBed(ctx, bed, i, state));
  drawPasture(ctx, state, season);
  drawAmbientLife(ctx, state, season);
  drawWell(ctx);
  drawCompostPile(ctx, state);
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
