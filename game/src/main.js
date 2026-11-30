// main.js — Emberforge Clash: screens, game loop and wiring.
// title -> fighter select -> arena select -> fight (best of 3, 60s rounds)
// -> match winner. Modes: local 2P, vs CPU, training dummy.
import { newMatch, stepMatch, FLOOR_Y } from './engine.js';
import { FIGHTERS, ARENAS } from './fighters.js';
import { drawMatch, drawTitle, drawSelect } from './render.js';
import { installInput, readInputs, keyPressed, consumePressed, onAnyKey } from './input.js';
import { makeCpu, cpuInput, dummyInput } from './ai.js';
import { unlockAudio, sfx, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotKind = params.get('shot');

let screen = 'title'; // title | select | fight
let titleSel = 0;
let selStage = 0; // 0: P1 fighter, 1: P2/CPU fighter, 2: arena
let selA = 0, selB = 1, arenaSel = 0;
let mode = '2p';
let match = null;
let cpu = null;
let frame = 0;
let last = performance.now();
let t = 0;

installInput();
onAnyKey(() => unlockAudio());

// Debug / playtest hook: lets an automated check read the live match state.
window.__ember = {
  get screen() { return screen; },
  get match() { return match; },
  get mode() { return mode; },
};

function startMatch() {
  match = newMatch(FIGHTERS[selA].id, FIGHTERS[selB].id, ARENAS[arenaSel].id, mode);
  cpu = mode === 'cpu' ? makeCpu(0.65) : null;
  screen = 'fight';
  sfx('round');
}

function handleTitle() {
  if (keyPressed('ArrowDown') || keyPressed('KeyS')) { titleSel = (titleSel + 1) % 3; sfx('select'); }
  if (keyPressed('ArrowUp') || keyPressed('KeyW')) { titleSel = (titleSel + 2) % 3; sfx('select'); }
  if (keyPressed('Enter')) {
    mode = titleSel === 0 ? '2p' : titleSel === 1 ? 'cpu' : 'training';
    selStage = 0; selA = 0; selB = 1; arenaSel = 0;
    screen = 'select'; sfx('select');
  }
}

function handleSelect() {
  const left = keyPressed('KeyA') || keyPressed('ArrowLeft');
  const right = keyPressed('KeyD') || keyPressed('ArrowRight');
  const n = selStage === 2 ? ARENAS.length : FIGHTERS.length;
  let cur = selStage === 0 ? selA : selStage === 1 ? selB : arenaSel;
  if (left) { cur = (cur + n - 1) % n; sfx('select'); }
  if (right) { cur = (cur + 1) % n; sfx('select'); }
  if (selStage === 0) selA = cur; else if (selStage === 1) selB = cur; else arenaSel = cur;
  if (keyPressed('Escape')) {
    if (selStage === 0) screen = 'title'; else selStage--;
    sfx('select');
  }
  if (keyPressed('Enter')) {
    if (selStage === 1 && mode !== '2p') { /* CPU/training: fighter B is the foe */ }
    if (selStage === 0 && mode === 'training') { selB = 1; selStage = 2; }
    else if (selStage < 2) selStage++;
    else startMatch();
    sfx('select');
  }
}

function handleFight() {
  const muteKey = keyPressed('KeyM');
  const resetKey = keyPressed('KeyR');
  const enterKey = keyPressed('Enter');
  const escKey = keyPressed('Escape');
  const [inA, inB] = readInputs();
  let b = inB;
  if (mode === 'cpu') b = cpuInput(cpu, match.b, match.a);
  else if (mode === 'training') b = dummyInput(frame);
  if (muteKey) setMuted(!isMuted());
  if (resetKey && mode === 'training') {
    match = newMatch(FIGHTERS[selA].id, FIGHTERS[selB].id, ARENAS[arenaSel].id, mode);
  }
  const prevPhase = match.phase;
  stepMatch(match, inA, b);
  if (prevPhase === 'fight' && match.phase === 'roundEnd') sfx('ko');
  if (match.phase === 'over' && enterKey) {
    match = newMatch(FIGHTERS[selA].id, FIGHTERS[selB].id, ARENAS[arenaSel].id, mode);
    if (mode === 'cpu') cpu = makeCpu(0.65);
  }
  if (escKey) screen = 'title';
}

function loop(now) {
  const dt = Math.min(50, now - last);
  last = now; t += dt;
  frame++;
  if (screen === 'title') handleTitle();
  else if (screen === 'select') handleSelect();
  else if (screen === 'fight') handleFight();
  consumePressed();
  // draw
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (screen === 'title') drawTitle(ctx, t, titleSel);
  else if (screen === 'select') drawSelect(ctx, t, selA, selB, arenaSel, selStage, mode !== '2p');
  else if (match) drawMatch(ctx, match, t);
  requestAnimationFrame(loop);
}

// ---- screenshot presets: stage a real frame, then freeze on it --------
if (shotKind === 'select') {
  screen = 'select'; selStage = 0; selA = 0; selB = 2; arenaSel = 0; mode = '2p';
  window.__shotReady = true;
  // still run the loop so the select screen animates; freeze input handling
  requestAnimationFrame(function drawOnly(now) {
    t += 16; ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawSelect(ctx, t, selA, selB, arenaSel, selStage, false);
    requestAnimationFrame(drawOnly);
  });
} else if (shotKind) {
  // cover / ko / arena2: build the staged match for that arena + pair.
  const pair = shotKind === 'arena2' ? ['brass', 'volt', 'spire'] : shotKind === 'ko' ? ['cinder', 'anvil', 'forge'] : ['cinder', 'anvil', 'forge'];
  selA = FIGHTERS.findIndex((f) => f.id === pair[0]);
  selB = FIGHTERS.findIndex((f) => f.id === pair[1]);
  arenaSel = ARENAS.findIndex((a) => a.id === pair[2]);
  mode = '2p';
  match = newMatch(pair[0], pair[1], pair[2], '2p');
  screen = 'fight';
  stageShot(match, shotKind, t);
  requestAnimationFrame(function drawOnly(now) {
    t += 16; ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMatch(ctx, match, t);
    requestAnimationFrame(drawOnly);
  });
} else {
  canvas.width = 1280; canvas.height = 720;
  requestAnimationFrame(loop);
}

// Canvas size for shot mode is set by the HTML attributes already; make sure.
if (shotKind) { canvas.width = 1280; canvas.height = 720; }
