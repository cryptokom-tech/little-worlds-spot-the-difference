// Little Worlds — Spot the Difference: the three scenes. Each scene paints
// itself twice: the left panel as drawn, the right panel with every
// difference in `changed` applied. A difference is one small, fair change —
// an object gone, a colour swapped, a count off by one — never a whole new
// picture. Hit circles live in scene coordinates (0..600 x 0..540).
import { circle, ellipse, rr, poly, star, cloud, gull, cat, lantern, flower, butterfly } from './shapes.js';
import { mulberry32 } from './random.js';

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, 540);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 600, 540);
}

// ---------------------------------------------------------------- harbor
function drawHarbor(ctx, changed) {
  sky(ctx, [[0, '#ffd9a0'], [0.55, '#cfe8e4'], [1, '#bfe3ee']]);
  // sun with short rays
  ctx.fillStyle = '#f6b73c';
  circle(ctx, 490, 78, 30);
  ctx.strokeStyle = '#f6b73c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(490 + Math.cos(a) * 38, 78 + Math.sin(a) * 38);
    ctx.lineTo(490 + Math.cos(a) * 50, 78 + Math.sin(a) * 50);
    ctx.stroke();
  }
  cloud(ctx, 110, 64, 1.1, 'rgba(255,255,255,0.95)');
  cloud(ctx, 300, 44, 0.9, 'rgba(255,255,255,0.9)');
  cloud(ctx, 520, 150, 0.8, 'rgba(255,255,255,0.85)');
  // gulls: the middle one is gone in the changed panel
  gull(ctx, 190, 120, 1, '#5a5148');
  if (!changed.has('gull')) gull(ctx, 250, 100, 1, '#5a5148');
  gull(ctx, 320, 132, 0.9, '#5a5148');
  // distant hills
  ctx.fillStyle = '#8fb8a8';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(120, 292, 260, 330);
  ctx.quadraticCurveTo(380, 306, 600, 330);
  ctx.lineTo(600, 340);
  ctx.lineTo(0, 340);
  ctx.closePath();
  ctx.fill();
  // sea
  const sea = ctx.createLinearGradient(0, 330, 0, 540);
  sea.addColorStop(0, '#57b0a8');
  sea.addColorStop(1, '#2e7d8a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 330, 600, 210);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (const [x, y, w] of [[40, 360, 90], [240, 385, 110], [430, 365, 80], [120, 470, 120], [330, 500, 100]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 6, x + w, y);
    ctx.stroke();
  }
  // sailboat: red sail on the left, teal on the right
  ctx.fillStyle = '#7a5230';
  poly(ctx, [[118, 332], [212, 332], [200, 352], [130, 352]]);
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(162, 240, 6, 95);
  ctx.fillStyle = changed.has('sail') ? '#2e7d8a' : '#d94f3d';
  poly(ctx, [[168, 246], [168, 326], [228, 326]]);
  ctx.fillStyle = '#f7efe2';
  poly(ctx, [[162, 250], [162, 326], [128, 326]]);
  // little rowboat
  ctx.fillStyle = '#8a5a33';
  poly(ctx, [[352, 402], [436, 402], [424, 418], [364, 418]]);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(388, 388, 5, 14);
  // buoy: gone in the changed panel
  if (!changed.has('buoy')) {
    ctx.fillStyle = '#e8722a';
    circle(ctx, 420, 445, 13);
    ctx.fillStyle = '#f7efe2';
    ctx.fillRect(407, 441, 26, 7);
    ctx.fillStyle = '#c65d21';
    ctx.fillRect(417, 428, 6, 6);
  }
  // pier deck and posts
  ctx.fillStyle = '#a97a4e';
  ctx.fillRect(0, 400, 380, 18);
  ctx.fillStyle = '#8a5a33';
  for (const x of [20, 120, 220, 320]) ctx.fillRect(x, 418, 12, 122);
  ctx.strokeStyle = 'rgba(90,60,30,0.6)';
  ctx.lineWidth = 2;
  for (const x of [60, 140, 220, 300, 360]) {
    ctx.beginPath();
    ctx.moveTo(x, 400);
    ctx.lineTo(x, 418);
    ctx.stroke();
  }
  // crates: three stacked on the left, two on the right
  ctx.fillStyle = '#c89a5e';
  ctx.fillRect(48, 372, 30, 28);
  ctx.fillRect(82, 372, 30, 28);
  if (!changed.has('crates')) ctx.fillRect(65, 344, 30, 28);
  ctx.strokeStyle = '#8a5a33';
  ctx.lineWidth = 2;
  for (const [x, y] of [[48, 372], [82, 372], [65, 344]]) {
    if (x === 65 && changed.has('crates')) continue;
    ctx.strokeRect(x + 1, y + 1, 28, 26);
    ctx.beginPath();
    ctx.moveTo(x + 1, y + 1);
    ctx.lineTo(x + 29, y + 27);
    ctx.stroke();
  }
  // cat on the pier: gone in the changed panel
  if (!changed.has('cat')) cat(ctx, 300, 398, 1.15, '#3a3230');
  // lighthouse
  ctx.fillStyle = '#e8e0d0';
  ctx.fillRect(498, 190, 60, 190);
  ctx.fillStyle = '#d94f3d';
  ctx.fillRect(498, 230, 60, 34);
  ctx.fillRect(498, 308, 60, 34);
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(490, 178, 76, 14);
  ctx.fillStyle = '#3a3230';
  ctx.fillRect(506, 146, 44, 34);
  ctx.fillStyle = changed.has('beam') ? '#6b6f75' : '#ffe9a8';
  ctx.fillRect(512, 152, 32, 22);
  ctx.fillStyle = '#c0392b';
  poly(ctx, [[500, 146], [556, 146], [528, 124]]);
  // lamp beam: bright on the left, dark on the right
  if (!changed.has('beam')) {
    ctx.fillStyle = 'rgba(255,233,168,0.35)';
    poly(ctx, [[506, 163], [506, 141], [380, 96], [380, 208]]);
    ctx.fillStyle = 'rgba(255,233,168,0.5)';
    circle(ctx, 528, 163, 26);
  }
  // flag: gone in the changed panel
  if (!changed.has('flag')) {
    ctx.strokeStyle = '#5d3d24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(528, 124);
    ctx.lineTo(528, 98);
    ctx.stroke();
    ctx.fillStyle = '#d94f3d';
    poly(ctx, [[528, 98], [556, 104], [528, 112]]);
  }
}

