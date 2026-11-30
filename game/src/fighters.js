// fighters.js — the four Emberforge fighters and their move tables.
// Every move has distinct reach (pixels), damage, startup / active / recovery
// frames and knockback, so each match-up plays differently. No fighter shares
// another's special or super: each one is a different tool with a different job.
export const FIGHTERS = [
  {
    id: 'cinder', name: 'CINDER', title: 'Ember Dancer',
    color: '#ff6a2a', dark: '#a83208', accent: '#ffd23e', skin: '#f2b28a',
    speed: 3.6, jump: 11.5, weight: 1.0, height: 122, build: 'slim',
    blurb: 'Fastest feet in the forge. Dashes through fire, never stands in it.',
    moves: {
      jab:     { name: 'Ember Jab',    reach: 62,  dmg: 5,  startup: 4,  active: 3, recover: 8,  kb: 3,  type: 'strike',    desc: 'Quick palm strike, 4-frame start' },
      heavy:   { name: 'Forge Kick',   reach: 88,  dmg: 10, startup: 10, active: 4, recover: 16, kb: 7,  type: 'strike',    desc: 'Long spinning kick, big recovery' },
      special: { name: 'Flame Lunge', reach: 150, dmg: 12, startup: 12, active: 6, recover: 20, kb: 9,  type: 'lunge',     desc: 'Burning dash that carries her forward' },
      super:   { name: 'INFERNO RUSH', reach: 190, dmg: 26, startup: 14, active: 10, recover: 26, kb: 14, type: 'lunge',   desc: 'Full-meter fire dash, wall to wall' },
    },
  },
  {
    id: 'anvil', name: 'ANVIL', title: 'The Hammer',
    color: '#7fa8c9', dark: '#3d5a75', accent: '#e8eef4', skin: '#c98d5f',
    speed: 2.2, jump: 9.5, weight: 1.35, height: 138, build: 'bulky',
    blurb: 'Slow, heavy, unstoppable. One clean hammer swing ends arguments.',
    moves: {
      jab:     { name: 'Hammer Tap',   reach: 58,  dmg: 7,  startup: 7,  active: 3, recover: 11, kb: 4,  type: 'strike',    desc: 'Short hammer poke, safe and blunt' },
      heavy:   { name: 'Anvil Slam',   reach: 96,  dmg: 15, startup: 16, active: 5, recover: 24, kb: 11, type: 'slam',      desc: 'Overhead slam, shakes the floor' },
      special: { name: 'Quake Stomp',  reach: 130, dmg: 13, startup: 14, active: 4, recover: 22, kb: 10, type: 'slam',      desc: 'Ground shockwave along the floor' },
      super:   { name: 'GOD HAMMER',   reach: 150, dmg: 34, startup: 20, active: 6, recover: 30, kb: 18, type: 'slam',      desc: 'Full-meter sky hammer, huge damage' },
    },
  },
  {
    id: 'brass', name: 'BRASS', title: 'Gearsmith',
    color: '#d9a441', dark: '#8a5f14', accent: '#fff3c4', skin: '#e8c39a',
    speed: 2.9, jump: 10.5, weight: 1.1, height: 128, build: 'medium',
    blurb: 'Throws spinning gears and fights from mid-range. Never rushes in.',
    moves: {
      jab:     { name: 'Wrench Jab',   reach: 60,  dmg: 5,  startup: 5,  active: 3, recover: 9,  kb: 3,  type: 'strike',    desc: 'Quick wrench flick' },
      heavy:   { name: 'Gear Swing',   reach: 84,  dmg: 9,  startup: 11, active: 4, recover: 17, kb: 7,  type: 'strike',    desc: 'Wide gear swing, good spacing tool' },
      special: { name: 'Saw Gear',     reach: 420, dmg: 9,  startup: 13, active: 60, recover: 24, kb: 6,  type: 'projectile', desc: 'Spinning gear flies across the stage' },
      super:   { name: 'CLOCKWORK STORM', reach: 480, dmg: 24, startup: 16, active: 90, recover: 28, kb: 12, type: 'projectile', desc: 'Full-meter storm of three gears' },
    },
  },
  {
    id: 'volt', name: 'VOLT', title: 'Storm Coil',
    color: '#9b6bff', dark: '#4c2a9e', accent: '#c9f2ff', skin: '#d9b48f',
    speed: 3.3, jump: 12.5, weight: 0.95, height: 120, build: 'lean',
    blurb: 'A living coil. Blinks behind you, then the lightning does the talking.',
    moves: {
      jab:     { name: 'Spark Jab',    reach: 64,  dmg: 5,  startup: 4,  active: 3, recover: 8,  kb: 3,  type: 'strike',    desc: 'Crackling 4-frame jab' },
      heavy:   { name: 'Arc Kick',     reach: 92,  dmg: 11, startup: 12, active: 4, recover: 18, kb: 8,  type: 'strike',    desc: 'Arcing kick with long reach' },
      special: { name: 'Coil Blink',   reach: 170, dmg: 12, startup: 10, active: 5, recover: 22, kb: 9,  type: 'blink',     desc: 'Vanishes and reappears behind the foe' },
      super:   { name: 'THUNDER COIL', reach: 220, dmg: 28, startup: 12, active: 8, recover: 24, kb: 15, type: 'blink',     desc: 'Full-meter blink into a lightning burst' },
    },
  },
];

export const ARENAS = [
  {
    id: 'forge', name: 'EMBER FORGE', sub: 'where the hammers never cool',
    skyTop: '#2a0f08', skyMid: '#57200e', skyBot: '#1c0a06',
    floor: '#3a241a', floorLine: '#ff7a2a', glow: '#ff8c2e',
    hazard: 'embers', // drifting ember motes, purely visual
  },
  {
    id: 'spire', name: 'CLOCKWORK SPIRE', sub: 'gears turn, the duel does not wait',
    skyTop: '#0d1a2e', skyMid: '#274b63', skyBot: '#12233a',
    floor: '#2c3440', floorLine: '#d9a441', glow: '#ffd23e',
    hazard: 'gears', // huge slow gears turning behind the fighters
  },
];

export function fighterById(id) {
  return FIGHTERS.find((f) => f.id === id) || FIGHTERS[0];
}
export function arenaById(id) {
  return ARENAS.find((a) => a.id === id) || ARENAS[0];
}
