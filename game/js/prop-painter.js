// Threadline Twins — procedural prop painter. Every prop is drawn from code on
// canvas (no images, no network). `flip` mirrors the prop, which is what makes
// the "flipped" change type visible on asymmetric kinds.

function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  c.fillStyle = fill; c.fill();
}
function poly(c, pts, fill) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
  c.closePath(); c.fillStyle = fill; c.fill();
}
function rect(c, x, y, w, h, fill, r = 0) {
  c.beginPath();
  if (r > 0 && c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  c.fillStyle = fill; c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 4) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function arcStroke(c, x, y, r, a0, a1, stroke, w = 4) {
  c.beginPath(); c.arc(x, y, r, a0, a1);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
const INK = 'rgba(20,24,40,0.85)';
const CREAM = '#fff7e6';

// Each painter draws inside a box of half-size s centred on (0,0), main colour `col`,
// accent `acc`. They are intentionally chunky so props read at thumbnail size.
const PAINTERS = {
  flag(c, s, col, acc) {
    line(c, -s * 0.55, -s, -s * 0.55, s, INK, 5);
    poly(c, [[-s * 0.55, -s], [s * 0.95, -s * 0.62], [-s * 0.55, -s * 0.2]], col);
    circle(c, -s * 0.1, -s * 0.6, s * 0.16, acc);
  },
  teapot(c, s, col, acc) {
    ellipse(c, 0, s * 0.15, s * 0.72, s * 0.55, col);
    poly(c, [[s * 0.55, -s * 0.1], [s * 1.05, -s * 0.55], [s * 0.8, s * 0.25]], col); // spout right
    arcStroke(c, -s * 0.78, s * 0.1, s * 0.34, Math.PI * 0.6, Math.PI * 1.5, col, 7); // handle left
    rect(c, -s * 0.3, -s * 0.55, s * 0.6, s * 0.22, acc, 6);
    circle(c, 0, -s * 0.68, s * 0.14, acc);
  },
  bird(c, s, col, acc) {
    ellipse(c, -s * 0.1, s * 0.15, s * 0.68, s * 0.5, col, -0.3);
    circle(c, s * 0.5, -s * 0.35, s * 0.36, col);
    poly(c, [[s * 0.8, -s * 0.42], [s * 1.15, -s * 0.25], [s * 0.78, -s * 0.12]], acc); // beak right
    poly(c, [[-s * 0.65, s * 0.3], [-s * 1.05, s * 0.65], [-s * 0.4, s * 0.62]], acc); // tail left
    circle(c, s * 0.58, -s * 0.42, s * 0.09, INK);
    ellipse(c, -s * 0.15, s * 0.1, s * 0.4, s * 0.24, acc, -0.4);
  },
  key(c, s, col, acc) {
    circle(c, -s * 0.55, 0, s * 0.42, col);
    circle(c, -s * 0.55, 0, s * 0.2, CREAM);
    rect(c, -s * 0.2, -s * 0.11, s * 1.15, s * 0.22, col, 5);
    rect(c, s * 0.55, s * 0.08, s * 0.18, s * 0.42, col, 3); // teeth hang on one side
    rect(c, s * 0.85, s * 0.08, s * 0.18, s * 0.3, col, 3);
    circle(c, s * 0.1, 0, s * 0.09, acc);
  },
  shoe(c, s, col, acc) {
    poly(c, [[-s * 0.85, s * 0.45], [-s * 0.8, -s * 0.5], [-s * 0.25, -s * 0.45],
      [s * 0.1, s * 0.05], [s * 0.95, s * 0.28], [s * 0.95, s * 0.45]], col); // toe points right
    rect(c, -s * 0.9, s * 0.45, s * 1.9, s * 0.22, acc, 6);
    line(c, -s * 0.45, -s * 0.3, -s * 0.05, -s * 0.05, CREAM, 5);
    line(c, -s * 0.2, -s * 0.38, s * 0.2, -s * 0.12, CREAM, 5);
  },
  umbrella(c, s, col, acc) {
    c.beginPath(); c.arc(0, s * 0.1, s * 0.95, Math.PI, 0); c.closePath();
    c.fillStyle = col; c.fill();
    poly(c, [[0, -s * 0.85], [s * 0.45, s * 0.1], [-s * 0.45, s * 0.1]], acc);
    line(c, 0, s * 0.05, 0, s * 0.75, INK, 5);
    arcStroke(c, -s * 0.22, s * 0.75, s * 0.22, 0, Math.PI, INK, 5); // hook curls left
    circle(c, 0, -s * 0.95, s * 0.1, acc);
  },
  fish(c, s, col, acc) {
    ellipse(c, s * 0.05, 0, s * 0.75, s * 0.42, col);
    poly(c, [[-s * 0.6, 0], [-s * 1.05, -s * 0.45], [-s * 1.05, s * 0.45]], acc); // tail left
    circle(c, s * 0.5, -s * 0.12, s * 0.1, INK); // eye right: head side
    arcStroke(c, s * 0.28, 0, s * 0.3, -1.1, 1.1, acc, 5);
    poly(c, [[-s * 0.1, -s * 0.38], [s * 0.25, -s * 0.72], [s * 0.4, -s * 0.34]], acc);
  },
  snail(c, s, col, acc) {
    ellipse(c, s * 0.15, s * 0.5, s * 0.85, s * 0.28, acc); // body
    circle(c, -s * 0.3, -s * 0.05, s * 0.58, col); // shell left
    arcStroke(c, -s * 0.3, -s * 0.05, s * 0.36, 0.4, Math.PI * 1.7, CREAM, 5);
    arcStroke(c, -s * 0.3, -s * 0.05, s * 0.18, 0.4, Math.PI * 1.9, CREAM, 4);
    line(c, s * 0.75, s * 0.35, s * 0.95, -s * 0.25, acc, 5); // eye stalks right
    line(c, s * 0.55, s * 0.35, s * 0.62, -s * 0.3, acc, 5);
    circle(c, s * 0.97, -s * 0.3, s * 0.11, col);
    circle(c, s * 0.63, -s * 0.36, s * 0.11, col);
  },
  signpost(c, s, col, acc) {
    rect(c, -s * 0.09, -s * 0.2, s * 0.18, s * 1.2, INK, 3);
    poly(c, [[-s * 0.75, -s * 0.95], [s * 0.45, -s * 0.95], [s * 0.9, -s * 0.68],
      [s * 0.45, -s * 0.4], [-s * 0.75, -s * 0.4]], col); // arrow board points right
    poly(c, [[s * 0.6, -s * 0.28], [-s * 0.35, -s * 0.28], [-s * 0.7, -s * 0.05],
      [-s * 0.35, s * 0.18], [s * 0.6, s * 0.18]], acc); // second board points left
    circle(c, 0, -s * 0.68, s * 0.1, CREAM);
  },
  mug(c, s, col, acc) {
    rect(c, -s * 0.62, -s * 0.55, s * 1.05, s * 1.15, col, 10);
    arcStroke(c, s * 0.62, 0, s * 0.36, -Math.PI / 2, Math.PI / 2, col, 9); // handle right
    rect(c, -s * 0.62, -s * 0.55, s * 1.05, s * 0.3, acc, 10);
    circle(c, -s * 0.1, s * 0.18, s * 0.2, CREAM);
  },
  kite(c, s, col, acc) {
    poly(c, [[0, -s], [s * 0.62, -s * 0.15], [0, s * 0.55], [-s * 0.62, -s * 0.15]], col);
    poly(c, [[0, -s], [s * 0.62, -s * 0.15], [0, -s * 0.15]], acc);
    line(c, 0, s * 0.55, -s * 0.45, s * 1.05, INK, 3); // tail drifts left
    poly(c, [[-s * 0.2, s * 0.78], [s * 0.05, s * 0.92], [-s * 0.32, s * 1.0]], acc);
  },
  sailboat(c, s, col, acc) {
    poly(c, [[-s * 0.9, s * 0.45], [s * 0.9, s * 0.45], [s * 0.55, s * 0.85], [-s * 0.55, s * 0.85]], acc);
    line(c, 0, -s * 0.95, 0, s * 0.45, INK, 5);
    poly(c, [[s * 0.08, -s * 0.9], [s * 0.08, s * 0.35], [s * 0.8, s * 0.35]], col); // big sail right
    poly(c, [[-s * 0.08, -s * 0.65], [-s * 0.08, s * 0.35], [-s * 0.55, s * 0.35]], CREAM);
    poly(c, [[0, -s * 0.95], [s * 0.42, -s * 0.82], [0, -s * 0.68]], acc);
  },
  lamp(c, s, col, acc) {
    poly(c, [[-s * 0.55, -s * 0.15], [s * 0.55, -s * 0.15], [s * 0.32, -s * 0.85], [-s * 0.32, -s * 0.85]], col);
    rect(c, -s * 0.07, -s * 0.15, s * 0.14, s * 0.85, INK, 3);
    ellipse(c, 0, s * 0.82, s * 0.5, s * 0.16, acc);
    circle(c, 0, -s * 0.45, s * 0.18, CREAM);
  },
  mushroom(c, s, col, acc) {
    rect(c, -s * 0.28, -s * 0.05, s * 0.56, s * 0.85, CREAM, 12);
    c.beginPath(); c.arc(0, s * 0.05, s * 0.9, Math.PI, 0); c.closePath();
    c.fillStyle = col; c.fill();
    circle(c, -s * 0.42, -s * 0.42, s * 0.16, CREAM);
    circle(c, s * 0.3, -s * 0.58, s * 0.13, CREAM);
    circle(c, s * 0.05, -s * 0.25, s * 0.11, acc);
  },
  tree(c, s, col, acc) {
    rect(c, -s * 0.13, s * 0.25, s * 0.26, s * 0.75, '#7c4a21', 4);
    circle(c, 0, -s * 0.45, s * 0.62, col);
    circle(c, -s * 0.5, -s * 0.05, s * 0.42, col);
    circle(c, s * 0.5, -s * 0.05, s * 0.42, col);
    circle(c, -s * 0.25, -s * 0.5, s * 0.12, acc);
    circle(c, s * 0.35, -s * 0.2, s * 0.12, acc);
    circle(c, 0, s * 0.05, s * 0.12, acc);
  },
  flower(c, s, col, acc) {
    line(c, 0, s * 0.1, 0, s * 0.95, '#2e7d32', 5);
    ellipse(c, -s * 0.3, s * 0.55, s * 0.3, s * 0.14, '#43aa8b', -0.5);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(c, Math.cos(a) * s * 0.42, -s * 0.35 + Math.sin(a) * s * 0.42, s * 0.3, col);
    }
    circle(c, 0, -s * 0.35, s * 0.26, acc);
  },
  star(c, s, col, acc) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? s : s * 0.45;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    poly(c, pts, col);
    circle(c, 0, 0, s * 0.18, acc);
  },
  moon(c, s, col, acc) {
    circle(c, 0, 0, s * 0.85, col);
    circle(c, s * 0.42, -s * 0.25, s * 0.68, acc);
    circle(c, -s * 0.35, s * 0.35, s * 0.12, acc);
  },
  sun(c, s, col, acc) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(c, Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62,
        Math.cos(a) * s * 0.98, Math.sin(a) * s * 0.98, acc, 7);
    }
    circle(c, 0, 0, s * 0.58, col);
    circle(c, -s * 0.18, -s * 0.1, s * 0.08, INK);
    circle(c, s * 0.18, -s * 0.1, s * 0.08, INK);
    arcStroke(c, 0, s * 0.08, s * 0.28, 0.3, Math.PI - 0.3, INK, 4);
  },
  cloud(c, s, col, acc) {
    circle(c, -s * 0.45, s * 0.15, s * 0.42, col);
    circle(c, 0, -s * 0.2, s * 0.55, col);
    circle(c, s * 0.5, s * 0.12, s * 0.4, col);
    rect(c, -s * 0.8, s * 0.05, s * 1.6, s * 0.45, col, 16);
    circle(c, s * 0.15, -s * 0.3, s * 0.14, acc);
  },
  house(c, s, col, acc) {
    rect(c, -s * 0.65, -s * 0.05, s * 1.3, s * 0.95, CREAM, 4);
    poly(c, [[-s * 0.85, -s * 0.05], [0, -s * 0.85], [s * 0.85, -s * 0.05]], col);
    rect(c, -s * 0.18, s * 0.3, s * 0.36, s * 0.6, acc, 6);
    rect(c, -s * 0.52, s * 0.18, s * 0.3, s * 0.3, acc, 3);
    rect(c, s * 0.28, s * 0.18, s * 0.3, s * 0.3, acc, 3);
    rect(c, s * 0.42, -s * 0.72, s * 0.22, s * 0.4, INK, 2);
  },
  castle(c, s, col, acc) {
    rect(c, -s * 0.7, -s * 0.25, s * 1.4, s * 1.15, col, 4);
    rect(c, -s * 0.85, -s * 0.75, s * 0.42, s * 1.65, col, 4);
    rect(c, s * 0.43, -s * 0.75, s * 0.42, s * 1.65, col, 4);
    poly(c, [[-s * 0.92, -s * 0.75], [-s * 0.64, -s * 1.1], [-s * 0.36, -s * 0.75]], acc);
    poly(c, [[s * 0.36, -s * 0.75], [s * 0.64, -s * 1.1], [s * 0.92, -s * 0.75]], acc);
    c.beginPath(); c.arc(0, s * 0.9, s * 0.3, Math.PI, 0); c.closePath();
    c.fillStyle = INK; c.fill();
    rect(c, -s * 0.3, s * 0.35, s * 0.6, s * 0.55, INK, 2);
  },
  rocket(c, s, col, acc) {
    ellipse(c, 0, -s * 0.15, s * 0.42, s * 0.8, CREAM);
    poly(c, [[-s * 0.42, -s * 0.55], [0, -s * 1.05], [s * 0.42, -s * 0.55]], col);
    circle(c, 0, -s * 0.3, s * 0.2, acc);
    poly(c, [[-s * 0.4, s * 0.3], [-s * 0.85, s * 0.85], [-s * 0.25, s * 0.7]], col);
    poly(c, [[s * 0.4, s * 0.3], [s * 0.85, s * 0.85], [s * 0.25, s * 0.7]], col);
    poly(c, [[-s * 0.2, s * 0.68], [s * 0.2, s * 0.68], [0, s * 1.1]], acc);
  },
  balloon(c, s, col, acc) {
    ellipse(c, 0, -s * 0.3, s * 0.62, s * 0.72, col);
    ellipse(c, -s * 0.2, -s * 0.45, s * 0.2, s * 0.42, acc);
    line(c, -s * 0.18, s * 0.38, -s * 0.28, s * 0.68, INK, 3);
    line(c, s * 0.18, s * 0.38, s * 0.28, s * 0.68, INK, 3);
    rect(c, -s * 0.32, s * 0.68, s * 0.64, s * 0.34, '#8b5e34', 4);
  },
  book(c, s, col, acc) {
    rect(c, -s * 0.62, -s * 0.8, s * 1.24, s * 1.6, col, 8);
    rect(c, -s * 0.62, -s * 0.8, s * 0.24, s * 1.6, acc, 8);
    rect(c, -s * 0.2, -s * 0.5, s * 0.62, s * 0.16, CREAM, 4);
    rect(c, -s * 0.2, -s * 0.15, s * 0.62, s * 0.16, CREAM, 4);
    circle(c, s * 0.12, s * 0.42, s * 0.2, acc);
  },
  clock(c, s, col, acc) {
    circle(c, 0, 0, s * 0.88, col);
    circle(c, 0, 0, s * 0.7, CREAM);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      circle(c, Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.07, INK);
    }
    line(c, 0, 0, s * 0.15, -s * 0.48, INK, 6);
    line(c, 0, 0, s * 0.45, s * 0.18, acc, 6);
    circle(c, 0, 0, s * 0.1, col);
  },
  gem(c, s, col, acc) {
    poly(c, [[-s * 0.7, -s * 0.45], [s * 0.7, -s * 0.45], [s * 0.35, s * 0.75], [-s * 0.35, s * 0.75]], col);
    poly(c, [[-s * 0.7, -s * 0.45], [-s * 0.35, -s * 0.85], [s * 0.35, -s * 0.85], [s * 0.7, -s * 0.45]], acc);
    line(c, -s * 0.35, -s * 0.45, 0, s * 0.75, CREAM, 3);
    line(c, s * 0.35, -s * 0.45, 0, s * 0.75, CREAM, 3);
  },
  crown(c, s, col, acc) {
    poly(c, [[-s * 0.85, s * 0.55], [-s * 0.85, -s * 0.45], [-s * 0.4, s * 0.05],
      [0, -s * 0.7], [s * 0.4, s * 0.05], [s * 0.85, -s * 0.45], [s * 0.85, s * 0.55]], col);
    rect(c, -s * 0.85, s * 0.55, s * 1.7, s * 0.28, acc, 6);
    circle(c, 0, s * 0.28, s * 0.16, acc);
    circle(c, -s * 0.5, s * 0.3, s * 0.12, CREAM);
    circle(c, s * 0.5, s * 0.3, s * 0.12, CREAM);
  },
  anchor(c, s, col, acc) {
    circle(c, 0, -s * 0.72, s * 0.2, col);
    circle(c, 0, -s * 0.72, s * 0.09, CREAM);
    line(c, 0, -s * 0.5, 0, s * 0.7, col, 9);
    line(c, -s * 0.5, -s * 0.3, s * 0.5, -s * 0.3, col, 8);
    arcStroke(c, 0, s * 0.05, s * 0.68, 0.25, Math.PI - 0.25, col, 9);
    poly(c, [[-s * 0.68, s * 0.2], [-s * 0.95, s * 0.55], [-s * 0.38, s * 0.5]], acc);
    poly(c, [[s * 0.68, s * 0.2], [s * 0.95, s * 0.55], [s * 0.38, s * 0.5]], acc);
  },
  shell(c, s, col, acc) {
    c.beginPath(); c.arc(0, s * 0.45, s * 0.85, Math.PI, 0); c.closePath();
    c.fillStyle = col; c.fill();
    for (let i = -2; i <= 2; i++) {
      line(c, 0, s * 0.45, i * s * 0.36, -s * 0.32 + Math.abs(i) * s * 0.14, acc, 4);
    }
    rect(c, -s * 0.45, s * 0.4, s * 0.9, s * 0.24, acc, 8);
  },
  leaf(c, s, col, acc) {
    c.beginPath();
    c.moveTo(-s * 0.7, s * 0.7);
    c.quadraticCurveTo(-s * 0.75, -s * 0.6, s * 0.75, -s * 0.75);
    c.quadraticCurveTo(s * 0.6, s * 0.65, -s * 0.7, s * 0.7);
    c.fillStyle = col; c.fill();
    line(c, -s * 0.7, s * 0.7, s * 0.6, -s * 0.6, acc, 4);
  },
  apple(c, s, col, acc) {
    circle(c, -s * 0.32, s * 0.18, s * 0.52, col);
    circle(c, s * 0.32, s * 0.18, s * 0.52, col);
    line(c, 0, -s * 0.25, s * 0.12, -s * 0.7, '#7c4a21', 6);
    ellipse(c, s * 0.42, -s * 0.62, s * 0.34, s * 0.16, acc, -0.5);
    ellipse(c, -s * 0.35, -s * 0.05, s * 0.16, s * 0.3, 'rgba(255,255,255,0.55)', 0.4);
  },
  pear(c, s, col, acc) {
    circle(c, 0, s * 0.38, s * 0.58, col);
    circle(c, 0, -s * 0.28, s * 0.38, col);
    line(c, 0, -s * 0.6, s * 0.1, -s * 0.95, '#7c4a21', 6);
    ellipse(c, s * 0.4, -s * 0.8, s * 0.3, s * 0.14, acc, -0.5);
  },
  cupcake(c, s, col, acc) {
    poly(c, [[-s * 0.62, s * 0.05], [s * 0.62, s * 0.05], [s * 0.42, s * 0.85], [-s * 0.42, s * 0.85]], acc);
    circle(c, -s * 0.42, -s * 0.05, s * 0.36, col);
    circle(c, s * 0.42, -s * 0.05, s * 0.36, col);
    circle(c, 0, -s * 0.38, s * 0.44, col);
    circle(c, 0, -s * 0.85, s * 0.18, '#e11d48');
    line(c, -s * 0.25, s * 0.15, -s * 0.15, s * 0.75, CREAM, 4);
    line(c, s * 0.25, s * 0.15, s * 0.15, s * 0.75, CREAM, 4);
  },
  lantern(c, s, col, acc) {
    rect(c, -s * 0.35, -s * 0.95, s * 0.7, s * 0.2, INK, 5);
    ellipse(c, 0, 0, s * 0.62, s * 0.78, col);
    ellipse(c, 0, 0, s * 0.34, s * 0.78, acc);
    line(c, -s * 0.62, -s * 0.3, s * 0.62, -s * 0.3, INK, 3);
    line(c, -s * 0.62, s * 0.3, s * 0.62, s * 0.3, INK, 3);
    rect(c, -s * 0.35, s * 0.78, s * 0.7, s * 0.2, INK, 5);
    line(c, 0, s * 0.98, 0, s * 1.12, acc, 5);
  },
  bell(c, s, col, acc) {
    c.beginPath();
    c.moveTo(-s * 0.6, s * 0.55);
    c.quadraticCurveTo(-s * 0.55, -s * 0.55, 0, -s * 0.65);
    c.quadraticCurveTo(s * 0.55, -s * 0.55, s * 0.6, s * 0.55);
    c.closePath(); c.fillStyle = col; c.fill();
    rect(c, -s * 0.72, s * 0.5, s * 1.44, s * 0.2, acc, 8);
    circle(c, 0, s * 0.88, s * 0.17, acc);
    circle(c, 0, -s * 0.8, s * 0.14, acc);
  },
  hat(c, s, col, acc) {
    ellipse(c, 0, s * 0.5, s * 0.95, s * 0.24, col);
    rect(c, -s * 0.48, -s * 0.75, s * 0.96, s * 1.28, col, 10);
    rect(c, -s * 0.48, s * 0.18, s * 0.96, s * 0.3, acc, 4);
    circle(c, s * 0.62, s * 0.32, s * 0.16, acc); // feather dot sits right
    poly(c, [[s * 0.48, -s * 0.7], [s * 0.95, -s * 1.05], [s * 0.7, -s * 0.4]], acc);
  },
  scissors(c, s, col, acc) {
    line(c, -s * 0.55, s * 0.55, s * 0.75, -s * 0.8, col, 8); // blades cross
    line(c, -s * 0.55, -s * 0.55, s * 0.75, s * 0.8, acc, 8);
    circle(c, -s * 0.68, s * 0.68, s * 0.24, col);
    circle(c, -s * 0.68, s * 0.68, s * 0.11, CREAM);
    circle(c, -s * 0.68, -s * 0.68, s * 0.24, acc);
    circle(c, -s * 0.68, -s * 0.68, s * 0.11, CREAM);
    circle(c, 0, 0, s * 0.1, INK);
  },
  guitar(c, s, col, acc) {
    c.save(); c.rotate(-0.6);
    circle(c, -s * 0.25, s * 0.35, s * 0.58, col);
    circle(c, s * 0.05, -s * 0.05, s * 0.44, col);
    circle(c, -s * 0.1, s * 0.18, s * 0.24, INK);
    rect(c, s * 0.22, -s * 1.05, s * 0.2, s * 0.95, '#7c4a21', 4); // neck leans one way
    rect(c, s * 0.16, -s * 1.2, s * 0.32, s * 0.24, acc, 4);
    c.restore();
  },
  telescope(c, s, col, acc) {
    c.save(); c.rotate(-0.55);
    rect(c, -s * 0.95, -s * 0.22, s * 1.5, s * 0.44, col, 12); // tube points up-right
    rect(c, s * 0.45, -s * 0.3, s * 0.35, s * 0.6, acc, 8);
    rect(c, -s * 1.05, -s * 0.14, s * 0.2, s * 0.28, acc, 5);
    c.restore();
    line(c, -s * 0.1, s * 0.25, -s * 0.55, s * 0.95, INK, 6);
    line(c, -s * 0.1, s * 0.25, s * 0.4, s * 0.95, INK, 6);
    circle(c, -s * 0.1, s * 0.22, s * 0.13, acc);
  },
};

export const PAINTER_KINDS = Object.keys(PAINTERS);

// Draw one prop at (x, y) in panel space. `palette` is the scene's colour list.
export function drawProp(c, prop, palette) {
  if (prop.gone) return;
  const painter = PAINTERS[prop.kind] || PAINTERS.star;
  const col = palette[prop.color % palette.length];
  const acc = palette[(prop.color + 2) % palette.length];
  c.save();
  c.translate(prop.x, prop.y);
  if (prop.flip) c.scale(-1, 1);
  // soft drop shadow so props sit on the backdrop instead of floating flat
  ellipse(c, 0, prop.s * 0.92, prop.s * 0.72, prop.s * 0.16, 'rgba(15,20,40,0.18)');
  painter(c, prop.s, col, acc === col ? CREAM : acc);
  c.restore();
}
