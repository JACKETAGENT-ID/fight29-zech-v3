// input.js — keyboard state for both players, plus the menu keys.
// P1: A/D move, W jump, S block, F jab, G heavy, H special, T super.
// P2: arrows move/jump/block, , jab, . heavy, / special, Shift super.
// Edge-triggered attacks: holding a button does not repeat the move.
const P1_KEYS = { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', heavy: 'KeyG', special: 'KeyH', super: 'KeyT' };
const P2_KEYS = { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'Comma', heavy: 'Period', special: 'Slash', super: 'ShiftRight' };

const down = new Set();
const pressed = new Set();
let anyKeyHandler = null;

export function installInput() {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Slash'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(e.code);
    down.add(e.code);
    if (anyKeyHandler) anyKeyHandler(e.code);
  });
  window.addEventListener('keyup', (e) => down.delete(e.code));
  window.addEventListener('blur', () => { down.clear(); });
}

function read(map) {
  const held = (code) => down.has(code);
  const edge = (code) => pressed.has(code);
  return {
    left: held(map.left), right: held(map.right), jump: edge(map.jump),
    block: held(map.block), jab: edge(map.jab), heavy: edge(map.heavy),
    special: edge(map.special), super: edge(map.super),
  };
}

export function readInputs() {
  const a = read(P1_KEYS);
  const b = read(P2_KEYS);
  pressed.clear();
  return [a, b];
}

export function keyPressed(code) {
  const hit = pressed.has(code);
  return hit;
}

export function consumePressed() { pressed.clear(); }

export function onAnyKey(fn) { anyKeyHandler = fn; }
