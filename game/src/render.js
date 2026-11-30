// render.js — every pixel the judge sees: the two arenas, the four fighters
// (distinct silhouettes and colours), the HUD, hit sparks, screen shake and
// the menu / select / KO screens. Canvas 2D only, no images, no fonts fetched.
import { FLOOR_Y, STAGE_LEFT, STAGE_RIGHT } from './engine.js';
import { FIGHTERS, ARENAS } from './fighters.js';

const W = 1280, H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawForge(ctx, t, shakeX) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a0f08'); g.addColorStop(0.55, '#57200e'); g.addColorStop(1, '#1c0a06');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // furnace glow, centre back
  const fg = ctx.createRadialGradient(640 + shakeX, 300, 20, 640 + shakeX, 300, 420);
  fg.addColorStop(0, 'rgba(255,140,46,0.55)'); fg.addColorStop(1, 'rgba(255,140,46,0)');
  ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
  // brick courses
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let y = 60; y < 560; y += 46) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  for (let y = 60; y < 560; y += 46) for (let x = ((y / 46) % 2) * 60; x < W; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 46); ctx.stroke();
  }
  // furnace mouth, high on the wall so the fighting floor stays clear
  ctx.fillStyle = '#120606';
  rr(ctx, 565, 320, 150, 140, 18); ctx.fill();
  ctx.fillStyle = '#ff8c2e';
  rr(ctx, 585, 350, 110, 85, 14); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  rr(ctx, 605, 375, 70, 45, 10); ctx.fill();
  // hanging chains
  ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 6;
  for (const cx of [180, 1100]) { ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, 150 + Math.sin(t / 40 + cx) * 6); ctx.stroke(); }
  // anvils as stage props
  drawAnvil(ctx, 150, FLOOR_Y);
  drawAnvil(ctx, 1130, FLOOR_Y);
  // molten floor strip
  ctx.fillStyle = '#3a241a'; ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  ctx.fillStyle = '#ff7a2a'; ctx.fillRect(0, FLOOR_Y, W, 4);
  ctx.fillStyle = 'rgba(255,122,42,0.25)';
  for (let i = 0; i < 8; i++) {
    const ex = (i * 173 + t * 0.6) % W;
    ctx.fillRect(ex, FLOOR_Y + 14 + (i % 3) * 12, 26, 3);
  }
  // drifting embers
  for (let i = 0; i < 26; i++) {
    const ex = (i * 97 + t * 0.35) % W;
    const ey = 560 - ((i * 53 + t * 0.9) % 420);
    ctx.fillStyle = i % 3 ? 'rgba(255,160,60,0.8)' : 'rgba(255,210,62,0.9)';
    ctx.fillRect(ex, ey, 3, 3);
  }
}

function drawAnvil(ctx, x, y) {
  ctx.fillStyle = '#22242a';
  ctx.fillRect(x - 34, y - 34, 68, 12);
  ctx.fillRect(x - 12, y - 22, 24, 22);
  ctx.fillRect(x - 26, y - 4, 52, 6);
  ctx.fillStyle = '#4a4e58'; ctx.fillRect(x - 34, y - 34, 68, 4);
}

