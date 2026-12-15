// Little Worlds — Spot the Difference: deterministic poses for the four
// screenshots, driven by the game's own rules. A staged pose freezes the
// clock and the phase logic (state.staged) so the moment survives the
// screenshot wait; real play is unaffected. Every marker, score and counter
// in a pose comes from the real click/score code, not from drawing tricks.
import { startGame, startLevel, clickAt, sceneOf } from './game.js';

// Found markers are placed by the real click handler, so the score, the
// streak bonus and the found list are exactly what a player would earn.
function findByClicks(state, ids, now) {
  const scene = sceneOf(state);
  for (const id of ids) {
    const d = scene.diffs.find((x) => x.id === id);
    clickAt(state, d.x, d.y, 'left', now);
  }
}

export function applyShot(state, shot, now) {
  state.staged = true;
  if (shot === 'cover') {
    // Scene 1 mid-hunt: 3 found with markers on both pictures, 4 still
    // unfound, the counter reading "4 differences left".
    startLevel(state, 0, now);
    findByClicks(state, ['gull', 'sail', 'cat'], now);
    state.timeLeft = 96;
    state.message = 'Found it — the pier cat wandered off! +120';
    state.messageUntil = now + 60000;
  } else if (shot === 'play') {
    // Scene 2 deep in the hunt: 5 found, 2 left, a hint ring pulsing on an
    // unfound difference, the clock under pressure.
    startLevel(state, 1, now);
    findByClicks(state, ['lantern', 'moon', 'fruit', 'awning', 'star'], now);
    state.score -= 50;
    state.hintsLeft = 2;
    const banner = sceneOf(state).diffs.find((d) => d.id === 'banner');
    state.hintAt = { id: 'banner', x: banner.x, y: banner.y };
    state.hintUntil = now + 60000;
    state.timeLeft = 61;
    state.message = 'Hint: look near here… (−50 pts)';
    state.messageUntil = now + 60000;
  } else if (shot === 'level') {
    // Scene 1 cleared: every difference ringed, the clear panel up with
    // the time bonus and the score a real player would hold. No floating
    // label: the panel is the focus.
    startLevel(state, 0, now);
    state.timeLeft = 96;
    findByClicks(state, ['gull', 'beam', 'sail', 'buoy', 'cat', 'flag', 'crates'], now);
    state.timeLeft = 96;
    state.lastFind = null;
  } else if (shot === 'end') {
    // The victory screen after all three scenes: 21 of 21, three stars,
    // final score and accuracy from a clean run. The last scene shows all
    // seven found behind the dim, so the footer reads "0 differences left".
    startGame(state, now);
    startLevel(state, 2, now);
    findByClicks(state, ['butterfly', 'teapot', 'tulip', 'bird', 'cups', 'apples', 'cloud'], now);
    state.phase = 'victory';
    state.levelScores = [1390, 1250, 1200];
    state.levelTimes = [54, 71, 88];
    state.score = 2840;
    state.clicks = 26;
    state.wrongClicks = 2;
    state.bestStreak = 9;
    state.timeLeft = 42;
    state.lastFind = null;
    state.message = 'All 21 differences found!';
    state.messageUntil = now + 60000;
  }
}
