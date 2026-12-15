// Twin Hunt — all artwork is vector shapes drawn on canvas at runtime.
import { PANEL_W, PANEL_H } from './scenes.js';

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}

function backdrop(ctx, cfg) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, cfg.sky[0]); g.addColorStop(0.55, cfg.sky[1]); g.addColorStop(1, cfg.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // Deterministic speckle: stars / sparkles / bubbles depending on mood.
  let seed = cfg.seed;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.16 + rnd() * 0.5;
    circle(ctx, rnd() * PANEL_W, rnd() * cfg.groundY * 0.92, 0.8 + rnd() * 1.9, '#ffffff');
  }
  ctx.globalAlpha = 1;
  const [sx, sy, sr, sc] = cfg.sun;
  const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr * 3.1);
  glow.addColorStop(0, sc); glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.globalAlpha = 0.75; circle(ctx, sx, sy, sr * 3.1, glow); ctx.globalAlpha = 1;
  circle(ctx, sx, sy, sr, sc);
  circle(ctx, sx - sr * 0.3, sy - sr * 0.12, sr * 0.16, 'rgba(0,0,0,0.08)');
  circle(ctx, sx + sr * 0.34, sy + sr * 0.28, sr * 0.12, 'rgba(0,0,0,0.08)');
  // Far ridge / rooftops / reef silhouette.
  ctx.fillStyle = cfg.hill;
  ctx.beginPath(); ctx.moveTo(0, cfg.groundY);
  for (let x = 0; x <= PANEL_W; x += 40) {
    const peak = cfg.backdrop === 'city' || cfg.backdrop === 'glasshouse'
      ? cfg.groundY - 58 - ((x * 37) % 53)
      : cfg.groundY - 34 - Math.abs(Math.sin(x * 0.017 + cfg.seed)) * 74;
    ctx.lineTo(x, peak); ctx.lineTo(x + 20, peak + 16);
  }
  ctx.lineTo(PANEL_W, cfg.groundY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = cfg.hill2;
  ctx.beginPath(); ctx.moveTo(0, cfg.groundY + 6);
  for (let x = 0; x <= PANEL_W; x += 56) ctx.lineTo(x, cfg.groundY - 8 - Math.abs(Math.cos(x * 0.013 + cfg.seed)) * 34);
  ctx.lineTo(PANEL_W, cfg.groundY + 6); ctx.closePath(); ctx.fill();
  // Ground / sea / snowfield.
  const gg = ctx.createLinearGradient(0, cfg.groundY, 0, PANEL_H);
  gg.addColorStop(0, cfg.ground); gg.addColorStop(1, shade(cfg.ground, -34));
  ctx.fillStyle = gg; ctx.fillRect(0, cfg.groundY, PANEL_W, PANEL_H - cfg.groundY);
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 26; i++) {
    const y = cfg.groundY + 8 + rnd() * (PANEL_H - cfg.groundY - 16);
    line(ctx, rnd() * PANEL_W, y, rnd() * PANEL_W, y, '#ffffff', 1.4);
  }
  ctx.globalAlpha = 1;
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