// ---------------------------------------------------------------- market
function drawMarket(ctx, changed) {
  sky(ctx, [[0, '#1c2440'], [0.6, '#33294f'], [1, '#4a2f57']]);
  // stars; one extra star appears near the moon in the changed panel
  const rand = mulberry32(11);
  ctx.fillStyle = '#ffe9a8';
  for (let i = 0; i < 22; i++) {
    const x = 20 + rand() * 560;
    const y = 15 + rand() * 200;
    const r = 1 + rand() * 1.8;
    circle(ctx, x, y, r);
  }
  if (changed.has('star')) star(ctx, 440, 42, 9);
  // moon: full on the left, a crescent on the right
  ctx.fillStyle = '#f5e9c8';
  circle(ctx, 500, 72, 30);
  if (changed.has('moon')) {
    ctx.fillStyle = '#33294f';
    circle(ctx, 514, 64, 26);
  }
  ctx.fillStyle = 'rgba(245,233,200,0.25)';
  circle(ctx, 500, 72, 38);
  // string lights
  ctx.strokeStyle = '#0f1428';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 30);
  ctx.quadraticCurveTo(300, 110, 600, 36);
  ctx.stroke();
  const bulbColors = ['#ffd166', '#ef476f', '#06d6a0', '#ffd166', '#ef476f', '#06d6a0', '#ffd166'];
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const x = 30 + t * 540;
    const y = 30 + Math.sin(t * Math.PI) * 62 + 18;
    ctx.fillStyle = bulbColors[i];
    circle(ctx, x, y, 6);
    ctx.fillStyle = 'rgba(255,209,102,0.18)';
    circle(ctx, x, y, 12);
  }
  // paper lanterns: the middle one is gold on the right, red on the left
  const lanternXs = [90, 180, 270, 360, 450];
  lanternXs.forEach((x, i) => {
    const color = i === 2 && changed.has('lantern') ? '#e9a13b' : '#d94f3d';
    lantern(ctx, x, 132, 17, color);
  });
  // ground
  ctx.fillStyle = '#4a3a5e';
  ctx.fillRect(0, 430, 600, 110);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let y = 450; y < 540; y += 26) {
    for (let x = (y % 52 === 0 ? 0 : 26); x < 600; x += 52) ellipse(ctx, x + 26, y + 10, 20, 8);
  }
  // left stall: awning loses a stripe on the right
  ctx.fillStyle = '#7a4a2e';
  ctx.fillRect(56, 340, 200, 92);
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(56, 340, 200, 10);
  const stripes = changed.has('awning') ? 4 : 5;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#d94f3d' : '#f7efe2';
    ctx.fillRect(48 + i * (216 / stripes), 300, 216 / stripes, 44);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(48, 336, 216, 8);
  // vendor behind the left stall
  ctx.fillStyle = '#f2c9a0';
  circle(ctx, 156, 322, 15);
  ctx.fillStyle = '#3a3230';
  ctx.beginPath();
  ctx.arc(156, 318, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2e7d8a';
  rr(ctx, 138, 336, 36, 22, 6);
  // right stall
  ctx.fillStyle = '#4a5d3a';
  ctx.fillRect(336, 340, 200, 92);
  ctx.fillStyle = '#3a4a2e';
  ctx.fillRect(336, 340, 200, 10);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2e7d4f' : '#f7efe2';
    ctx.fillRect(328 + i * 43.2, 300, 43.2, 44);
  }
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(328, 336, 216, 8);
  // banner over the right stall: middle symbol gone on the right
  ctx.fillStyle = '#e9a13b';
  rr(ctx, 356, 246, 160, 34, 6);
  ctx.fillStyle = '#7a2e1d';
  star(ctx, 396, 263, 9);
  if (!changed.has('banner')) star(ctx, 436, 263, 9);
  star(ctx, 476, 263, 9);
  // fruit baskets: apples on the left, oranges on the right
  ctx.fillStyle = '#8a5a33';
  rr(ctx, 76, 366, 72, 18, 5);
  rr(ctx, 396, 366, 72, 18, 5);
  const fruitColor = changed.has('fruit') ? '#e8722a' : '#c0392b';
  for (const [x, y] of [[92, 360], [112, 354], [132, 360], [102, 366], [122, 366]]) {
    ctx.fillStyle = fruitColor;
    circle(ctx, x, y, 9);
  }
  for (const [x, y] of [[412, 360], [432, 354], [452, 360], [422, 366], [442, 366]]) {
    ctx.fillStyle = '#e8722a';
    circle(ctx, x, y, 9);
  }
  // jars on the right stall
  ctx.fillStyle = '#7fb3c8';
  rr(ctx, 492, 352, 18, 26, 4);
  ctx.fillStyle = '#e9a13b';
  rr(ctx, 514, 356, 16, 22, 4);
  // cat on the right stall roof: gone in the changed panel
  if (!changed.has('cat')) cat(ctx, 500, 296, 1, '#241f1c');
}