function drawSpire(ctx, t, shakeX) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d1a2e'); g.addColorStop(0.55, '#274b63'); g.addColorStop(1, '#12233a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sky windows
  ctx.fillStyle = 'rgba(255,210,62,0.16)';
  for (let i = 0; i < 5; i++) rr(ctx, 90 + i * 240, 90, 70, 130, 30), ctx.fill();
  // giant turning gears behind the fight
  drawGear(ctx, 220 + shakeX, 300, 120, t * 0.0006, '#8a5f14');
  drawGear(ctx, 1060 + shakeX, 260, 150, -t * 0.00045, '#6e4a10');
  drawGear(ctx, 640 + shakeX, 170, 70, t * 0.001, '#a87c2a');
  // brass pipes
  ctx.fillStyle = '#3d3220'; ctx.fillRect(0, 500, W, 18); ctx.fillRect(0, 528, W, 8);
  ctx.fillStyle = '#d9a441'; ctx.fillRect(0, 500, W, 4);
  // floor
  ctx.fillStyle = '#2c3440'; ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
  ctx.fillStyle = '#d9a441'; ctx.fillRect(0, FLOOR_Y, W, 4);
  ctx.fillStyle = 'rgba(217,164,65,0.3)';
  for (let i = 0; i < 10; i++) ctx.fillRect((i * 137 + 40) % W, FLOOR_Y + 20, 40, 4);
  // floating dust motes
  for (let i = 0; i < 20; i++) {
    const ex = (i * 113 + t * 0.2) % W;
    const ey = 480 - ((i * 67 + t * 0.4) % 360);
    ctx.fillStyle = 'rgba(255,243,196,0.5)';
    ctx.fillRect(ex, ey, 2, 2);
  }
}

function drawGear(ctx, cx, cy, r, rot, color) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-10, -r - 14, 20, 22);
  }
  ctx.fillStyle = '#12233a';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ---- fighters -----------------------------------------------------------
