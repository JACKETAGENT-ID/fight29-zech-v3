// ai.js — the CPU opponent: approaches, spaces its attacks, blocks
// telegraphed heavies, dashes out of corners and punishes whiffed heavies.
// Difficulty is a single 0..1 knob: reaction time, aggression and block rate.
import { beginAttack } from './engine.js';

export function makeCpu(difficulty) {
  return { difficulty, thinkT: 0, plan: 'approach', planT: 0, reaction: Math.round(14 - difficulty * 8) };
}

export function cpuInput(cpu, me, foe) {
  cpu.thinkT++;
  const dist = Math.abs(me.x - foe.x);
  const toward = foe.x > me.x;
  const out = { left: false, right: false, jump: false, block: false, jab: false, heavy: false, special: false, super: false };
  if (me.state === 'hit' || me.state === 'ko' || me.state === 'attack') return out;
  // Re-plan every few frames, slower on easy.
  if (cpu.thinkT % cpu.reaction === 0) {
    const r = Math.random();
    const cornered = (me.facing === 1 && me.x > 1080) || (me.facing === -1 && me.x < 200);
    if (cornered && r < 0.5) cpu.plan = 'retreat';
    else if (foe.state === 'attack' && foe.move && (foe.move === 'heavy' || foe.move === 'super') && dist < 180 && r < 0.35 + cpu.difficulty * 0.45) cpu.plan = 'block';
    else if (dist < 70 && r < 0.55) cpu.plan = 'jab';
    else if (dist < 100 && r < 0.3) cpu.plan = 'heavy';
    else if (dist > 240 && me.def.moves.special.type === 'projectile' && r < 0.35) cpu.plan = 'special';
    else if (me.meter >= 100 && dist < 220 && r < 0.6) cpu.plan = 'super';
    else if (dist > 90) cpu.plan = 'approach';
    else cpu.plan = 'jab';
    cpu.planT = 0;
  }
  cpu.planT++;
  switch (cpu.plan) {
    case 'approach': out[toward ? 'right' : 'left'] = true; break;
    case 'retreat': out[toward ? 'left' : 'right'] = true; if (cpu.planT === 2) out.jump = true; break;
    case 'block': out.block = true; break;
    case 'jab': if (dist < 80) out.jab = true; else out[toward ? 'right' : 'left'] = true; break;
    case 'heavy': if (dist < 110) out.heavy = true; else out[toward ? 'right' : 'left'] = true; break;
    case 'special': out.special = true; break;
    case 'super': out.super = true; break;
  }
  // Punish a whiffed heavy: if the foe just finished a heavy and we are close, jab.
  if (foe.state === 'idle' && foe.stateT < 6 && foe.move === null && dist < 90 && Math.random() < cpu.difficulty * 0.5) out.jab = true;
  // Occasional hop-in to keep it lively.
  if (cpu.plan === 'approach' && dist > 300 && Math.random() < 0.01) out.jump = true;
  return out;
}

// Training dummy: stands still, blocks on a slow cycle so the player can
// practise hit confirms. Returns a plain input object.
export function dummyInput(t) {
  return { left: false, right: false, jump: false, block: (t % 240) < 90, jab: false, heavy: false, special: false, super: false };
}
