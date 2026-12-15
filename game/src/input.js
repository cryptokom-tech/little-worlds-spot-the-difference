// Little Worlds — Spot the Difference: mouse and keyboard. Clicks land on
// buttons first, then inside a scene panel (translated to scene
// coordinates), and are ignored anywhere else. Keyboard mirrors every
// button so the game plays without a mouse too.
import { VIEW_W, VIEW_H, PANEL_W, PANEL_H, PANEL_Y, LEFT_X, RIGHT_X } from './config.js';
import { clickAt, useHint, startGame, startLevel, nextLevel } from './game.js';
import { buttonsFor } from './render.js';
import { toggleMute, ensureAudio } from './audio.js';

function toCanvas(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { panel: 'left', sx: x - LEFT_X, sy: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { panel: 'right', sx: x - RIGHT_X, sy: y - PANEL_Y };
  return null;
}

function doAction(state, action, now) {
  switch (action) {
    case 'start':
      startGame(state, now);
      break;
    case 'level0':
    case 'level1':
    case 'level2': {
      const index = Number(action.slice(5));
      state.score = 0;
      state.bestStreak = 0;
      state.clicks = 0;
      state.wrongClicks = 0;
      state.levelScores = [];
      state.levelTimes = [];
      startLevel(state, index, now);
      break;
    }
    case 'hint':
      useHint(state, now);
      break;
    case 'mute':
      state.muted = toggleMute();
      break;
    case 'restart':
      startLevel(state, state.levelIndex, now);
      break;
    case 'next':
    case 'nextFooter':
      nextLevel(state, now);
      break;
    case 'retry':
    case 'retryFooter':
      startLevel(state, state.levelIndex, now);
      break;
    case 'again':
    case 'againFooter':
      startGame(state, now);
      break;
    default:
      break;
  }
}

export function attachInput(canvas, state) {
  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio();
    const now = performance.now();
    const { x, y } = toCanvas(canvas, event.clientX, event.clientY);
    for (const b of buttonsFor(state)) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        doAction(state, b.id, now);
        return;
      }
    }
    if (state.phase !== 'playing') return;
    const hit = panelAt(x, y);
    if (hit) clickAt(state, hit.sx, hit.sy, hit.panel, now);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    ensureAudio();
    const now = performance.now();
    const key = event.key.toLowerCase();
    if (key === 'enter' || key === ' ') {
      if (state.phase === 'title') startGame(state, now);
      else if (state.phase === 'levelClear') nextLevel(state, now);
      else if (state.phase === 'gameOver') startLevel(state, state.levelIndex, now);
      else if (state.phase === 'victory') startGame(state, now);
      event.preventDefault();
    } else if (key === 'h') {
      useHint(state, now);
    } else if (key === 'm') {
      state.muted = toggleMute();
    } else if (key === 'r') {
      if (state.phase === 'playing' || state.phase === 'gameOver' || state.phase === 'victory') {
        if (state.phase === 'victory') startGame(state, now);
        else startLevel(state, state.levelIndex, now);
      }
    } else if (key === 'n') {
      if (state.phase === 'levelClear') nextLevel(state, now);
    } else if (key === '1' || key === '2' || key === '3') {
      if (state.phase === 'title' || state.phase === 'victory') {
        const index = Number(key) - 1;
        state.score = 0;
        state.bestStreak = 0;
        state.clicks = 0;
        state.wrongClicks = 0;
        state.levelScores = [];
        state.levelTimes = [];
        startLevel(state, index, now);
      }
    } else if (key === 'escape') {
      if (state.phase !== 'title') state.phase = 'title';
    }
  });
}
