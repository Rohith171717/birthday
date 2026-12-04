// Two hand-drawn 2D scenes: the bow-and-arrow shot at a heart, and the
// growing tree whose canopy fills up with little hearts.

const TAU = Math.PI * 2;

function heartPath(g, x, y, s) {
  // heart centred on (x, y), roughly s wide
  g.beginPath();
  g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x - s * 0.55, y - s * 0.05, x - s * 0.45, y - s * 0.55, x, y - s * 0.25);
  g.bezierCurveTo(x + s * 0.45, y - s * 0.55, x + s * 0.55, y - s * 0.05, x, y + s * 0.35);
  g.closePath();
}

function fitCanvas(canvas) {
  const dpr = Math.min(devicePixelRatio, 2);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const g = canvas.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { g, w, h };
}

// ── Bow and arrow ───────────────────────────────────────────────
export function createArrowScene(canvas, target, { onRelease, onHit, onMiss }) {
  let g, W, H, raf = 0, running = false;
  let C = { x: 0, y: 0 };                // bow grip
  let aim = { x: 0, y: -1 };              // unit vector the arrow points along
  let pull = 0, dragging = false, flying = null, stuck = null, done = false, shown = 0;
  const MAX_PULL = 110;

  const heartCenter = () => {
    const r = target.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    return { x: r.left + r.width / 2 - c.left, y: r.top + r.height / 2 - c.top, r: r.width * 0.42 };
  };
  function layout() {
    ({ g, w: W, h: H } = fitCanvas(canvas));
    C = { x: W / 2, y: H - Math.max(130, H * 0.2) };
    if (!dragging && !flying && !stuck) pointAtHeart();
  }
  function pointAtHeart() {
    const hc = heartCenter();
    const dx = hc.x - C.x, dy = hc.y - C.y, l = Math.hypot(dx, dy) || 1;
    aim = { x: dx / l, y: dy / l };
  }

  const n = () => ({ x: -aim.y, y: aim.x });
  function bowPoints() {
    const p = n(), R = 78;
    const t1 = { x: C.x + p.x * R - aim.x * 26, y: C.y + p.y * R - aim.y * 26 };
    const t2 = { x: C.x - p.x * R - aim.x * 26, y: C.y - p.y * R - aim.y * 26 };
    const mid = { x: (t1.x + t2.x) / 2, y: (t1.y + t2.y) / 2 };
    return { t1, t2, mid };
  }

  function drawArrow(tail, dir, alpha = 1) {
    const L = 140;
    const head = { x: tail.x + dir.x * L, y: tail.y + dir.y * L };
    const p = { x: -dir.y, y: dir.x };
    g.save();
    g.globalAlpha = alpha;
    g.lineCap = "round";
    g.strokeStyle = "#7b4a2e";
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(tail.x, tail.y); g.lineTo(head.x - dir.x * 14, head.y - dir.y * 14); g.stroke();
    // arrowhead
    g.fillStyle = "#e8457a";
    g.beginPath();
    g.moveTo(head.x, head.y);
    g.lineTo(head.x - dir.x * 22 + p.x * 9, head.y - dir.y * 22 + p.y * 9);
    g.lineTo(head.x - dir.x * 22 - p.x * 9, head.y - dir.y * 22 - p.y * 9);
    g.closePath(); g.fill();
    // heart-shaped fletching
    g.fillStyle = "#ff8fb1";
    for (const k of [6, 18]) {
      const fx = tail.x + dir.x * k, fy = tail.y + dir.y * k;
      g.beginPath();
      g.moveTo(fx, fy);
      g.lineTo(fx - dir.x * 12 + p.x * 11, fy - dir.y * 12 + p.y * 11);
      g.lineTo(fx + dir.x * 2, fy + dir.y * 2);
      g.lineTo(fx - dir.x * 12 - p.x * 11, fy - dir.y * 12 - p.y * 11);
      g.closePath(); g.fill();
    }
    g.restore();
    return head;
  }

  function draw(t) {
    g.clearRect(0, 0, W, H);
    const { t1, t2, mid } = bowPoints();
    const nock = { x: mid.x - aim.x * pull, y: mid.y - aim.y * pull };

    // aim guide while pulling
    if (dragging && pull > 20) {
      g.save();
      g.setLineDash([3, 10]);
      g.lineCap = "round";
      g.strokeStyle = "rgba(232,69,122,.45)";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(nock.x + aim.x * 150, nock.y + aim.y * 150);
      g.lineTo(nock.x + aim.x * (150 + pull * 4), nock.y + aim.y * (150 + pull * 4));
      g.stroke();
      g.restore();
    }

    // bow limbs (curved wood)
    g.save();
    g.lineCap = "round";
    const grd = g.createLinearGradient(t1.x, t1.y, t2.x, t2.y);
    grd.addColorStop(0, "#8a5532"); grd.addColorStop(0.5, "#c98a55"); grd.addColorStop(1, "#8a5532");
    g.strokeStyle = grd;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(t1.x, t1.y);
    g.quadraticCurveTo(C.x + aim.x * 40, C.y + aim.y * 40, t2.x, t2.y);
    g.stroke();
    // grip
    g.strokeStyle = "#e8457a";
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(C.x + aim.x * 14 + n().x * 12, C.y + aim.y * 14 + n().y * 12);
    g.lineTo(C.x + aim.x * 14 - n().x * 12, C.y + aim.y * 14 - n().y * 12);
    g.stroke();
    // string
    g.strokeStyle = "#5b3a4a";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(t1.x, t1.y);
    g.lineTo(flying || stuck ? mid.x : nock.x, flying || stuck ? mid.y : nock.y);
    g.lineTo(t2.x, t2.y);
    g.stroke();
    g.restore();

    if (!flying && !stuck) drawArrow(nock, aim);
    if (flying) drawArrow(flying.tail, flying.dir);
    if (stuck) drawArrow(stuck.tail, stuck.dir);

    // "pull back" hint hand before the first try
    if (!dragging && !flying && !stuck && shown < 1) {
      const k = (Math.sin(t * 2.4) + 1) / 2;
      g.save();
      g.font = "34px serif";
      g.textAlign = "center";
      g.globalAlpha = 0.85;
      g.fillText("👆", mid.x - aim.x * (10 + k * 60), mid.y - aim.y * (10 + k * 60) + 30);
      g.restore();
    }
  }

  function step(dt) {
    if (!flying) return;
    const f = flying;
    f.tail.x += f.dir.x * f.speed * dt;
    f.tail.y += f.dir.y * f.speed * dt;
    const head = { x: f.tail.x + f.dir.x * 140, y: f.tail.y + f.dir.y * 140 };
    const hc = heartCenter();
    if (Math.hypot(head.x - hc.x, head.y - hc.y) < hc.r) {
      // stick the arrow a little way into the heart
      stuck = { tail: { x: f.tail.x + f.dir.x * 12, y: f.tail.y + f.dir.y * 12 }, dir: f.dir };
      flying = null;
      done = true;
      onHit && onHit(hc);
      return;
    }
    if (head.x < -200 || head.x > W + 200 || head.y < -200 || head.y > H + 200) {
      flying = null;
      onMiss && onMiss();
    }
  }

  let last = 0, t0 = performance.now();
  function loop(now) {
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    step(dt);
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(loop);
  }

  // input
  const local = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  canvas.addEventListener("pointerdown", (e) => {
    if (flying || done) return;
    const p = local(e);
    const { mid } = bowPoints();
    if (Math.hypot(p.x - mid.x, p.y - mid.y) > 170) return;
    dragging = true;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const p = local(e);
    let vx = p.x - C.x, vy = p.y - C.y;
    // you can only pull backwards (downwards-ish); keep the aim in the upper half
    if (vy < 10) vy = 10;
    const l = Math.hypot(vx, vy);
    aim = { x: -vx / l, y: -vy / l };
    pull = Math.min(MAX_PULL, Math.max(0, l - 20));
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    shown++;
    if (pull < 35) { pull = 0; return; }
    // gentle aim assist so a near-miss still finds the heart
    const hc = heartCenter();
    const { mid } = bowPoints();
    const nock = { x: mid.x - aim.x * pull, y: mid.y - aim.y * pull };
    const dx = hc.x - nock.x, dy = hc.y - nock.y, l = Math.hypot(dx, dy);
    const toHeart = { x: dx / l, y: dy / l };
    if (Math.acos(Math.max(-1, Math.min(1, aim.x * toHeart.x + aim.y * toHeart.y))) < 0.42) aim = toHeart;
    flying = { tail: nock, dir: { ...aim }, speed: 700 + pull * 12 };
    pull = 0;
    onRelease && onRelease();
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  addEventListener("resize", () => running && layout());

  return {
    start() {
      if (running) return;
      running = true;
      layout();
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() { running = false; cancelAnimationFrame(raf); },
    reset() { flying = null; stuck = null; done = false; pull = 0; dragging = false; shown = 0; },
    retry() { flying = null; pull = 0; pointAtHeart(); },
  };
}

// ── Tree that blossoms into a heart ────────────────────────────
export function createTree(canvas) {
  let g, W, H, raf = 0, running = false, t0 = 0, last = 0;
  let segs = [], hearts = [], falling = [], spawnT = 0, cx, cy, R, baseY;
  const COLORS = ["#ff4d7d", "#ff7aa2", "#ffb3c8", "#e8185e", "#ffcf5a", "#ff9e6b", "#ff5fa2"];

  function build() {
    ({ g, w: W, h: H } = fitCanvas(canvas));
    const wide = W > H * 0.9;
    if (wide) { cx = W * 0.68; baseY = H * 0.95; cy = H * 0.4; R = Math.min(W * 0.2, H * 0.28); }
    else { cx = W / 2; baseY = H * 0.6; cy = H * 0.3; R = Math.min(W * 0.4, H * 0.17); }

    // branches
    segs = [];
    const trunkTop = { x: cx, y: cy + R * 0.45 };
    segs.push({ x1: cx, y1: baseY, x2: trunkTop.x, y2: trunkTop.y, w: Math.max(6, R * 0.09), start: 0, dur: 0.9 });
    const grow = (x, y, ang, len, w, depth, start) => {
      if (depth > 6) return;
      const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len;
      const dur = 0.22 + 0.04 * (6 - depth);
      segs.push({ x1: x, y1: y, x2, y2, w, start, dur });
      const kids = depth < 2 ? 3 : 2;
      for (let k = 0; k < kids; k++) {
        const spread = kids === 3 ? (k - 1) * 0.55 : (k ? 1 : -1) * (0.32 + Math.random() * 0.3);
        grow(x2, y2, ang + spread + (Math.random() - 0.5) * 0.2, len * (0.68 + Math.random() * 0.1), w * 0.68, depth + 1, start + dur);
      }
    };
    grow(trunkTop.x, trunkTop.y, -0.55, R * 0.42, Math.max(4, R * 0.06), 1, 0.9);
    grow(trunkTop.x, trunkTop.y, 0.55, R * 0.42, Math.max(4, R * 0.06), 1, 0.9);
    grow(trunkTop.x, trunkTop.y, 0, R * 0.48, Math.max(4, R * 0.06), 1, 0.9);

    // hearts filling a heart-shaped canopy
    hearts = [];
    const count = Math.round(Math.min(520, R * R * 0.018 + 160));
    let guard = 0;
    while (hearts.length < count && guard++ < 20000) {
      const x = (Math.random() * 2 - 1) * 1.2, y = Math.random() * 2.4 - 1.1;
      const v = Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y;
      if (v > 0) continue;
      hearts.push({
        x: cx + x * R, y: cy - y * R * 0.95,
        s: (6 + Math.random() * 8) * (R / 140),
        c: COLORS[(Math.random() * COLORS.length) | 0],
        rot: (Math.random() - 0.5) * 0.8,
        at: 2.0 + Math.random() * 2.6,
      });
    }
    falling = [];
  }

  function draw(t) {
    g.clearRect(0, 0, W, H);
    // ground shadow
    g.fillStyle = "rgba(184,75,109,.12)";
    g.beginPath(); g.ellipse(cx, baseY + 4, R * 0.7, 10, 0, 0, TAU); g.fill();
    // branches
    g.lineCap = "round";
    g.strokeStyle = "#5a3428";
    for (const s of segs) {
      const p = Math.max(0, Math.min(1, (t - s.start) / s.dur));
      if (p <= 0) continue;
      g.lineWidth = s.w;
      g.beginPath();
      g.moveTo(s.x1, s.y1);
      g.lineTo(s.x1 + (s.x2 - s.x1) * p, s.y1 + (s.y2 - s.y1) * p);
      g.stroke();
    }
    // canopy hearts pop in
    for (const h of hearts) {
      const p = (t - h.at) / 0.35;
      if (p <= 0) continue;
      const sc = p >= 1 ? 1 : 1 - Math.pow(1 - p, 3) * Math.cos(p * 6);
      g.save();
      g.translate(h.x, h.y);
      g.rotate(h.rot);
      g.fillStyle = h.c;
      heartPath(g, 0, 0, h.s * Math.max(0, sc) * 1.6);
      g.fill();
      g.restore();
    }
    // petals drifting away
    for (const f of falling) {
      const k = f.age / f.life;
      g.save();
      g.globalAlpha = Math.max(0, 1 - k);
      g.translate(f.x, f.y);
      g.rotate(f.rot);
      g.fillStyle = f.c;
      heartPath(g, 0, 0, f.s * 1.6);
      g.fill();
      g.restore();
    }
  }

  function step(dt, t) {
    if (t > 4.8) {
      spawnT -= dt;
      if (spawnT <= 0 && hearts.length) {
        spawnT = 0.12 + Math.random() * 0.15;
        const h = hearts[(Math.random() * hearts.length) | 0];
        falling.push({ x: h.x, y: h.y, s: h.s, c: h.c, rot: h.rot, vx: 25 + Math.random() * 45, vy: 30 + Math.random() * 40, age: 0, life: 4 + Math.random() * 2, ph: Math.random() * 6 });
      }
    }
    for (let i = falling.length - 1; i >= 0; i--) {
      const f = falling[i];
      f.age += dt;
      f.x += (f.vx + Math.sin(f.age * 2 + f.ph) * 30) * dt;
      f.y += f.vy * dt;
      f.rot += dt * 1.5;
      if (f.age > f.life) falling.splice(i, 1);
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = (now - t0) / 1000;
    step(dt, t);
    draw(t);
    raf = requestAnimationFrame(loop);
  }
  addEventListener("resize", () => { if (running) build(); });

  return {
    start() {
      if (running) return;
      running = true;
      build();
      t0 = last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() { running = false; cancelAnimationFrame(raf); },
  };
}