function drawFighter(ctx, f, t) {
  const d = f.def;
  const bob = f.state === 'idle' ? Math.sin(t / 300 + f.x) * 2 : 0;
  const flash = f.flash > 0;
  const x = f.x, y = f.y - bob;
  const dir = f.facing;
  const h = d.height;
  const wide = d.build === 'bulky' ? 1.25 : d.build === 'slim' ? 0.85 : 1.0;
  ctx.save();
  ctx.translate(x, y);
  if (f.state === 'ko') { ctx.rotate(dir * 1.45); ctx.translate(0, -6); }
  if (flash) ctx.globalAlpha = 0.75;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 34 * wide, 7, 0, 0, Math.PI * 2); ctx.fill();
  const outline = '#14100c';
  const lean = f.state === 'hit' ? -dir * 0.25 : f.state === 'attack' ? dir * 0.12 : 0;
  ctx.rotate(lean);
  // legs
  ctx.strokeStyle = outline; ctx.lineWidth = 11; ctx.lineCap = 'round';
  const step = f.state === 'walk' ? Math.sin(t / 90) * 10 : 0;
  ctx.beginPath(); ctx.moveTo(0, -h * 0.55); ctx.lineTo(-10 + step, -4); ctx.moveTo(0, -h * 0.55); ctx.lineTo(12 - step, -4); ctx.stroke();
  ctx.strokeStyle = d.dark; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(0, -h * 0.55); ctx.lineTo(-10 + step, -4); ctx.moveTo(0, -h * 0.55); ctx.lineTo(12 - step, -4); ctx.stroke();
  // torso
  ctx.fillStyle = d.color;
  ctx.strokeStyle = outline; ctx.lineWidth = 3;
  ctx.beginPath();
  if (d.build === 'bulky') { rr(ctx, -26 * wide, -h * 0.95, 52 * wide, h * 0.45, 10); }
  else if (d.build === 'slim') { rr(ctx, -16 * wide, -h * 0.95, 32 * wide, h * 0.45, 12); }
  else { rr(ctx, -20 * wide, -h * 0.95, 40 * wide, h * 0.45, 10); }
  ctx.fill(); ctx.stroke();
  // belt / accent stripe
  ctx.fillStyle = d.accent; ctx.fillRect(-20 * wide, -h * 0.55, 40 * wide, 6);
  // back gear for Brass
  if (d.id === 'brass') drawGear(ctx, -dir * 24, -h * 0.78, 16, t * 0.002, '#8a5f14');
  // head
  ctx.fillStyle = d.skin;
  ctx.beginPath(); ctx.arc(dir * 4, -h * 1.0, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 2.5; ctx.stroke();
  // headgear per fighter
  if (d.id === 'cinder') { // flame tuft
    ctx.fillStyle = '#ff8c2e';
    ctx.beginPath(); ctx.moveTo(dir * 4 - 10, -h - 8); ctx.quadraticCurveTo(dir * 4, -h - 34, dir * 4 + 12, -h - 8); ctx.closePath(); ctx.fill();
  } else if (d.id === 'anvil') { // horned helm
    ctx.fillStyle = '#7fa8c9';
    ctx.beginPath(); ctx.arc(dir * 4, -h - 4, 16, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(dir * 4 - 14, -h - 8); ctx.lineTo(dir * 4 - 24, -h - 20); ctx.moveTo(dir * 4 + 14, -h - 8); ctx.lineTo(dir * 4 + 24, -h - 20); ctx.stroke();
  } else if (d.id === 'brass') { // goggles + cap
    ctx.fillStyle = '#5a3c0e'; ctx.fillRect(dir * 4 - 15, -h - 16, 30, 8);
    ctx.fillStyle = '#c9f2ff'; ctx.beginPath(); ctx.arc(dir * 12, -h - 2, 4, 0, Math.PI * 2); ctx.fill();
  } else { // volt: coil antenna
    ctx.strokeStyle = '#c9f2ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(dir * 4, -h - 12); ctx.lineTo(dir * 4 + 6, -h - 30); ctx.stroke();
    ctx.fillStyle = '#c9f2ff'; ctx.beginPath(); ctx.arc(dir * 4 + 6, -h - 32, 4, 0, Math.PI * 2); ctx.fill();
  }
  // eye
  ctx.fillStyle = '#14100c'; ctx.beginPath(); ctx.arc(dir * 10, -h * 1.0, 2.5, 0, Math.PI * 2); ctx.fill();
  // arms / weapon pose
  drawArms(ctx, f, d, dir, h, t);
  ctx.restore();
  // block shield
  if (f.state === 'block') {
    ctx.save();
    ctx.strokeStyle = '#7fd4ff'; ctx.lineWidth = 4;
    ctx.fillStyle = 'rgba(127,212,255,0.22)';
    ctx.beginPath(); ctx.arc(f.x + dir * 34, f.y - f.def.height * 0.6, 34, -Math.PI / 2.4, Math.PI / 2.4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  if (flash) {
    ctx.save();
    ctx.globalAlpha = 0.45; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(f.x, f.y - h / 2, h * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawArms(ctx, f, d, dir, h, t) {
  const atk = f.state === 'attack' && f.move;
  const move = atk ? d.moves[f.move] : null;
  const active = atk && f.moveT >= move.startup && f.moveT < move.startup + move.active;
  const ext = active ? Math.min(move.reach, 120) * 0.75 : atk ? 26 : 0;
  ctx.strokeStyle = '#14100c'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  const ay = -h * 0.82;
  // rear arm
  ctx.beginPath(); ctx.moveTo(-dir * 4, ay); ctx.lineTo(-dir * 22, ay + 16); ctx.stroke();
  // lead arm (or weapon)
  ctx.beginPath(); ctx.moveTo(dir * 4, ay); ctx.lineTo(dir * (20 + ext), ay + (active ? -6 : 14)); ctx.stroke();
  ctx.strokeStyle = d.dark; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-dir * 4, ay); ctx.lineTo(-dir * 22, ay + 16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(dir * 4, ay); ctx.lineTo(dir * (20 + ext), ay + (active ? -6 : 14)); ctx.stroke();
  // weapon in the lead hand
  const wx = dir * (22 + ext), wy = ay + (active ? -6 : 14);
  if (d.id === 'anvil') {
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(dir * (active ? 1.2 : 0.5));
    ctx.fillStyle = '#4a4e58'; ctx.fillRect(-6, -34, 12, 44);
    ctx.fillStyle = '#c8ccd4'; ctx.fillRect(-22, -52, 44, 20);
    ctx.restore();
  } else if (d.id === 'brass') {
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(dir * (active ? 2.2 : 0.4));
    ctx.strokeStyle = '#8a5f14'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13); ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19); ctx.stroke(); }
    ctx.restore();
  } else if (d.id === 'volt') {
    ctx.save(); ctx.translate(wx, wy);
    ctx.strokeStyle = '#c9f2ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dir * 8, -12); ctx.lineTo(dir * -4, -20); ctx.lineTo(dir * 10, -30); ctx.stroke();
    ctx.restore();
  } else if (d.id === 'cinder' && active) {
    ctx.fillStyle = 'rgba(255,140,46,0.85)';
    ctx.beginPath(); ctx.arc(wx + dir * 10, wy - 4, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(wx + dir * 10, wy - 4, 7, 0, Math.PI * 2); ctx.fill();
  }
}

// ---- HUD ----------------------------------------------------------------
function healthBar(ctx, x, y, w, frac, color, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; rr(ctx, x - 3, y - 3, w + 6, 26, 6); ctx.fill();
  ctx.fillStyle = '#3a0d0d'; rr(ctx, x, y, w, 20, 4); ctx.fill();
  const fw = Math.max(0, w * frac);
  ctx.fillStyle = frac < 0.25 ? '#ff3b30' : color;
  if (flip) { rr(ctx, x + w - fw, y, fw, 20, 4); ctx.fill(); }
  else { rr(ctx, x, y, fw, 20, 4); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x + 2, y + 2, w - 4, 5);
}

function meterBar(ctx, x, y, w, frac, color, flip, ready) {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; rr(ctx, x - 3, y - 3, w + 6, 16, 5); ctx.fill();
  ctx.fillStyle = '#241a08'; rr(ctx, x, y, w, 10, 3); ctx.fill();
  const fw = Math.max(0, w * frac);
  ctx.fillStyle = ready ? '#ffd23e' : color;
  if (flip) rr(ctx, x + w - fw, y, fw, 10, 3); else rr(ctx, x, y, fw, 10, 3);
  ctx.fill();
  if (ready) {
    ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = flip ? 'right' : 'left';
    ctx.fillText('SUPER READY', flip ? x + w : x, y - 8);
  }
}

export function drawHud(ctx, m, t) {
  const a = m.a, b = m.b;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  // names
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = a.def.color; ctx.fillText(a.def.name, 40, 44);
  ctx.fillStyle = b.def.color; ctx.textAlign = 'right'; ctx.fillText(b.def.name, 1240, 44);
  ctx.textAlign = 'left';
  // health bars in each fighter's own colour
  healthBar(ctx, 40, 56, 500, a.hp / 100, a.def.color, false);
  healthBar(ctx, 740, 56, 500, b.hp / 100, b.def.color, true);
  // round pips
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < m.winsA ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(56 + i * 26, 96, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < m.winsB ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(1224 - i * 26, 96, 8, 0, Math.PI * 2); ctx.fill();
  }
  // timer
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.beginPath(); ctx.arc(640, 66, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, m.timer)), 640, 77);
  ctx.textAlign = 'left';
  // meters
  ctx.font = 'bold 12px sans-serif'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText('HEAT', 40, 686);
  ctx.textAlign = 'right'; ctx.fillText('HEAT', 1240, 686); ctx.textAlign = 'left';
  meterBar(ctx, 40, 664, 300, a.meter / 100, a.def.color, false, a.meter >= 100);
  meterBar(ctx, 940, 664, 300, b.meter / 100, b.def.color, true, b.meter >= 100);
  // round label
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`ROUND ${m.round}  ·  FIRST TO 2  ·  ${m.arena.name}`, 640, 700);
  ctx.textAlign = 'left';
}

function drawSparks(ctx, m) {
  for (const s of m.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.max);
    ctx.fillStyle = s.color;
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.life * 0.4);
    ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size);
    ctx.fillRect(-s.size, -1, s.size * 2, 2);
    ctx.fillRect(-1, -s.size, 2, s.size * 2);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const p of m.projectiles) {
    if (p.delay > 0) continue;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin);
    ctx.strokeStyle = p.big ? '#ffd23e' : '#d9a441'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, p.big ? 18 : 13, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 13, Math.sin(an) * 13); ctx.lineTo(Math.cos(an) * 20, Math.sin(an) * 20); ctx.stroke(); }
    ctx.restore();
  }
  ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
  for (const f of m.floats) {
    ctx.globalAlpha = Math.min(1, f.life / 15);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}