const DRAW = {
  cloud(ctx, o) {
    ctx.fillStyle = 'rgba(255,255,255,0.94)';
    for (const [dx, dy, r] of [[-0.8, 0.16, 0.55], [-0.28, -0.18, 0.72], [0.34, -0.1, 0.64], [0.85, 0.18, 0.48]])
      circle(ctx, dx * o.s, dy * o.s, r * o.s, 'rgba(255,255,255,0.94)');
    rr(ctx, -o.s * 1.05, o.s * 0.08, o.s * 2.1, o.s * 0.5, o.s * 0.25, 'rgba(255,255,255,0.94)');
    if (o.detail) circle(ctx, o.s * 0.25, o.s * 0.3, o.s * 0.16, o.c);
  },
  star(ctx, o) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? o.s * 0.45 : o.s, a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    poly(ctx, pts, o.c);
    if (o.detail) circle(ctx, 0, 0, o.s * 0.22, o.c2);
  },
  tree(ctx, o) {
    rr(ctx, -o.s * 0.12, o.s * 0.2, o.s * 0.24, o.s * 0.95, 3, '#7a4a21');
    circle(ctx, 0, -o.s * 0.35, o.s * 0.78, o.c);
    circle(ctx, -o.s * 0.55, o.s * 0.05, o.s * 0.5, shade2(o.c, -18));
    circle(ctx, o.s * 0.55, o.s * 0.05, o.s * 0.5, shade2(o.c, 14));
    if (o.detail) for (const [dx, dy] of [[-0.3, -0.5], [0.28, -0.28], [0, 0.05], [-0.55, 0], [0.5, -0.62]])
      circle(ctx, dx * o.s, dy * o.s, o.s * 0.13, o.c2);
  },
  pine(ctx, o) {
    rr(ctx, -o.s * 0.1, o.s * 0.55, o.s * 0.2, o.s * 0.55, 2, '#6b4423');
    for (let i = 0; i < 3; i++) {
      const w = o.s * (1.05 - i * 0.26), y = o.s * (0.62 - i * 0.52);
      poly(ctx, [[-w, y], [w, y], [0, y - o.s * 0.85]], i === 1 ? shade2(o.c, -16) : o.c);
    }
    if (o.detail) circle(ctx, 0, -o.s * 1.02, o.s * 0.16, o.c2);
  },
  house(ctx, o) {
    rr(ctx, -o.s * 0.85, -o.s * 0.1, o.s * 1.7, o.s * 1.15, 3, o.c);
    poly(ctx, [[-o.s * 1.02, -o.s * 0.08], [o.s * 1.02, -o.s * 0.08], [0, -o.s * 0.95]], o.c2);
    rr(ctx, -o.s * 0.2, o.s * 0.35, o.s * 0.4, o.s * 0.7, 3, '#5b3a29');
    rr(ctx, -o.s * 0.68, o.s * 0.12, o.s * 0.34, o.s * 0.34, 2, '#fff3b0');
    if (o.detail) rr(ctx, o.s * 0.36, o.s * 0.12, o.s * 0.34, o.s * 0.34, 2, '#fff3b0');
    rr(ctx, o.s * 0.48, -o.s * 0.92, o.s * 0.26, o.s * 0.5, 2, '#8d6e63');
  },
  lamp(ctx, o) {
    line(ctx, 0, o.s * 1.05, 0, -o.s * 0.55, '#263238', 4);
    line(ctx, 0, -o.s * 0.55, o.s * 0.5, -o.s * 0.55, '#263238', 4);
    circle(ctx, o.s * 0.58, -o.s * 0.42, o.s * 0.34, o.c);
    circle(ctx, o.s * 0.58, -o.s * 0.42, o.s * 0.17, '#fffbe6');
    if (o.detail) { ctx.globalAlpha = 0.3; circle(ctx, o.s * 0.58, -o.s * 0.42, o.s * 0.72, o.c); ctx.globalAlpha = 1; }
    rr(ctx, -o.s * 0.3, o.s * 1.02, o.s * 0.6, o.s * 0.14, 3, '#263238');
  },
  lantern(ctx, o) {
    line(ctx, 0, -o.s * 1.25, 0, -o.s * 0.62, 'rgba(20,20,40,0.65)', 2);
    ctx.beginPath(); ctx.ellipse(0, 0, o.s * 0.66, o.s * 0.82, 0, 0, Math.PI * 2);
    ctx.fillStyle = o.c; ctx.fill();
    ctx.globalAlpha = 0.45;
    for (const k of [-0.4, 0, 0.4]) {
      ctx.beginPath(); ctx.ellipse(k * o.s, 0, o.s * 0.3, o.s * 0.8, 0, 0, Math.PI * 2);
      ctx.strokeStyle = shade2(o.c, -36); ctx.lineWidth = 1.6; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    rr(ctx, -o.s * 0.3, -o.s * 0.92, o.s * 0.6, o.s * 0.16, 2, '#37474f');
    if (o.detail) { line(ctx, 0, o.s * 0.82, 0, o.s * 1.2, o.c2, 3); circle(ctx, 0, o.s * 1.28, o.s * 0.13, o.c2); }
  },
  boat(ctx, o) {
    poly(ctx, [[-o.s * 1.05, o.s * 0.45], [o.s * 1.05, o.s * 0.45], [o.s * 0.7, o.s * 0.95], [-o.s * 0.7, o.s * 0.95]], o.c);
    line(ctx, 0, o.s * 0.45, 0, -o.s * 1.05, '#5b3a29', 3.5);
    poly(ctx, [[o.s * 0.08, -o.s * 1.0], [o.s * 0.08, o.s * 0.35], [o.s * 0.78, o.s * 0.35]], '#ffffff');
    poly(ctx, [[-o.s * 0.08, -o.s * 0.82], [-o.s * 0.08, o.s * 0.35], [-o.s * 0.62, o.s * 0.35]], o.c2);
    if (o.detail) poly(ctx, [[0, -o.s * 1.05], [o.s * 0.52, -o.s * 0.92], [0, -o.s * 0.78]], o.c);
  },
  balloon(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, -o.s * 0.35, o.s * 0.78, o.s * 0.92, 0, 0, Math.PI * 2);
    ctx.fillStyle = o.c; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, -o.s * 0.35, o.s * 0.78, o.s * 0.92, 0, 0, Math.PI * 2); ctx.clip();
    rr(ctx, -o.s * 0.26, -o.s * 1.3, o.s * 0.52, o.s * 1.9, 0, o.c2);
    if (o.detail) rr(ctx, -o.s * 0.85, -o.s * 0.55, o.s * 1.7, o.s * 0.3, 0, '#ffffff');
    ctx.restore();
    line(ctx, -o.s * 0.4, o.s * 0.42, -o.s * 0.26, o.s * 0.82, '#5b3a29', 2);
    line(ctx, o.s * 0.4, o.s * 0.42, o.s * 0.26, o.s * 0.82, '#5b3a29', 2);
    rr(ctx, -o.s * 0.32, o.s * 0.8, o.s * 0.64, o.s * 0.42, 3, '#8d5a2b');
  },
  flower(ctx, o) {
    line(ctx, 0, o.s * 1.05, 0, o.s * 0.1, '#2d6a4f', 3.5);
    poly(ctx, [[0, o.s * 0.62], [-o.s * 0.55, o.s * 0.42], [-o.s * 0.08, o.s * 0.86]], '#40916c');
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * o.s * 0.42, -o.s * 0.28 + Math.sin(a) * o.s * 0.42, o.s * 0.34, o.s * 0.22, a, 0, Math.PI * 2);
      ctx.fillStyle = o.c; ctx.fill();
    }
    circle(ctx, 0, -o.s * 0.28, o.s * 0.27, o.c2);
    if (o.detail) circle(ctx, 0, -o.s * 0.28, o.s * 0.11, '#5b3a29');
  },
  mushroom(ctx, o) {
    rr(ctx, -o.s * 0.28, -o.s * 0.05, o.s * 0.56, o.s * 0.95, o.s * 0.2, '#fff8e7');
    ctx.beginPath(); ctx.arc(0, -o.s * 0.02, o.s * 0.92, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    if (o.detail) for (const [dx, dy, r] of [[-0.42, -0.42, 0.16], [0.1, -0.68, 0.13], [0.48, -0.3, 0.11]])
      circle(ctx, dx * o.s, dy * o.s, r * o.s, '#ffffff');
  },
  bird(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, 0, o.s * 0.72, o.s * 0.46, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = o.c; ctx.fill();
    circle(ctx, o.s * 0.62, -o.s * 0.34, o.s * 0.34, o.c);
    poly(ctx, [[o.s * 0.92, -o.s * 0.36], [o.s * 1.3, -o.s * 0.22], [o.s * 0.9, -o.s * 0.12]], '#ffb703');
    circle(ctx, o.s * 0.7, -o.s * 0.42, o.s * 0.08, '#14213d');
    ctx.beginPath(); ctx.ellipse(-o.s * 0.08, -o.s * 0.08, o.s * 0.46, o.s * 0.24, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = o.c2; ctx.fill();
    poly(ctx, [[-o.s * 0.66, 0], [-o.s * 1.18, -o.s * 0.34], [-o.s * 1.05, o.s * 0.22]], shade2(o.c, -22));
    if (o.detail) circle(ctx, o.s * 0.45, -o.s * 0.62, o.s * 0.14, o.c2);
  },
  cat(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, o.s * 0.42, o.s * 0.62, o.s * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = o.c; ctx.fill();
    circle(ctx, 0, -o.s * 0.42, o.s * 0.52, o.c);
    poly(ctx, [[-o.s * 0.46, -o.s * 0.72], [-o.s * 0.5, -o.s * 1.18], [-o.s * 0.08, -o.s * 0.86]], o.c);
    poly(ctx, [[o.s * 0.46, -o.s * 0.72], [o.s * 0.5, -o.s * 1.18], [o.s * 0.08, -o.s * 0.86]], o.c);
    circle(ctx, -o.s * 0.19, -o.s * 0.46, o.s * 0.07, '#14213d');
    circle(ctx, o.s * 0.19, -o.s * 0.46, o.s * 0.07, '#14213d');
    poly(ctx, [[-o.s * 0.08, -o.s * 0.28], [o.s * 0.08, -o.s * 0.28], [0, -o.s * 0.16]], '#ff8fa3');
    ctx.beginPath(); ctx.arc(o.s * 0.72, o.s * 0.55, o.s * 0.42, -0.4, 2.2);
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.18; ctx.stroke();
    if (o.detail) rr(ctx, -o.s * 0.34, -o.s * 0.02, o.s * 0.68, o.s * 0.16, o.s * 0.08, o.c2);
  },
  teapot(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, o.s * 0.25, o.s * 0.78, o.s * 0.58, 0, 0, Math.PI * 2);
    ctx.fillStyle = o.c; ctx.fill();
    poly(ctx, [[-o.s * 0.7, o.s * 0.05], [-o.s * 1.28, -o.s * 0.42], [-o.s * 0.62, o.s * 0.42]], o.c);
    ctx.beginPath(); ctx.arc(o.s * 0.88, o.s * 0.18, o.s * 0.36, -1.2, 1.35);
    ctx.strokeStyle = o.c; ctx.lineWidth = o.s * 0.16; ctx.stroke();
    rr(ctx, -o.s * 0.34, -o.s * 0.42, o.s * 0.68, o.s * 0.18, o.s * 0.09, shade2(o.c, -24));
    circle(ctx, 0, -o.s * 0.52, o.s * 0.15, o.c2);
    if (o.detail) for (const dx of [-0.4, 0, 0.4]) circle(ctx, dx * o.s, o.s * 0.28, o.s * 0.12, '#ffffff');
  },
  umbrella(ctx, o) {
    ctx.beginPath(); ctx.arc(0, o.s * 0.05, o.s * 1.02, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(0, o.s * 0.05, o.s * 1.02, Math.PI, 0); ctx.closePath(); ctx.clip();
    rr(ctx, -o.s * 0.34, -o.s * 1.05, o.s * 0.68, o.s * 1.15, 0, o.c2);
    if (o.detail) rr(ctx, -o.s * 1.05, -o.s * 0.42, o.s * 2.1, o.s * 0.24, 0, '#ffffff');
    ctx.restore();
    line(ctx, 0, -o.s * 0.98, 0, o.s * 0.92, '#5b3a29', 3.5);
    ctx.beginPath(); ctx.arc(o.s * 0.2, o.s * 0.92, o.s * 0.2, Math.PI, 0, true);
    ctx.strokeStyle = '#5b3a29'; ctx.lineWidth = 3.5; ctx.stroke();
  },
  flag(ctx, o) {
    line(ctx, -o.s * 0.55, o.s * 1.05, -o.s * 0.55, -o.s * 1.05, '#5b3a29', 3.5);
    ctx.beginPath();
    ctx.moveTo(-o.s * 0.55, -o.s * 1.02);
    ctx.quadraticCurveTo(o.s * 0.25, -o.s * 1.22, o.s * 0.95, -o.s * 0.82);
    ctx.quadraticCurveTo(o.s * 0.25, -o.s * 0.58, -o.s * 0.55, -o.s * 0.38);
    ctx.closePath(); ctx.fillStyle = o.c; ctx.fill();
    if (o.detail) circle(ctx, o.s * 0.12, -o.s * 0.8, o.s * 0.17, o.c2);
  },
  fish(ctx, o) {
    ctx.beginPath(); ctx.ellipse(0, 0, o.s * 0.92, o.s * 0.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = o.c; ctx.fill();
    poly(ctx, [[-o.s * 0.82, 0], [-o.s * 1.35, -o.s * 0.52], [-o.s * 1.35, o.s * 0.52]], o.c2);
    circle(ctx, o.s * 0.55, -o.s * 0.12, o.s * 0.1, '#0b2239');
    ctx.beginPath(); ctx.ellipse(-o.s * 0.05, o.s * 0.08, o.s * 0.34, o.s * 0.18, 0.6, 0, Math.PI * 2);
    ctx.fillStyle = shade2(o.c, -26); ctx.fill();
    if (o.detail) { rr(ctx, o.s * 0.08, -o.s * 0.48, o.s * 0.2, o.s * 0.96, o.s * 0.1, '#ffffff'); }
  },
  coral(ctx, o) {
    ctx.strokeStyle = o.c; ctx.lineCap = 'round';
    for (const [dx, h, w] of [[0, 1.15, 0.2], [-0.45, 0.8, 0.15], [0.45, 0.92, 0.16], [-0.75, 0.5, 0.11], [0.78, 0.58, 0.11]]) {
      ctx.lineWidth = o.s * w;
      ctx.beginPath(); ctx.moveTo(dx * o.s * 0.5, o.s * 0.95);
      ctx.quadraticCurveTo(dx * o.s, o.s * 0.3, dx * o.s, o.s * (0.95 - h));
      ctx.stroke();
      circle(ctx, dx * o.s, o.s * (0.95 - h), o.s * w * 0.75, shade2(o.c, 26));
    }
    if (o.detail) circle(ctx, 0, o.s * 0.35, o.s * 0.14, o.c2);
  },
  shell(ctx, o) {
    ctx.beginPath(); ctx.arc(0, o.s * 0.55, o.s * 0.9, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = shade2(o.c, -34); ctx.lineWidth = 2;
    for (let i = -3; i <= 3; i++) line(ctx, 0, o.s * 0.55, i * o.s * 0.27, o.s * 0.55 - Math.sqrt(Math.max(0, 0.81 - (i * 0.27) ** 2)) * o.s, shade2(o.c, -34), 2);
    rr(ctx, -o.s * 0.5, o.s * 0.5, o.s, o.s * 0.2, o.s * 0.1, o.c2);
    if (o.detail) circle(ctx, 0, -o.s * 0.1, o.s * 0.15, '#ffffff');
  },
  book(ctx, o) {
    rr(ctx, -o.s * 0.62, -o.s * 0.88, o.s * 1.24, o.s * 1.76, o.s * 0.1, o.c);
    rr(ctx, -o.s * 0.62, -o.s * 0.88, o.s * 0.24, o.s * 1.76, o.s * 0.08, shade2(o.c, -34));
    rr(ctx, -o.s * 0.2, -o.s * 0.58, o.s * 0.62, o.s * 0.5, 3, '#fff8e7');
    if (o.detail) circle(ctx, o.s * 0.11, -o.s * 0.33, o.s * 0.16, o.c2);
    line(ctx, -o.s * 0.18, o.s * 0.28, o.s * 0.42, o.s * 0.28, '#fff8e7', 3);
    line(ctx, -o.s * 0.18, o.s * 0.52, o.s * 0.42, o.s * 0.52, '#fff8e7', 3);
  },
  bottle(ctx, o) {
    rr(ctx, -o.s * 0.42, -o.s * 0.25, o.s * 0.84, o.s * 1.25, o.s * 0.18, o.c);
    rr(ctx, -o.s * 0.17, -o.s * 0.92, o.s * 0.34, o.s * 0.72, o.s * 0.1, o.c);
    rr(ctx, -o.s * 0.22, -o.s * 1.05, o.s * 0.44, o.s * 0.2, 3, o.c2);
    rr(ctx, -o.s * 0.3, o.s * 0.12, o.s * 0.6, o.s * 0.52, 3, '#fff8e7');
    if (o.detail) circle(ctx, 0, o.s * 0.38, o.s * 0.15, o.c2);
  },
  tent(ctx, o) {
    poly(ctx, [[-o.s * 1.1, o.s * 0.9], [o.s * 1.1, o.s * 0.9], [0, -o.s * 0.95]], o.c);
    poly(ctx, [[-o.s * 0.42, o.s * 0.9], [o.s * 0.42, o.s * 0.9], [0, -o.s * 0.18]], '#263238');
    line(ctx, 0, -o.s * 0.95, 0, -o.s * 1.3, '#5b3a29', 3);
    if (o.detail) poly(ctx, [[0, -o.s * 1.3], [o.s * 0.55, -o.s * 1.16], [0, -o.s * 1.02]], o.c2);
  },
  snowman(ctx, o) {
    circle(ctx, 0, o.s * 0.55, o.s * 0.62, '#ffffff');
    circle(ctx, 0, -o.s * 0.42, o.s * 0.44, '#ffffff');
    circle(ctx, -o.s * 0.15, -o.s * 0.52, o.s * 0.06, '#14213d');
    circle(ctx, o.s * 0.15, -o.s * 0.52, o.s * 0.06, '#14213d');
    poly(ctx, [[0, -o.s * 0.42], [o.s * 0.5, -o.s * 0.32], [0, -o.s * 0.26]], '#fb8500');
    rr(ctx, -o.s * 0.42, -o.s * 0.06, o.s * 0.84, o.s * 0.2, o.s * 0.1, o.c);
    if (o.detail) { circle(ctx, 0, o.s * 0.4, o.s * 0.08, o.c2); circle(ctx, 0, o.s * 0.68, o.s * 0.08, o.c2); }
    line(ctx, -o.s * 0.5, o.s * 0.35, -o.s * 1.05, o.s * 0.02, '#7a4a21', 3.5);
    line(ctx, o.s * 0.5, o.s * 0.35, o.s * 1.05, o.s * 0.02, '#7a4a21', 3.5);
  },
};

function shade2(hex, amt) {
  if (!hex.startsWith('#')) return hex;
  return shade(hex, amt);
}

export function drawPanel(ctx, level, side, state, t) {
  const { cfg } = level;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 18); ctx.clip();
  backdrop(ctx, cfg);
  const objs = side === 'left' ? level.objects : level.right;
  const sorted = [...objs].sort((a, b) => a.y - b.y);
  for (const o of sorted) {
    if (o.hidden) continue;
    ctx.save();
    ctx.translate(o.x, o.y + Math.sin(t / 900 + o.id * 1.7) * (o.kind === 'boat' || o.kind === 'balloon' || o.kind === 'fish' ? 2.4 : 0));
    ctx.rotate(o.rot || 0);
    ctx.scale(o.flip || 1, 1);
    ctx.shadowColor = 'rgba(10,20,40,0.25)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3;
    (DRAW[o.kind] || DRAW.star)(ctx, o);
    ctx.restore();
  }
  // Found markers on both panels.
  for (const d of level.diffs) {
    if (!state.found.has(d.id)) continue;
    const pulse = 1 + Math.sin(t / 260) * 0.045;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 4.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * pulse + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
    circle(ctx, d.x + d.r * 0.72, d.y - d.r * 0.72, 11, '#06d6a0');
    line(ctx, d.x + d.r * 0.72 - 5, d.y - d.r * 0.72, d.x + d.r * 0.72 - 1.5, d.y - d.r * 0.72 + 4.5, '#ffffff', 3);
    line(ctx, d.x + d.r * 0.72 - 1.5, d.y - d.r * 0.72 + 4.5, d.x + d.r * 0.72 + 5.5, d.y - d.r * 0.72 - 4.5, '#ffffff', 3);
  }
  if (state.hint && performance.now() < state.hint.until) {
    const d = state.hint.diff;
    ctx.setLineDash([8, 7]);
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 12 + Math.sin(t / 140) * 4, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4; ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const w of state.wrong) {
    if (w.side !== side) continue;
    const age = (performance.now() - w.at) / 650;
    if (age > 1) continue;
    ctx.globalAlpha = 1 - age;
    line(ctx, w.x - 13, w.y - 13, w.x + 13, w.y + 13, '#ef476f', 5);
    line(ctx, w.x + 13, w.y - 13, w.x - 13, w.y + 13, '#ef476f', 5);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.beginPath(); ctx.roundRect(1.5, 1.5, PANEL_W - 3, PANEL_H - 3, 18);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.stroke();
}
