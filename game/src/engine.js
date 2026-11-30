// engine.js — the fight itself: movement, hitboxes, block, meter, hitstop,
// rounds, timer and the KO. Pure game state, no drawing, no input devices.
// One frame = one call to stepMatch(match, inputA, inputB). All timings in frames (60fps).
import { fighterById, arenaById } from './fighters.js';

export const FLOOR_Y = 600;
export const STAGE_LEFT = 70;
export const STAGE_RIGHT = 1210;
export const ROUND_TIME = 60;
export const WIN_ROUNDS = 2;

export function makeFighterState(def, x, facing) {
  return {
    def, x, y: FLOOR_Y, vx: 0, vy: 0, facing,
    hp: 100, meter: 0, state: 'idle', // idle|walk|jump|attack|block|hit|ko|win
    stateT: 0, move: null, moveT: 0, hitDone: false,
    blocking: false, onGround: true, wins: 0, flash: 0,
  };
}

export function newMatch(idA, idB, arenaId, mode) {
  const arena = arenaById(arenaId);
  return {
    mode, // '2p' | 'cpu' | 'training'
    arena, phase: 'intro', phaseT: 0, timer: ROUND_TIME, timerT: 0,
    round: 1, winsA: 0, winsB: 0,
    a: makeFighterState(fighterById(idA), 420, 1),
    b: makeFighterState(fighterById(idB), 860, -1),
    hitstop: 0, shake: 0, sparks: [], floats: [], projectiles: [],
    banner: 'ROUND 1', bannerT: 90, winner: null, loser: null,
    log: [],
  };
}

function startRound(m) {
  m.a.x = 420; m.b.x = 860; m.a.y = m.b.y = FLOOR_Y;
  m.a.vx = m.b.vx = 0; m.a.vy = m.b.vy = 0;
  m.a.hp = m.b.hp = 100; m.a.meter = m.b.meter = 0;
  m.a.state = m.b.state = 'idle'; m.a.move = m.b.move = null;
  m.a.facing = 1; m.b.facing = -1;
  m.projectiles = []; m.sparks = []; m.floats = [];
  m.timer = ROUND_TIME; m.phase = 'intro'; m.phaseT = 0;
  m.banner = m.round === 1 ? 'ROUND 1' : m.round === 2 ? 'ROUND 2' : 'FINAL ROUND';
  m.bannerT = 90; m.winner = null; m.loser = null;
  m.hitstop = 0; m.shake = 0;
}

export function beginAttack(f, key) {
  const move = f.def.moves[key];
  if (!move) return false;
  if (key === 'super' && f.meter < 100) return false;
  if (f.state === 'attack' || f.state === 'hit' || f.state === 'ko') return false;
  f.state = 'attack'; f.move = key; f.moveT = 0; f.hitDone = false;
  if (key === 'super') f.meter = 0;
  return true;
}

function attackBox(f) {
  const move = f.def.moves[f.move];
  if (!move || f.moveT < move.startup || f.moveT >= move.startup + move.active) return null;
  const reach = move.reach;
  const x0 = f.facing === 1 ? f.x + 10 : f.x - 10 - reach;
  return { x: x0, y: f.y - f.def.height + 18, w: reach, h: 62 };
}

function bodyBox(f) {
  const w = f.def.build === 'bulky' ? 62 : f.def.build === 'slim' ? 44 : 52;
  return { x: f.x - w / 2, y: f.y - f.def.height, w, h: f.def.height };
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function addSparks(m, x, y, color, n, big) {
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2;
    const sp = (big ? 7 : 4) * (0.4 + Math.random());
    m.sparks.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1.5, life: big ? 22 : 13, max: big ? 22 : 13, color, size: big ? 5 : 3 });
  }
}