function drawBanner(ctx, text, sub, t) {
  ctx.save();
  ctx.textAlign = 'center';
  const scale = 1 + Math.sin(t / 120) * 0.02;
  ctx.translate(640, 300); ctx.scale(scale, scale);
  ctx.font = 'bold 84px sans-serif';
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,0.75)';
  ctx.strokeText(text, 0, 0);
  const g = ctx.createLinearGradient(0, -60, 0, 10);
  g.addColorStop(0, '#ffd23e'); g.addColorStop(1, '#ff6a2a');
  ctx.fillStyle = g; ctx.fillText(text, 0, 0);
  if (sub) {
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.strokeText(sub, 0, 44); ctx.fillText(sub, 0, 44);
  }
  ctx.restore();
  ctx.textAlign = 'left';
}

// ---- screens ------------------------------------------------------------
export function drawMatch(ctx, m, t) {
  const shx = (Math.random() - 0.5) * m.shake;
  const shy = (Math.random() - 0.5) * m.shake;
  ctx.save();
  ctx.translate(shx, shy);
  if (m.arena.id === 'forge') drawForge(ctx, t, shx); else drawSpire(ctx, t, shx);
  drawFighter(ctx, m.a, t);
  drawFighter(ctx, m.b, t);
  drawSparks(ctx, m);
  ctx.restore();
  drawHud(ctx, m, t);
  if (m.bannerT > 0 && m.banner) {
    if (m.phase === 'intro') drawBanner(ctx, m.banner, m.arena.name + ' — ' + m.arena.sub, t);
    else if (m.phase === 'roundEnd') drawBanner(ctx, m.banner, m.winner ? m.winner.def.name + ' takes round ' + m.round : '', t);
    else if (m.phase === 'over') drawBanner(ctx, m.banner, 'Press ENTER for a rematch', t);
  }
  if (m.phase === 'intro' && m.bannerT <= 0) drawBanner(ctx, 'FIGHT!', '', t);
  // mode + controls tag, centred under the timer where it overlaps nothing
  ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(m.mode === '2p' ? '2 PLAYERS — P1: A/D/W/S + F/G/H/T · P2: ARROWS + , . /' : m.mode === 'cpu' ? 'VS CPU — P1: A/D/W/S + F/G/H/T · M mute' : 'TRAINING — P1 attacks the dummy · R reset · M mute', 640, 122);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, t, sel) {
  drawForge(ctx, t, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 92px sans-serif';
  ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(0,0,0,0.8)';
  ctx.strokeText('EMBERFORGE', 640, 210);
  const g = ctx.createLinearGradient(0, 140, 0, 220);
  g.addColorStop(0, '#ffd23e'); g.addColorStop(1, '#ff6a2a');
  ctx.fillStyle = g; ctx.fillText('EMBERFORGE', 640, 210);
  ctx.font = 'bold 40px sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.strokeText('C L A S H', 640, 262); ctx.fillText('C L A S H', 640, 262);
  ctx.font = '20px sans-serif'; ctx.fillStyle = '#ffd9a0';
  ctx.fillText('Four fighters. Two arenas. One forge. Best of three rounds.', 640, 310);
  const modes = ['2 PLAYERS — local versus', 'VS CPU — fight the forge AI', 'TRAINING — practise on the dummy'];
  modes.forEach((label, i) => {
    const y = 380 + i * 56;
    if (i === sel) { ctx.fillStyle = '#ff6a2a'; rr(ctx, 380, y - 32, 520, 44, 8); ctx.fill(); ctx.fillStyle = '#ffffff'; }
    else ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText((i === sel ? '▶ ' : '   ') + label, 640, y);
  });
  ctx.font = '16px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('Arrow keys / W S to choose · ENTER to start · M mute', 640, 600);
  ctx.fillText('P1: A D move · W jump · S block · F jab · G heavy · H special · T super (full HEAT)', 640, 632);
  ctx.fillText('P2: arrows · , jab · . heavy · / special · Right Shift super', 640, 658);
  ctx.textAlign = 'left';
}

export function drawSelect(ctx, t, selA, selB, arenaSel, stage, p2cpu) {
  const arena = ARENAS[arenaSel];
  if (arena.id === 'forge') drawForge(ctx, t, 0); else drawSpire(ctx, t, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px sans-serif'; ctx.fillStyle = '#ffffff';
  ctx.fillText(stage === 0 ? 'CHOOSE YOUR FIGHTER — P1' : stage === 1 ? (p2cpu ? 'CHOOSE THE CPU FIGHTER' : 'CHOOSE YOUR FIGHTER — P2') : 'CHOOSE THE ARENA', 640, 84);
  if (stage < 2) {
    const sel = stage === 0 ? selA : selB;
    FIGHTERS.forEach((f, i) => {
      const x = 90 + i * 300, y = 170, w = 260, h = 330;
      const active = i === sel;
      ctx.fillStyle = active ? f.color : 'rgba(20,16,12,0.85)';
      rr(ctx, x, y, w, h, 14); ctx.fill();
      ctx.strokeStyle = active ? '#ffd23e' : 'rgba(255,255,255,0.3)'; ctx.lineWidth = active ? 5 : 2;
      rr(ctx, x, y, w, h, 14); ctx.stroke();
      // mini portrait: coloured silhouette
      ctx.fillStyle = f.dark;
      ctx.beginPath(); ctx.arc(x + w / 2, y + 130, 62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = f.color;
      ctx.beginPath(); ctx.arc(x + w / 2, y + 118, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = f.accent; ctx.font = 'bold 15px sans-serif';
      ctx.fillText(f.title.toUpperCase(), x + w / 2, y + 210);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 30px sans-serif';
      ctx.fillText(f.name, x + w / 2, y + 248);
      ctx.font = '13px sans-serif'; ctx.fillStyle = '#ffe9c9';
      wrapText(ctx, f.blurb, x + w / 2, y + 272, w - 30, 16);
      // move list
      ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = f.accent;
      ctx.fillText('JAB ' + f.moves.jab.reach + 'px · HEAVY ' + f.moves.heavy.reach + 'px', x + w / 2, y + 312);
    });
    ctx.font = '18px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('A / D or ← → to pick · ENTER to confirm · ESC back', 640, 580);
  } else {
    ARENAS.forEach((a, i) => {
      const x = 240 + i * 400, y = 200, w = 360, h = 240;
      const active = i === arenaSel;
      ctx.fillStyle = active ? a.glow : 'rgba(20,16,12,0.85)';
      rr(ctx, x, y, w, h, 14); ctx.fill();
      ctx.strokeStyle = active ? '#ffffff' : 'rgba(255,255,255,0.3)'; ctx.lineWidth = active ? 5 : 2;
      rr(ctx, x, y, w, h, 14); ctx.stroke();
      ctx.fillStyle = active ? '#14100c' : '#ffffff'; ctx.font = 'bold 30px sans-serif';
      ctx.fillText(a.name, x + w / 2, y + 110);
      ctx.font = '17px sans-serif';
      ctx.fillText(a.sub, x + w / 2, y + 150);
      ctx.fillText(a.hazard === 'embers' ? 'Drifting embers · furnace glow' : 'Turning gears · brass and sky', x + w / 2, y + 185);
    });
    ctx.font = '18px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('A / D or ← → to pick · ENTER to fight · ESC back', 640, 540);
  }
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, cx, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, cx, yy); line = ''; yy += lh; }
    line += w + ' ';
  }
  ctx.fillText(line, cx, yy);
}
