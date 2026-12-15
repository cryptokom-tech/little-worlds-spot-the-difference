// Little Worlds — Spot the Difference: bootstrap. Sizes the canvas to the
// window while keeping its 1280x800 frame, runs the clock and the render
// loop, and honours ?shot=<name> for the screenshot poses in shots.js.
import { VIEW_W, VIEW_H } from './config.js';
import { newGame, tick } from './game.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = newGame();
window.__spot = { state };
attachInput(canvas, state);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot, performance.now());
  document.title = `Little Worlds — shot ${shot}`;
}

function fit() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  tick(state, dt, now);
  render(ctx, state, now);
  if (state.phase === 'playing') {
    status.textContent = `${state.found.size} of 7 differences found, ${Math.ceil(state.timeLeft)} seconds left, score ${state.score}.`;
  } else if (state.phase === 'title') {
    status.textContent = 'Little Worlds, spot the difference. Press Enter to start.';
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