function dealHit(m, atk, def, move, isProjectile) {
  const blocked = def.blocking && def.state !== 'hit' && def.onGround &&
    ((def.facing === 1 && atk.x > def.x) || (def.facing === -1 && atk.x < def.x));
  const dmg = blocked ? 1 : move.dmg;
  def.hp = Math.max(0, def.hp - dmg);
  atk.meter = Math.min(100, atk.meter + (blocked ? 4 : 9));
  def.meter = Math.min(100, def.meter + (blocked ? 3 : 5));
  const hx = def.x + (atk.x < def.x ? -26 : 26) * def.facing * -1;
  const hy = def.y - def.def.height + 34;
  if (blocked) {
    addSparks(m, def.x + def.facing * 30, hy, '#7fd4ff', 8, false);
    m.floats.push({ x: def.x, y: def.y - def.def.height - 14, text: 'BLOCK', life: 30, color: '#7fd4ff' });
    m.hitstop = 3; m.shake = Math.max(m.shake, 2);
    def.vx = (def.x < atk.x ? -1 : 1) * 2;
  } else {
    def.state = 'hit'; def.stateT = 0; def.flash = 8;
    def.vx = (def.x < atk.x ? -1 : 1) * move.kb / def.def.weight;
    def.vy = move.type === 'slam' ? -4 : 0;
    if (move.type === 'slam') def.onGround = false;
    addSparks(m, def.x, hy, move.type === 'super' || atk.move === 'super' ? '#ffd23e' : atk.def.accent, move.dmg >= 15 ? 18 : 12, move.dmg >= 15);
    m.floats.push({ x: def.x, y: def.y - def.def.height - 14, text: String(dmg), life: 34, color: '#ffffff' });
    m.hitstop = move.dmg >= 20 ? 10 : move.dmg >= 12 ? 7 : 4;
    m.shake = Math.max(m.shake, move.dmg >= 20 ? 10 : move.dmg >= 12 ? 6 : 3);
    if (def.hp <= 0) endRound(m, atk, def);
  }
  return blocked;
}

function endRound(m, winner, loser) {
  loser.hp = 0; loser.state = 'ko'; loser.stateT = 0;
  winner.state = 'win'; winner.stateT = 0;
  m.phase = 'roundEnd'; m.phaseT = 0; m.winner = winner; m.loser = loser;
  m.banner = 'K.O.!'; m.bannerT = 120; m.shake = 14;
  addSparks(m, loser.x, loser.y - 60, '#ffd23e', 30, true);
  if (winner === m.a) m.winsA++; else m.winsB++;
  m.log.push(`round ${m.round}: ${winner.def.name} KOs ${loser.def.name}`);
}

function endRoundTimeout(m) {
  const winner = m.a.hp === m.b.hp ? (m.a.x < m.b.x ? m.a : m.b) : (m.a.hp > m.b.hp ? m.a : m.b);
  const loser = winner === m.a ? m.b : m.a;
  loser.state = 'ko'; loser.stateT = 0;
  winner.state = 'win'; winner.stateT = 0;
  m.phase = 'roundEnd'; m.phaseT = 0; m.winner = winner; m.loser = loser;
  m.banner = 'TIME UP'; m.bannerT = 120;
  if (winner === m.a) m.winsA++; else m.winsB++;
  m.log.push(`round ${m.round}: time up, ${winner.def.name} takes it`);
}

function stepFighter(m, f, foe, input) {
  f.stateT++;
  if (f.flash > 0) f.flash--;
  f.blocking = false;
  if (f.state === 'ko' || f.state === 'win') { f.vx *= 0.8; return; }
  if (f.state === 'hit') {
    if (f.stateT > 14) { f.state = 'idle'; f.stateT = 0; }
  } else if (f.state === 'attack') {
    const move = f.def.moves[f.move];
    f.moveT++;
    if (f.move === 'special' && f.def.moves.special.type === 'projectile' && f.moveT === move.startup) {
      const n = f.move === 'super' ? 3 : 1;
      for (let i = 0; i < n; i++) {
        m.projectiles.push({ x: f.x + f.facing * 30, y: f.y - 62, vx: f.facing * (9 + i), owner: f, dmg: f.move === 'super' ? 8 : 9, life: 90, spin: 0, big: f.move === 'super', delay: i * 10 });
      }
    }
    if (f.move === 'special' && move.type === 'blink' && f.moveT === move.startup) {
      f.x = foe.x - foe.facing * 70;
      addSparks(m, f.x, f.y - 50, f.def.accent, 14, false);
    }
    if (f.move === 'special' && move.type === 'lunge' && f.moveT >= move.startup && f.moveT < move.startup + move.active) f.vx = f.facing * 9;
    else if (f.move === 'special' && move.type === 'lunge') f.vx = 0;
    if (f.moveT >= move.startup + move.active + move.recover) {
      f.state = 'idle'; f.stateT = 0; f.move = null; f.vx = 0;
    }
  } else {
    // idle / walk / jump / block
    f.blocking = !!input.block && f.onGround;
    f.state = f.blocking ? 'block' : (!f.onGround ? 'jump' : (input.left || input.right ? 'walk' : 'idle'));
    if (!f.blocking) {
      if (input.left) { f.vx = -f.def.speed; f.facing = -1; }
      else if (input.right) { f.vx = f.def.speed; f.facing = 1; }
      else f.vx = 0;
      if (input.jump && f.onGround) { f.vy = -f.def.jump; f.onGround = false; }
      if (input.jab) beginAttack(f, 'jab');
      else if (input.heavy) beginAttack(f, 'heavy');
      else if (input.special) beginAttack(f, 'special');
      else if (input.super) beginAttack(f, 'super');
    }
  }
  // physics
  f.vy += 0.55;
  f.x += f.vx;
  f.y += f.vy;
  if (f.y >= FLOOR_Y) { f.y = FLOOR_Y; f.vy = 0; f.onGround = true; }
  if (f.x < STAGE_LEFT + 30) f.x = STAGE_LEFT + 30;
  if (f.x > STAGE_RIGHT - 30) f.x = STAGE_RIGHT - 30;
  // face the foe while idle/walking
  if (f.state === 'idle' || f.state === 'walk') f.facing = foe.x > f.x ? 1 : -1;
  // keep fighters from overlapping
  const push = 34;
  if (Math.abs(f.x - foe.x) < push && Math.abs(f.y - foe.y) < 80) {
    f.x += f.x < foe.x ? -1.2 : 1.2;
  }
}

