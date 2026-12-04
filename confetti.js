// Lightweight 2D confetti + heart bursts on a full-screen canvas.
const COLORS = ["#ff5d9e", "#ffb3d1", "#ffd38a", "#c03bd6", "#7fd8c3", "#ff3d7f", "#8fd3ff"];

export function createConfetti(canvas) {
  const g = canvas.getContext("2d");
  let parts = [], raf = 0, last = 0, dpr = 1;

  function size() {
    dpr = Math.min(devicePixelRatio, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
  }
  addEventListener("resize", size);
  size();

  function heart(x, y, s) {
    g.beginPath();
    g.moveTo(x, y + s * 0.3);
    g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
    g.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
    g.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
    g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
    g.fill();
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      p.vy += p.grav * dt;
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.x += (p.vx + Math.sin(p.age * p.wob) * p.sway) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const fade = Math.min(1, (p.life - p.age) / 0.8);
      if (p.age > p.life || p.y > innerHeight + 40) { parts.splice(i, 1); continue; }
      g.save();
      g.globalAlpha = Math.max(0, fade);
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.color;
      if (p.shape === "heart") heart(0, -p.s / 2, p.s);
      else if (p.shape === "dot") { g.beginPath(); g.arc(0, 0, p.s / 3, 0, 7); g.fill(); }
      else { g.scale(1, Math.cos(p.age * p.flip)); g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      g.restore();
    }
    if (parts.length) raf = requestAnimationFrame(tick);
    else { g.clearRect(0, 0, canvas.width, canvas.height); raf = 0; }
  }

  function add(p) {
    parts.push({
      age: 0, life: 3 + Math.random() * 2.5, grav: 520, drag: 0.985, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10,
      wob: 2 + Math.random() * 4, sway: 20 + Math.random() * 40, flip: 4 + Math.random() * 8, s: 7 + Math.random() * 7,
      color: COLORS[(Math.random() * COLORS.length) | 0], shape: Math.random() < 0.18 ? "heart" : Math.random() < 0.2 ? "dot" : "rect",
      ...p,
    });
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }

  return {
    // Big celebration: centre burst + two side cannons
    burst() {
      const w = innerWidth, h = innerHeight;
      for (let i = 0; i < 160; i++) {
        const a = Math.random() * Math.PI * 2, sp = 250 + Math.random() * 650;
        add({ x: w / 2, y: h * 0.45, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 300 });
      }
      for (const side of [0, 1]) {
        for (let i = 0; i < 90; i++) {
          const a = (side ? -1 : 1) * (0.35 + Math.random() * 0.5), sp = 700 + Math.random() * 700;
          add({ x: side ? w + 10 : -10, y: h * 0.85, vx: Math.sin(a) * sp, vy: -Math.cos(a) * sp });
        }
      }
    },
    // Small pop at a point (quiz answers)
    pop(x, y, n = 26) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = 120 + Math.random() * 320;
        add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 180, life: 1.3 + Math.random(), s: 6 + Math.random() * 5 });
      }
    },
    // Hearts floating up from the bottom
    hearts(n = 40) {
      for (let i = 0; i < n; i++) {
        add({
          shape: "heart", x: Math.random() * innerWidth, y: innerHeight + 20 + Math.random() * 200,
          vx: (Math.random() - 0.5) * 40, vy: -(160 + Math.random() * 260), grav: -10, drag: 0.999,
          s: 14 + Math.random() * 22, vr: (Math.random() - 0.5) * 1.2, rot: (Math.random() - 0.5) * 0.6,
          color: ["#ff5d9e", "#ff3d7f", "#ffb3d1", "#e8185e"][(Math.random() * 4) | 0], life: 5 + Math.random() * 3,
        });
      }
    },
  };
}
