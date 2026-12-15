// Little Worlds — Spot the Difference: shared constants for every module.
// One canvas, 1280x800, two 600x540 scene panels side by side under a header
// bar and above a footer bar. All scene art is drawn in scene coordinates
// (0..600 wide, 0..540 tall) and translated into its panel at render time.
export const VIEW_W = 1280;
export const VIEW_H = 800;

// Header bar (title, level, timer, score, hints) and footer bar (counter,
// message, buttons) frame the two panels.
export const HEADER_H = 68;
export const FOOTER_H = 160;
export const PANEL_W = 600;
export const PANEL_H = 540;
export const PANEL_Y = 84;
export const LEFT_X = 24;
export const RIGHT_X = 656;
export const PANEL_GAP = 32;

// Rules: 3 scenes, 7 differences each, 150 seconds a scene.
export const LEVEL_TIME = 150;
export const HINTS_PER_LEVEL = 3;
export const POINTS_FIND = 100;
export const POINTS_WRONG = 25;
export const WRONG_TIME_PENALTY = 5;
export const HINT_COST = 50;
export const STREAK_BONUS = 10;

// Palette: warm paper UI, deep ink text, soft scene colours.
export const INK = '#2b2620';
export const PAPER = '#f7efe2';
export const PAPER_DARK = '#eadfc8';
export const ACCENT = '#c65d21';
export const GREEN = '#2e7d4f';
export const GOLD = '#e9a13b';
export const RED = '#c0392b';
export const PANEL_BG = '#fdf8ee';
export const PANEL_BORDER = '#d8c9a8';

// Scene ids in play order, with the name and difficulty the HUD shows.
export const LEVELS = [
  { id: 'harbor', name: 'Harbor at Dawn', difficulty: 'Easy', blurb: 'A quiet fishing harbor wakes up.' },
  { id: 'market', name: 'Night Market', difficulty: 'Medium', blurb: 'Lanterns, stalls and one sneaky cat.' },
  { id: 'garden', name: 'Garden Tea Party', difficulty: 'Tricky', blurb: 'Tea is served. Something is off.' },
];
