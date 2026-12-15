// Little Worlds — Spot the Difference: the rules and the state machine.
// One state object holds everything the renderer and the input handler need;
// nothing here touches the canvas or the DOM.
import {
  LEVEL_TIME,
  HINTS_PER_LEVEL,
  POINTS_FIND,
  POINTS_WRONG,
  WRONG_TIME_PENALTY,
  HINT_COST,
  STREAK_BONUS,
  LEVELS,
} from './config.js';
import { SCENES, sceneById } from './scenes.js';
import { playFind, playWrong, playHint, playLevelClear, playVictory, playTick } from './audio.js';

export function newGame() {
  return {
    phase: 'title', // title | playing | levelClear | gameOver | victory
    levelIndex: 0,
    found: new Set(), // difference ids found in this scene
    foundOrder: [], // labels of found differences, in order
    score: 0,
    streak: 0,
    bestStreak: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintAt: null, // {x, y} of the hinted difference, or null
    hintUntil: 0,
    timeLeft: LEVEL_TIME,
    timeUsed: 0,
    clicks: 0,
    wrongClicks: 0,
    wrongAt: null, // {x, y, panel, until} red X flash, or null
    lastFind: null, // {x, y, panel, label, until} floating label
    levelScores: [],
    levelTimes: [],
    message: 'Find 7 differences. Click one in either picture.',
    messageUntil: 0,
    muted: false,
    staged: false, // a ?shot= pose freezes the clock and the phase logic
    startedAt: 0,
    levelStartedAt: 0,
  };
}

export function sceneOf(state) {
  return SCENES[state.levelIndex];
}

export function foundCount(state) {
  return state.found.size;
}

export function remainingCount(state) {
  return sceneOf(state).diffs.length - state.found.size;
}

export function startLevel(state, index, now) {
  state.levelIndex = index;
  state.found = new Set();
  state.foundOrder = [];
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintAt = null;
  state.timeLeft = LEVEL_TIME;
  state.timeUsed = 0;
  state.streak = 0;
  state.wrongAt = null;
  state.lastFind = null;
  state.phase = 'playing';
  state.levelStartedAt = now;
  state.message = `Scene ${index + 1} of 3: ${SCENES[index].name} — find 7 differences!`;
  state.messageUntil = now + 4000;
}

export function startGame(state, now) {
  state.score = 0;
  state.bestStreak = 0;
  state.clicks = 0;
  state.wrongClicks = 0;
  state.levelScores = [];
  state.levelTimes = [];
  startLevel(state, 0, now);
}

// Hit-test a click in scene coordinates against the scene's differences.
// Returns the difference, or null when the click found nothing.
export function differenceAt(state, x, y) {
  for (const d of sceneOf(state).diffs) {
    const dx = x - d.x;
    const dy = y - d.y;
    if (dx * dx + dy * dy <= d.r * d.r) return d;
  }
  return null;
}

export function clickAt(state, x, y, panel, now) {
  if (state.phase !== 'playing') return;
  state.clicks++;
  const d = differenceAt(state, x, y);
  if (d && !state.found.has(d.id)) {
    state.found.add(d.id);
    state.foundOrder.push(d.label);
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = POINTS_FIND + (state.streak - 1) * STREAK_BONUS;
    state.score += gained;
    state.lastFind = { x: d.x, y: d.y, panel, label: d.label, until: now + 1600 };
    state.message = `Found it — ${d.label}! +${gained}`;
    state.messageUntil = now + 2200;
    if (state.hintAt && state.hintAt.id === d.id) state.hintAt = null;
    playFind(state.streak);
    if (state.found.size === sceneOf(state).diffs.length) {
      clearLevel(state, now);
    }
  } else if (d && state.found.has(d.id)) {
    state.message = 'Already found — look elsewhere!';
    state.messageUntil = now + 1500;
  } else {
    state.wrongClicks++;
    state.streak = 0;
    state.score = Math.max(0, state.score - POINTS_WRONG);
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
    state.wrongAt = { x, y, panel, until: now + 700 };
    state.message = `Not a difference. −${POINTS_WRONG} pts, −${WRONG_TIME_PENALTY}s`;
    state.messageUntil = now + 1800;
    playWrong();
  }
}

function clearLevel(state, now) {
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  state.levelScores.push(state.score);
  state.levelTimes.push(Math.round(LEVEL_TIME - state.timeLeft));
  state.phase = 'levelClear';
  state.message = `Scene clear! Time bonus +${timeBonus}`;
  state.messageUntil = now + 4000;
  playLevelClear();
}

export function nextLevel(state, now) {
  if (state.levelIndex + 1 < SCENES.length) {
    startLevel(state, state.levelIndex + 1, now);
  } else {
    state.phase = 'victory';
    playVictory();
  }
}

export function useHint(state, now) {
  if (state.phase !== 'playing') return;
  if (state.hintsLeft <= 0) {
    state.message = 'No hints left in this scene.';
    state.messageUntil = now + 1800;
    return;
  }
  const unfound = sceneOf(state).diffs.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft--;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hintAt = { id: pick.id, x: pick.x, y: pick.y };
  state.hintUntil = now + 2200;
  state.message = `Hint: look near here… (−${HINT_COST} pts)`;
  state.messageUntil = now + 2200;
  playHint();
}

// One tick of the clock. Returns true when the level just timed out.
export function tick(state, dtMs, now) {
  if (state.phase !== 'playing' || state.staged) return false;
  const before = Math.ceil(state.timeLeft);
  state.timeLeft -= dtMs / 1000;
  state.timeUsed += dtMs / 1000;
  const after = Math.ceil(state.timeLeft);
  if (after <= 10 && after !== before && after > 0) playTick();
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.phase = 'gameOver';
    return true;
  }
  return false;
}

export function accuracy(state) {
  if (state.clicks === 0) return 100;
  return Math.round(((state.clicks - state.wrongClicks) / state.clicks) * 100);
}

export function starsFor(state) {
  if (state.phase !== 'victory') return 0;
  const acc = accuracy(state);
  if (acc >= 90 && state.wrongClicks <= 3) return 3;
  if (acc >= 75) return 2;
  return 1;
}

export { LEVELS, sceneById };