// ---------------------------------------------------------------- garden
function drawGarden(ctx, changed) {
  sky(ctx, [[0, '#cfe8c0'], [0.6, '#eef3d8'], [1, '#f2e8c8']]);
  // sun
  ctx.fillStyle = '#f6b73c';
  circle(ctx, 90, 70, 28);
  ctx.strokeStyle = '#f6b73c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(90 + Math.cos(a) * 36, 70 + Math.sin(a) * 36);
    ctx.lineTo(90 + Math.cos(a) * 48, 70 + Math.sin(a) * 48);
    ctx.stroke();
  }
  cloud(ctx, 420, 60, 1, 'rgba(255,255,255,0.95)');
  cloud(ctx, 520, 120, 0.7, 'rgba(255,255,255,0.9)');
  // an extra cloud drifts in on the right
  if (changed.has('cloud')) cloud(ctx, 300, 95, 0.85, 'rgba(255,255,255,0.92)');
  // butterflies: the middle one is gone in the changed panel
  butterfly(ctx, 180, 150, 1, '#e8722a', 0.3);
  if (!changed.has('butterfly')) butterfly(ctx, 330, 120, 1, '#7a5fd0', -0.3);
  butterfly(ctx, 450, 180, 0.9, '#2e7d8a', 0.2);
  // picket fence
  ctx.fillStyle = '#f7efe2';
  for (let x = 20; x < 600; x += 34) {
    poly(ctx, [[x, 400], [x + 12, 388], [x + 24, 400], [x + 24, 436], [x, 436]]);
  }
  ctx.fillRect(0, 414, 600, 8);
  // grass
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(0, 430, 600, 110);
  ctx.fillStyle = '#6a9a58';
  for (let x = 10; x < 600; x += 46) {
    poly(ctx, [[x, 470], [x + 4, 452], [x + 8, 470]]);
    poly(ctx, [[x + 200, 520], [x + 204, 502], [x + 208, 520]]);
  }
  // tree: one apple fewer on the right
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(104, 300, 22, 134);
  ctx.fillStyle = '#5d8a4a';
  circle(ctx, 88, 250, 52);
  circle(ctx, 150, 230, 56);
  circle(ctx, 116, 196, 48);
  ctx.fillStyle = '#6fa055';
  circle(ctx, 132, 262, 40);
  const apples = [[84, 262], [150, 240], [118, 214], [168, 268], [96, 300]];
  apples.forEach(([x, y], i) => {
    if (i === 1 && changed.has('apples')) return;
    ctx.fillStyle = '#c0392b';
    circle(ctx, x, y, 7);
  });
  // birdhouse on a post: the bird is gone in the changed panel
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(474, 260, 12, 172);
  ctx.fillStyle = '#c89a5e';
  ctx.fillRect(452, 214, 56, 48);
  ctx.fillStyle = '#a34a2e';
  poly(ctx, [[446, 216], [480, 188], [514, 216]]);
  ctx.fillStyle = '#2b2620';
  circle(ctx, 480, 238, 9);
  if (!changed.has('bird')) {
    ctx.fillStyle = '#3d7a9e';
    circle(ctx, 480, 200, 8);
    ctx.fillStyle = '#f6b73c';
    circle(ctx, 484, 196, 2.5);
    ctx.strokeStyle = '#3d7a9e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(472, 202);
    ctx.lineTo(462, 196);
    ctx.stroke();
  }
  // tea table with a white cloth
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(262, 398, 10, 34);
  ctx.fillRect(360, 398, 10, 34);
  ctx.fillStyle = '#f7efe2';
  rr(ctx, 246, 372, 138, 30, 8);
  ctx.fillStyle = 'rgba(200,180,150,0.5)';
  ctx.fillRect(246, 394, 138, 8);
  // teapot: red knob on the left, blue on the right
  ctx.fillStyle = '#3d7a9e';
  ellipse(ctx, 306, 352, 22, 16);
  poly(ctx, [[326, 346], [344, 338], [344, 348], [326, 356]]);
  ctx.strokeStyle = '#3d7a9e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(284, 352, 9, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#2e5d7a';
  ellipse(ctx, 306, 338, 12, 5);
  ctx.fillStyle = changed.has('teapot') ? '#3d7a9e' : '#c0392b';
  circle(ctx, 306, 332, 5);
  // cups: three on the left, two on the right
  const cups = [[268, 366], [318, 368], [356, 366]];
  cups.forEach(([x, y], i) => {
    if (i === 1 && changed.has('cups')) return;
    ctx.fillStyle = '#e9a13b';
    rr(ctx, x - 9, y - 6, 18, 12, 3);
    ctx.strokeStyle = '#e9a13b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 10, y, 4, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  });
  // tulips: one turns yellow on the right
  const tulips = [[60, 482, '#d94f3d'], [140, 478, '#e8722a'], [220, 484, '#d94f3d'], [430, 480, '#e8722a'], [520, 482, '#d94f3d']];
  tulips.forEach(([x, y, color], i) => {
    const petal = i === 2 && changed.has('tulip') ? '#f6d13c' : color;
    flower(ctx, x, y, 1, petal, '#f6d13c');
  });
  // daisies scattered on the grass
  flower(ctx, 40, 512, 0.8, '#f7efe2', '#f6b73c');
  flower(ctx, 560, 516, 0.8, '#f7efe2', '#f6b73c');
  flower(ctx, 380, 520, 0.7, '#f7efe2', '#f6b73c');
}

// ------------------------------------------------------------- registry
export const SCENES = [
  {
    id: 'harbor',
    name: 'Harbor at Dawn',
    difficulty: 'Easy',
    blurb: 'A quiet fishing harbor wakes up.',
    draw: drawHarbor,
    diffs: [
      { id: 'gull', label: 'a gull flew away', x: 250, y: 100, r: 22 },
      { id: 'beam', label: 'the lighthouse lamp went dark', x: 528, y: 152, r: 26 },
      { id: 'sail', label: 'the sail changed colour', x: 195, y: 285, r: 30 },
      { id: 'buoy', label: 'the buoy vanished', x: 420, y: 445, r: 22 },
      { id: 'cat', label: 'the pier cat wandered off', x: 300, y: 388, r: 24 },
      { id: 'flag', label: 'the lighthouse flag is gone', x: 528, y: 118, r: 20 },
      { id: 'crates', label: 'a crate went missing', x: 80, y: 372, r: 28 },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    difficulty: 'Medium',
    blurb: 'Lanterns, stalls and one sneaky cat.',
    draw: drawMarket,
    diffs: [
      { id: 'lantern', label: 'a lantern changed colour', x: 270, y: 132, r: 24 },
      { id: 'moon', label: 'the moon took a bite', x: 500, y: 72, r: 34 },
      { id: 'fruit', label: 'apples turned to oranges', x: 112, y: 360, r: 26 },
      { id: 'banner', label: 'a star fell off the banner', x: 436, y: 263, r: 24 },
      { id: 'cat', label: 'the stall cat slipped away', x: 500, y: 292, r: 24 },
      { id: 'awning', label: 'the awning lost a stripe', x: 156, y: 320, r: 30 },
      { id: 'star', label: 'an extra star appeared', x: 440, y: 42, r: 20 },
    ],
  },
  {
    id: 'garden',
    name: 'Garden Tea Party',
    difficulty: 'Tricky',
    blurb: 'Tea is served. Something is off.',
    draw: drawGarden,
    diffs: [
      { id: 'butterfly', label: 'a butterfly fluttered away', x: 330, y: 120, r: 24 },
      { id: 'teapot', label: 'the teapot knob changed colour', x: 306, y: 336, r: 26 },
      { id: 'tulip', label: 'a tulip turned yellow', x: 220, y: 482, r: 22 },
      { id: 'bird', label: 'the bird left its house', x: 480, y: 200, r: 24 },
      { id: 'cups', label: 'a teacup went missing', x: 318, y: 366, r: 24 },
      { id: 'apples', label: 'an apple fell from the tree', x: 150, y: 240, r: 22 },
      { id: 'cloud', label: 'an extra cloud drifted in', x: 300, y: 95, r: 26 },
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}

