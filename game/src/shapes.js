// Little Worlds — Spot the Difference: small canvas helpers every scene
// painter shares, so the three scenes read as one hand-drawn picture book.
export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function strokePoly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.stroke();
}

// A soft five-point star, used for night skies and sparkles.
export function star(ctx, x, y, r, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// A puffy three-bump cloud.
export function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  circle(ctx, x, y, 20 * s);
  circle(ctx, x + 22 * s, y + 4 * s, 16 * s);
  circle(ctx, x - 22 * s, y + 5 * s, 15 * s);
  ctx.fillRect(x - 34 * s, y - 2 * s, 68 * s, 16 * s);
}

// A simple gull: two curved wing strokes.
export function gull(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * s, y);
  ctx.quadraticCurveTo(x - 5 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 5 * s, y - 7 * s, x + 11 * s, y);
  ctx.stroke();
}

// A sitting cat silhouette, tail curled around its paws.
export function cat(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  // body
  ellipse(ctx, x, y - 8 * s, 11 * s, 14 * s);
  // head
  circle(ctx, x, y - 26 * s, 9 * s);
  // ears
  poly(ctx, [[x - 8 * s, y - 30 * s], [x - 5 * s, y - 38 * s], [x - 2 * s, y - 31 * s]]);
  poly(ctx, [[x + 2 * s, y - 31 * s], [x + 5 * s, y - 38 * s], [x + 8 * s, y - 30 * s]]);
  // tail curling around the base
  ctx.strokeStyle = color;
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x + 8 * s, y - 2 * s, 8 * s, -0.4, Math.PI * 0.9);
  ctx.stroke();
}

// A paper lantern: ribbed round body, gold caps, tassel.
export function lantern(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ellipse(ctx, x, y, r, r * 0.86);
  ctx.strokeStyle = 'rgba(120,40,20,0.45)';
  ctx.lineWidth = 1.5;
  for (const dy of [-r * 0.4, 0, r * 0.4]) {
    ctx.beginPath();
    ctx.ellipse(x, y + dy, r * 0.94, r * 0.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#e9a13b';
  ctx.fillRect(x - 5, y - r * 0.86 - 3, 10, 5);
  ctx.fillRect(x - 5, y + r * 0.86 - 2, 10, 5);
  ctx.strokeStyle = '#c65d21';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.86 + 3);
  ctx.lineTo(x, y + r * 0.86 + 12);
  ctx.stroke();
}

// A five-petal flower on a stem.
export function flower(ctx, x, y, s, petal, center) {
  ctx.strokeStyle = '#3d7a44';
  ctx.lineWidth = 2.5 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y + 22 * s);
  ctx.stroke();
  ctx.fillStyle = petal;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 6.5 * s);
  }
  ctx.fillStyle = center;
  circle(ctx, x, y, 5 * s);
}

// A butterfly: two wing pairs and a body, wings tilted by flap (-1..1).
export function butterfly(ctx, x, y, s, color, flap = 0.3) {
  const spread = 1 - Math.abs(flap) * 0.45;
  ctx.fillStyle = color;
  ellipse(ctx, x - 7 * s * spread, y - 3 * s, 8 * s, 6 * s);
  ellipse(ctx, x + 7 * s * spread, y - 3 * s, 8 * s, 6 * s);
  ellipse(ctx, x - 5 * s * spread, y + 5 * s, 5.5 * s, 4.5 * s);
  ellipse(ctx, x + 5 * s * spread, y + 5 * s, 5.5 * s, 4.5 * s);
  ctx.strokeStyle = '#2b2620';
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(x, y - 7 * s);
  ctx.lineTo(x, y + 8 * s);
  ctx.stroke();
}