export function stepMatch(m, inA, inB) {
  if (m.phase === 'over') return;
  if (m.hitstop > 0) { m.hitstop--; updateFx(m); return; }
  if (m.shake > 0) m.shake *= 0.85;
  if (m.phase === 'intro') {
    m.phaseT++;
    if (m.phaseT > 90) { m.phase = 'fight'; m.bannerT = 0; }
    updateFx(m);
    return;
  }
  if (m.phase === 'roundEnd') {
    m.phaseT++;
    stepFighter(m, m.a, m.b, { left: false, right: false });
    stepFighter(m, m.b, m.a, { left: false, right: false });
    updateFx(m);
    if (m.phaseT > 130) {
      if (m.winsA >= WIN_ROUNDS || m.winsB >= WIN_ROUNDS) {
        m.phase = 'over';
        m.banner = (m.winsA >= WIN_ROUNDS ? m.a.def.name : m.b.def.name) + ' WINS THE MATCH';
        m.bannerT = 9999;
      } else {
        m.round++;
        startRound(m);
      }
    }
    return;
  }
  // fight phase
  m.timerT++;
  if (m.timerT >= 60) { m.timerT = 0; m.timer--; if (m.timer <= 0) { endRoundTimeout(m); updateFx(m); return; } }
  stepFighter(m, m.a, m.b, inA);
  stepFighter(m, m.b, m.a, inB);
  // strike hitboxes
  for (const [atk, def] of [[m.a, m.b], [m.b, m.a]]) {
    if (atk.state === 'attack' && !atk.hitDone) {
      const box = attackBox(atk);
      if (box && overlap(box, bodyBox(def)) && def.state !== 'ko') {
        atk.hitDone = true;
        dealHit(m, atk, def, atk.def.moves[atk.move], false);
      }
    }
  }
  // projectiles
  for (const p of m.projectiles) {
    if (p.delay > 0) { p.delay--; continue; }
    p.x += p.vx; p.spin += 0.3; p.life--;
    const foe = p.owner === m.a ? m.b : m.a;
    const box = { x: p.x - 16, y: p.y - 16, w: 32, h: 32 };
    if (overlap(box, bodyBox(foe)) && foe.state !== 'ko') {
      p.life = 0;
      dealHit(m, p.owner, foe, { dmg: p.dmg, type: 'projectile', kb: 6 }, true);
    }
    if (p.x < STAGE_LEFT || p.x > STAGE_RIGHT) p.life = 0;
  }
  m.projectiles = m.projectiles.filter((p) => p.life > 0);
  updateFx(m);
}

function updateFx(m) {
  for (const s of m.sparks) { s.x += s.vx; s.y += s.vy; s.vy += 0.25; s.life--; }
  m.sparks = m.sparks.filter((s) => s.life > 0);
  for (const f of m.floats) { f.y -= 1.2; f.life--; }
  m.floats = m.floats.filter((f) => f.life > 0);
  if (m.bannerT > 0) m.bannerT--;
}

export { bodyBox, attackBox };
