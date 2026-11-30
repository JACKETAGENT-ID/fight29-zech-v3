// shots.js — deterministic screenshot scenes for the entry's own screenshots.
// Each ?shot= preset stages a real frame of the real game: no composited or
// borrowed images, just the match state frozen mid-action. Called by main.js
// after the match is created; sets window.__shotReady when the frame is staged.
import { addSparks } from './engine.js';

export function stageShot(m, kind, t) {
  if (kind === 'cover') {
    // Mid-fight, both fighters trading blows in the Ember Forge.
    m.phase = 'fight'; m.bannerT = 0;
    m.a.hp = 62; m.b.hp = 45; m.a.meter = 64; m.b.meter = 88;
    m.a.x = 470; m.b.x = 770; m.a.y = m.b.y = 600;
    m.a.facing = 1; m.b.facing = -1;
    m.a.state = 'attack'; m.a.move = 'heavy'; m.a.moveT = 11;
    m.b.state = 'attack'; m.b.move = 'jab'; m.b.moveT = 5;
    addSparks(m, 610, 500, '#ffd23e', 22, true);
    addSparks(m, 640, 520, '#ff6a2a', 10, false);
    m.floats.push({ x: 610, y: 440, text: '10', life: 34, color: '#ffffff' });
    m.round = 1; m.winsA = 1; m.winsB = 0;
  } else if (kind === 'ko') {
    // The round just ended: Anvil flat on the floor, Cinder victorious.
    m.phase = 'roundEnd'; m.phaseT = 40; m.timer = 23;
    m.a.hp = 38; m.b.hp = 0; m.a.meter = 22; m.b.meter = 100;
    m.a.x = 560; m.b.x = 760; m.a.y = m.b.y = 600;
    m.a.state = 'win'; m.b.state = 'ko';
    m.winner = m.a; m.loser = m.b; m.winsA = 1;
    m.banner = 'K.O.!'; m.bannerT = 9999;
    addSparks(m, 760, 540, '#ffd23e', 26, true);
    m.shake = 6;
  } else if (kind === 'arena2') {
    // Second arena, different pair: Brass zoning Volt on the Clockwork Spire.
    m.phase = 'fight'; m.bannerT = 0;
    m.a.hp = 81; m.b.hp = 73; m.a.meter = 41; m.b.meter = 57;
    m.a.x = 380; m.b.x = 900; m.a.y = m.b.y = 600;
    m.a.facing = 1; m.b.facing = -1;
    m.a.state = 'attack'; m.a.move = 'special'; m.a.moveT = 14;
    m.b.state = 'idle'; m.b.y = 600; m.b.vy = 0; m.b.onGround = true;
    m.projectiles.push({ x: 470, y: 538, vx: 9, owner: m.a, dmg: 9, life: 90, spin: 0.4, big: false, delay: 0 });
    addSparks(m, 470, 538, '#d9a441', 8, false);
    m.round = 2; m.winsA = 1; m.winsB = 1;
  } else if (kind === 'select') {
    // Handled by main.js (select screen), nothing to stage here.
    return false;
  }
  window.__shotReady = true;
  return true;
}
