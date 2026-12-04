import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

// ── Helpers ──────────────────────────────────────────────────────
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const radial = (inner, outer, size = 128) =>
  canvasTex(size, size, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, inner);
    gr.addColorStop(1, outer);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
  });

function heartGeometry(size, depth) {
  const s = new THREE.Shape();
  s.moveTo(5, 5);
  s.bezierCurveTo(5, 5, 4, 0, 0, 0);
  s.bezierCurveTo(-6, 0, -6, 7, -6, 7);
  s.bezierCurveTo(-6, 11, -3, 15.4, 5, 19);
  s.bezierCurveTo(12, 15.4, 16, 11, 16, 7);
  s.bezierCurveTo(16, 7, 16, 0, 10, 0);
  s.bezierCurveTo(7, 0, 5, 5, 5, 5);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.6, bevelSize: depth * 0.5, bevelSegments: 3, curveSegments: 16 });
  g.center();
  g.rotateZ(Math.PI);
  g.scale(size / 20, size / 20, size / 20);
  return g;
}
const lathe = (fn, steps = 24, seg = 24) => {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [r, y] = fn(t);
    pts.push(new THREE.Vector2(Math.max(r, 0.0001), y));
  }
  return new THREE.LatheGeometry(pts, seg);
};

// ── The cake scene ───────────────────────────────────────────────
export function createCake(canvas, { name, candles: candleCount }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffe6ee, 16, 42);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 150);

  const ambient = new THREE.AmbientLight(0xfff0f4, 0.1);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffc2d4, 0.25);
  const key = new THREE.DirectionalLight(0xfff1e2, 1.4);
  key.position.set(3, 9, 6);
  scene.add(ambient, hemi, key);

  const cake = new THREE.Group();
  scene.add(cake);

  // Materials
  const M = (color, roughness = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, envMapIntensity: 0.55, ...extra });
  const creamMat = M(0xfbe9d7, 0.75);
  const pinkMat = M(0xff8fb1, 0.7);
  const ganachePink = M(0xf0557f, 0.3);
  const whiteDrip = M(0xfffaf5, 0.3);
  const ribbonMat = M(0xe83e72, 0.35, { side: THREE.DoubleSide });
  const goldMat = M(0xd9a94e, 0.3, { metalness: 1, envMapIntensity: 0.9 });

  // Cake board + soft shadow
  const board = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.1, 80), goldMat);
  board.position.y = 0.05;
  cake.add(board);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshBasicMaterial({ map: radial("rgba(184,75,109,0.3)", "rgba(184,75,109,0)"), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.01;
  scene.add(shadow);

  const ring = (r, tube, y, mat) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 16, 120), mat);
    m.rotation.x = Math.PI / 2;
    m.position.y = y;
    cake.add(m);
  };
  const around = (geo, mat, count, r, y, scale = [1, 1, 1]) => {
    const inst = new THREE.InstancedMesh(geo, mat, count);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(...scale), up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      q.setFromAxisAngle(up, a);
      m.compose(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r), q, s);
      inst.setMatrixAt(i, m);
    }
    cake.add(inst);
  };
  const drips = (r, y, count, mat, minL, maxL) => {
    const inst = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.085, 1, 6, 12), mat, count);
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const len = minL + Math.pow(Math.random(), 1.6) * (maxL - minL);
      m.compose(new THREE.Vector3(Math.sin(a) * r, y - len / 2, Math.cos(a) * r), new THREE.Quaternion(), new THREE.Vector3(1, len, 0.8));
      inst.setMatrixAt(i, m);
    }
    cake.add(inst);
  };

  // ── Bottom tier: cream, pink drip, satin ribbon and bow ──
  const B_R = 2.0, B_H = 1.25, B_BASE = 0.1, B_TOP = B_BASE + B_H;
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(B_R, B_R, B_H, 96), creamMat);
  bottom.position.y = B_BASE + B_H / 2;
  cake.add(bottom);
  const shell = new THREE.SphereGeometry(0.12, 16, 12);
  around(shell, whiteDrip, 60, B_R + 0.03, B_BASE + 0.08, [1, 0.75, 1.35]);

  const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(B_R + 0.012, B_R + 0.012, 0.26, 96, 1, true), ribbonMat);
  ribbon.position.y = B_BASE + 0.42;
  cake.add(ribbon);
  const bow = new THREE.Group();
  const loopGeo = new THREE.TorusGeometry(0.2, 0.07, 12, 32);
  for (const side of [-1, 1]) {
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    loop.scale.set(1.1, 0.62, 0.6);
    loop.position.set(side * 0.21, 0.02, 0);
    loop.rotation.z = side * 0.25;
    bow.add(loop);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.025), ribbonMat);
    tail.position.set(side * 0.09, -0.2, 0.01);
    tail.rotation.z = side * 0.35;
    bow.add(tail);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), ribbonMat);
  knot.scale.set(1, 0.9, 0.7);
  bow.add(knot);
  bow.position.set(0, B_BASE + 0.44, B_R + 0.07);
  cake.add(bow);

  const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(B_R + 0.012, B_R + 0.012, 0.06, 96), ganachePink);
  cap1.position.y = B_TOP + 0.01;
  cake.add(cap1);
  ring(B_R, 0.07, B_TOP + 0.02, ganachePink);
  drips(B_R + 0.012, B_TOP, 58, ganachePink, 0.12, 0.48);

  // ── Top tier: pink with white drip ──
  const T_R = 1.35, T_H = 1.05, T_BASE = B_TOP + 0.04, T_TOP = T_BASE + T_H;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(T_R, T_R, T_H, 96), pinkMat);
  top.position.y = T_BASE + T_H / 2;
  cake.add(top);
  around(shell, whiteDrip, 40, T_R + 0.03, T_BASE + 0.07, [0.85, 0.65, 1.15]);
  const cap2 = new THREE.Mesh(new THREE.CylinderGeometry(T_R + 0.012, T_R + 0.012, 0.06, 96), whiteDrip);
  cap2.position.y = T_TOP + 0.01;
  cake.add(cap2);
  ring(T_R, 0.065, T_TOP + 0.02, whiteDrip);
  drips(T_R + 0.012, T_TOP, 40, whiteDrip, 0.1, 0.36);

  // piped rosettes around the top edge
  const rosetteGeo = lathe((t) => [0.15 * Math.pow(1 - t, 0.85) * (1 + 0.16 * Math.sin(t * 22)), t * 0.24], 40, 20);
  around(rosetteGeo, M(0xf26b93, 0.45), 14, T_R - 0.13, T_TOP + 0.04);

  // ── Name written on top in a bold, readable birthday font ──
  const topTex = canvasTex(1024, 1024, (g, w) => {
    g.clearRect(0, 0, w, w);
    const sprinkle = ["#ff6b91", "#ffc75f", "#5fcfb4", "#a48cff", "#5fb2ff"];
    for (let i = 0; i < 80; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 300 + Math.random() * 80;
      const x = w / 2 + Math.cos(a) * r, y = w / 2 + Math.sin(a) * r;
      if (y < w / 2 + 40) continue; // keep the back (candles) and the name clean
      g.save();
      g.translate(x, y);
      g.rotate(Math.random() * Math.PI);
      g.fillStyle = sprinkle[i % sprinkle.length];
      g.beginPath();
      g.roundRect(-14, -5, 28, 10, 5);
      g.fill();
      g.restore();
    }
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.lineJoin = "round";
    g.font = `76px "Pacifico", cursive`;
    g.lineWidth = 12;
    g.strokeStyle = "#ffffff";
    g.strokeText("Happy Birthday", w / 2, 420);
    g.fillStyle = "#f0557f";
    g.fillText("Happy Birthday", w / 2, 420);
    let size = 210;
    g.font = `${size}px "Pacifico", cursive`;
    const tw = g.measureText(name).width;
    if (tw > 720) size = Math.floor((size * 720) / tw);
    g.font = `${size}px "Pacifico", cursive`;
    g.shadowColor = "rgba(180,30,80,0.35)";
    g.shadowBlur = 14;
    g.shadowOffsetY = 6;
    g.lineWidth = 18;
    g.strokeStyle = "#ffffff";
    g.strokeText(name, w / 2, 590);
    g.shadowColor = "transparent";
    g.fillStyle = "#c2185b";
    g.fillText(name, w / 2, 590);
  });
  const topDisc = new THREE.Mesh(
    new THREE.CircleGeometry(T_R - 0.02, 96),
    new THREE.MeshBasicMaterial({ map: topTex, transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  topDisc.rotation.x = -Math.PI / 2; // canvas top → back of the cake, so the name reads from the front
  topDisc.position.y = T_TOP + 0.042;
  cake.add(topDisc);

  // ── Strawberries and macarons on the ledge ──
  const berryGeo = lathe((t) => [0.17 * Math.pow(t, 0.55) * (1 - Math.pow(t, 7)), t * 0.34], 24, 20);
  const berryMat = M(0xd91e3a, 0.28);
  const leafGeo = new THREE.ConeGeometry(0.11, 0.05, 7);
  const leafMat = M(0x2f8f3e, 0.6);
  const shellGeo = new THREE.SphereGeometry(0.15, 24, 12);
  const fillGeo = new THREE.CylinderGeometry(0.135, 0.135, 0.05, 24);
  const fillMat = M(0xfff6ec, 0.6);
  const macColors = [0x6fd3b8, 0xab8fff, 0xffa978, 0xffcf4d, 0x7cbcff, 0xff7fa6];
  const ledgeR = (B_R + T_R) / 2 + 0.05;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12;
    const g = new THREE.Group();
    g.position.set(Math.sin(a) * ledgeR, B_TOP + 0.04, Math.cos(a) * ledgeR);
    if (i % 2 === 0) {
      const berry = new THREE.Mesh(berryGeo, berryMat);
      berry.rotation.x = Math.PI; // tip up
      berry.position.y = 0.36;
      const leaves = new THREE.Mesh(leafGeo, leafMat);
      leaves.position.y = 0.03;
      g.add(berry, leaves);
      g.rotation.set(0.15, a, 0.1);
    } else {
      const mat = M(macColors[(i >> 1) % macColors.length], 0.45);
      const s1 = new THREE.Mesh(shellGeo, mat); s1.scale.set(1, 0.42, 1); s1.position.y = 0.06;
      const s2 = new THREE.Mesh(shellGeo, mat); s2.scale.set(1, 0.42, 1); s2.position.y = 0.17;
      const fill = new THREE.Mesh(fillGeo, fillMat); fill.position.y = 0.115;
      g.add(s1, s2, fill);
      g.rotation.set(0, a, -0.3);
    }
    cake.add(g);
  }

  // ── Candles, standing behind the name ──
  const stripes = canvasTex(128, 512, (g, w, h) => {
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, w, h);
    const cols = ["#ff7fa6", "#7cc4ff", "#ffc75f"];
    g.lineWidth = 22;
    for (let y = -h, k = 0; y < h * 2; y += 70, k++) {
      g.strokeStyle = cols[k % cols.length];
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 70); g.stroke();
    }
  });
  const CANDLE_H = 0.62;
  const candleGeo = new THREE.CylinderGeometry(0.05, 0.05, CANDLE_H, 20);
  const candleMat = new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.35 });
  const wickGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.08, 6);
  const wickMat = new THREE.MeshBasicMaterial({ color: 0x2a2a2a });
  const flameGeo = lathe((t) => [Math.sin(Math.PI * t) * Math.pow(1 - t, 0.55) * 0.6, t], 20, 24);
  const flameMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const glowTex = radial("rgba(255,170,60,0.55)", "rgba(255,140,40,0)");
  const smokeTex = radial("rgba(165,150,165,0.6)", "rgba(180,170,180,0)");

  const candles = [];
  const arc = Math.min(2.6, 0.55 * (candleCount - 1));
  for (let i = 0; i < candleCount; i++) {
    const a = Math.PI + (candleCount > 1 ? -arc / 2 + (arc * i) / (candleCount - 1) : 0);
    const r = 0.95 - (i % 2) * 0.14;
    const g = new THREE.Group();
    g.position.set(Math.sin(a) * r, T_TOP + 0.04, Math.cos(a) * r);
    const body = new THREE.Mesh(candleGeo, candleMat);
    body.position.y = CANDLE_H / 2;
    const wick = new THREE.Mesh(wickGeo, wickMat);
    wick.position.y = CANDLE_H + 0.035;
    g.add(body, wick);

    // warm, solid flame (normal blending so it reads on a light background)
    const flame = new THREE.Group();
    flame.position.y = CANDLE_H + 0.045;
    const part = (color, opacity, sx, sy, y, order) => {
      const m = new THREE.Mesh(flameGeo, flameMat(color, opacity));
      m.scale.set(sx, sy, sx);
      m.position.y = y;
      m.renderOrder = order;
      flame.add(m);
    };
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false }));
    glow.scale.set(0.6, 0.6, 1);
    glow.position.y = 0.13;
    flame.add(glow);
    part(0x4f73ff, 0.5, 0.08, 0.06, 0, 1);
    part(0xff8a1c, 0.92, 0.15, 0.34, 0, 2);
    part(0xffcc33, 0.95, 0.1, 0.25, 0.012, 3);
    part(0xfff6d8, 1, 0.05, 0.13, 0.02, 4);
    g.add(flame);

    const light = new THREE.PointLight(0xffa04a, 1.2, 4, 1.8);
    light.position.y = CANDLE_H + 0.25;
    g.add(light);
    cake.add(g);
    candles.push({ group: g, flame, glow, light, phase: Math.random() * 100, health: 1, lit: true, resist: 0.65 + Math.random() * 0.8, fade: 1 });
  }

  const smoke = [];
  function puff(c) {
    for (let k = 0; k < 20; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 }));
      s.position.copy(c.group.position).add(new THREE.Vector3(0, CANDLE_H + 0.1, 0));
      s.scale.setScalar(0.08);
      cake.add(s);
      smoke.push({ s, age: -k * 0.06, life: 2.2 + Math.random(), vx: (Math.random() - 0.5) * 0.12, vz: (Math.random() - 0.5) * 0.12, seed: Math.random() * 10 });
    }
  }

  // ── Background: pastel confetti, balloons, hearts ──
  const disc = canvasTex(64, 64, (g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 2, 0, 7); g.fill(); });
  const confGeo = new THREE.BufferGeometry();
  const N = 420;
  const cp = new Float32Array(N * 3), cc = new Float32Array(N * 3);
  const pastel = [0xff8fab, 0xffc75f, 0xb9a7ff, 0x8fdcc8, 0xff9db5, 0x9ad0ff].map((h) => new THREE.Color(h));
  for (let i = 0; i < N; i++) {
    cp.set([(Math.random() - 0.5) * 40, -2 + Math.random() * 18, -6 - Math.random() * 22], i * 3);
    const col = pastel[i % pastel.length];
    cc.set([col.r, col.g, col.b], i * 3);
  }
  confGeo.setAttribute("position", new THREE.BufferAttribute(cp, 3));
  confGeo.setAttribute("color", new THREE.BufferAttribute(cc, 3));
  const conf = new THREE.Points(confGeo, new THREE.PointsMaterial({ size: 0.28, map: disc, vertexColors: true, transparent: true, alphaTest: 0.4, depthWrite: false, fog: false }));
  scene.add(conf);

  const dot = radial("rgba(255,255,255,1)", "rgba(255,255,255,0)", 64);
  const sparkGeo = new THREE.BufferGeometry();
  const SN = 120;
  const spk = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) {
    const r = 2.8 + Math.random() * 2.2, a = Math.random() * Math.PI * 2;
    spk.set([Math.sin(a) * r, Math.random() * 5, Math.cos(a) * r], i * 3);
  }
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(spk, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ size: 0.11, map: dot, color: 0xffb020, transparent: true, depthWrite: false }));
  scene.add(sparks);

  const balloonGeo = new THREE.SphereGeometry(0.62, 32, 24);
  balloonGeo.scale(1, 1.2, 1);
  const bKnot = new THREE.ConeGeometry(0.1, 0.16, 12);
  const balloonColors = [0xff6b91, 0xffc75f, 0xb9a7ff, 0x7fd8c3, 0xff9db5, 0x8cc8ff, 0xff8f6b];
  const balloons = [];
  const spots = [[-5.4, 4.2, -2.5], [5.6, 3.6, -3], [-7.5, 6.5, -7], [7.8, 6.8, -6.5], [-3.6, 7.6, -8], [3.4, 8.2, -9], [-10, 3, -11], [10.5, 3.5, -10], [0.5, 9.5, -14], [-1.8, 2.5, -16]];
  spots.forEach(([x, y, z], i) => {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: balloonColors[i % balloonColors.length], roughness: 0.2, metalness: 0.05 });
    const b = new THREE.Mesh(balloonGeo, mat);
    const k = new THREE.Mesh(bKnot, mat);
    k.position.y = -0.78;
    const pts = [];
    for (let j = 0; j <= 12; j++) pts.push(new THREE.Vector3(Math.sin(j * 0.9) * 0.06, -0.85 - j * 0.2, 0));
    g.add(b, k, new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xc58aa0 })));
    g.position.set(x, y, z);
    scene.add(g);
    balloons.push({ g, base: y, phase: Math.random() * 10, speed: 0.4 + Math.random() * 0.4 });
  });

  const bigHeart = heartGeometry(1, 0.25);
  const floaters = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(bigHeart, new THREE.MeshStandardMaterial({ color: [0xff6fa5, 0xff3d7f, 0xffb3d1][i % 3], roughness: 0.3 }));
    const side = i % 2 ? 1 : -1;
    m.position.set(side * (5 + Math.random() * 6), -1 + Math.random() * 8, -7 - Math.random() * 10);
    m.scale.setScalar(0.4 + Math.random() * 0.6);
    scene.add(m);
    floaters.push({ m, base: m.position.y, speed: 0.3 + Math.random() * 0.5, phase: Math.random() * 10 });
  }

  // ── Cake cutting: a knife makes two cuts on the right, then a slice slides onto a plate ──
  const SL_MID = Math.PI / 2, SL_W = 0.62, A1 = SL_MID - SL_W / 2, A2 = SL_MID + SL_W / 2;
  // inside of the cake: sponge + cream layers, frosting coat on the outer edge
  const layersTex = (layers, coat) => canvasTex(256, 256, (g, w, h) => {
    let y = 0;
    for (const [col, frac] of layers) { g.fillStyle = col; g.fillRect(0, y, w, h * frac + 1); y += h * frac; }
    for (let i = 0; i < 700; i++) { // crumb texture
      g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,0.18)" : "rgba(150,90,40,0.10)";
      g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 0.6 + Math.random() * 1.6, 0, 7); g.fill();
    }
    g.fillStyle = coat; g.fillRect(w * 0.93, 0, w * 0.07, h); // outer frosting
  });
  const sponge = "#f6d39c", jam = "#ff8fb1", cream = "#fff4e8";
  const bottomFace = layersTex([[cream, 0.06], [sponge, 0.25], [jam, 0.07], [sponge, 0.25], [cream, 0.07], [sponge, 0.24], [cream, 0.06]], "#fbe9d7");
  const topFace = layersTex([["#fffaf5", 0.07], ["#f9b8c8", 0.27], [cream, 0.08], ["#f9b8c8", 0.27], [jam, 0.07], ["#f9b8c8", 0.24]], "#ff8fb1");
  const slice = new THREE.Group();
  const wedge = (r, h, y0, side, capTop) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14, 1, false, A1, SL_W), [side, capTop, side]);
    m.position.y = y0 + h / 2;
    slice.add(m);
  };
  wedge(B_R, B_H, B_BASE, creamMat, creamMat);
  wedge(T_R, T_H, T_BASE, pinkMat, whiteDrip);
  const faceMat = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  const bMat = faceMat(bottomFace), tMat = faceMat(topFace);
  for (const a of [A1, A2]) for (const [r, h, y0, mat] of [[B_R, B_H, B_BASE, bMat], [T_R, T_H, T_BASE, tMat]]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(r, h), mat);
    f.position.set(Math.sin(a) * r / 2, y0 + h / 2, Math.cos(a) * r / 2);
    f.rotation.y = a - Math.PI / 2;
    slice.add(f);
  }
  const berry = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), M(0xe8264f, 0.35));
  berry.scale.set(1, 1.25, 1);
  berry.position.set(Math.sin(SL_MID) * (T_R - 0.32), T_TOP + 0.15, Math.cos(SL_MID) * (T_R - 0.32));
  slice.add(berry);
  slice.visible = false;
  cake.add(slice);

  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.1, 0.08, 64), M(0xffffff, 0.25, { envMapIntensity: 0.9 }));
  const plateRim = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.035, 10, 80), M(0xff8fb1, 0.4));
  plateRim.rotation.x = Math.PI / 2;
  plateRim.position.y = 0.04;
  plate.add(plateRim);
  plate.visible = false;
  cake.add(plate);

  const knife = new THREE.Group();
  const steel = M(0xeef1f5, 0.16, { metalness: 1, envMapIntensity: 1.3 });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.5, 2.5), steel);
  blade.position.set(0, 0.25, 1.15); // local z = out from the centre, y = 0 is the cutting edge
  const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.1), goldMat);
  bolster.position.set(0, 0.3, 2.45);
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.8, 6, 16), M(0xe83e72, 0.35));
  handle.rotation.x = Math.PI / 2;
  handle.position.set(0, 0.32, 2.98);
  knife.add(blade, bolster, handle);
  knife.visible = false;
  cake.add(knife);

  const SLICE_ROT = 0.31; // turns the layered cut face toward her
  const SLICE_END = new THREE.Vector3(-1.1, 0.1, B_R + 1.95);
  const PLATE_POS = new THREE.Vector3(-1.1 + Math.cos(SLICE_ROT) * 1.05, 0.16, B_R + 1.95 - Math.sin(SLICE_ROT) * 1.05);
  plate.position.copy(PLATE_POS);
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  let cutT = -1, giveT = -1, cutDone = null, giveDone = null, chopCb = null, chops = 0, shake = 0;
  function updateCut(dt) {
    if (cutT < 0) return;
    cutT += dt;
    const t = cutT, yUp = T_TOP + 0.55, yDown = 0.13, yAway = T_TOP + 4;
    let a = A1, y = yUp, off = 0;
    if (t < 0.9) { const k = ease(t / 0.9); y = yAway + (yUp - yAway) * k; off = 1.6 * (1 - k); }
    else if (t < 1.5) y = yUp + (yDown - yUp) * ease((t - 0.9) / 0.6);
    else if (t < 2.0) y = yDown + (yUp - yDown) * ease((t - 1.5) / 0.5);
    else if (t < 2.4) a = A1 + (A2 - A1) * ease((t - 2.0) / 0.4);
    else if (t < 3.0) { a = A2; y = yUp + (yDown - yUp) * ease((t - 2.4) / 0.6); }
    else if (t < 3.5) { a = A2; y = yDown + (yUp - yDown) * ease((t - 3.0) / 0.5); }
    else { a = A2; const k = ease((t - 3.5) / 0.8); y = yUp + (yAway - yUp) * k; off = 1.6 * k; }
    knife.visible = t < 4.3;
    knife.rotation.y = a;
    knife.position.set(Math.sin(a) * off, y, Math.cos(a) * off);
    if ((chops === 0 && t > 1.2) || (chops === 1 && t > 2.7)) { chops++; shake = 0.25; chopCb && chopCb(chops); }

    if (t >= 3.6 && giveT < 0) {
      slice.visible = true;
      const k1 = ease((t - 3.6) / 0.9), k2 = ease((t - 4.6) / 1.3);
      const outR = 0.03 + 0.9 * k1;
      slice.position.set(Math.sin(SL_MID) * outR, 0.6 * k1, Math.cos(SL_MID) * outR).lerp(SLICE_END, k2);
      slice.rotation.y = SLICE_ROT * k2;
      if (t >= 4.4) { plate.visible = true; plate.scale.setScalar(Math.max(0.001, ease((t - 4.4) / 0.6))); }
    }
    if (t >= 6.1 && cutDone) { const cb = cutDone; cutDone = null; cb(); }

    if (giveT >= 0) {
      giveT += dt;
      const k = ease(giveT / 1.3);
      const toCam = cake.worldToLocal(camera.position.clone()).multiplyScalar(0.75);
      slice.position.copy(SLICE_END).lerp(toCam, k);
      slice.scale.setScalar(1 + k * 0.5);
      slice.visible = k < 1;
      if (k >= 1 && giveDone) { const cb = giveDone; giveDone = null; cb(); }
    }
    if (shake > 0) { shake = Math.max(0, shake - dt); cake.position.x = Math.sin(shake * 90) * shake * 0.12; }
  }

  // ── Camera: a high view looking down at the top of the cake ──
  const look = new THREE.Vector3(0, 1.2, 0);
  const lookTarget = look.clone();
  const camTarget = new THREE.Vector3();
  let mode = "intro";
  function frame() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    const aspect = w / h;
    camera.aspect = aspect;
    camera.fov = aspect < 1 ? 50 : 38;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const blowing = mode === "blow";
    if (mode === "cut") {
      const portrait = aspect < 1;
      const d = Math.max((portrait ? 3.0 : 3.3) / (tanH * aspect), 4.3 / tanH);
      lookTarget.set(0, 1.1, 1.5);
      camTarget.set(0, lookTarget.y + d * Math.sin(0.9), lookTarget.z + d * Math.cos(0.9));
      return;
    }
    const portrait = aspect < 1;
    const needW = blowing ? (portrait ? 2.3 : 2.45) : (portrait ? 2.65 : 2.85);
    const needH = blowing ? 3.1 : 3.9;
    const d = Math.max(needW / (tanH * aspect), needH / tanH);
    const elev = blowing ? 0.98 : 0.82; // ~56° / ~47° above the horizon
    lookTarget.set(0, portrait ? (blowing ? 1.75 : 1.65) : blowing ? 2.5 : 2.3, 0);
    camTarget.set(0, lookTarget.y + d * Math.sin(elev), d * Math.cos(elev));
  }
  addEventListener("resize", frame);
  frame();
  camera.position.copy(camTarget).multiplyScalar(1.5);

  // ── Drag to spin ──
  let dragging = false, lastX = 0, vel = 0, idle = 0;
  canvas.addEventListener("pointerdown", (e) => {
    if (cutT >= 0) return;
    dragging = true; lastX = e.clientX; vel = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    const k = 6.5 / Math.max(canvas.clientWidth, 320);
    cake.rotation.y += dx * k;
    vel = dx * k * 60;
    idle = 0;
  });
  const end = () => { dragging = false; };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  // ── Blow logic ──
  let blow = 0, allOutCb = null, firedAllOut = false, celebrateT = -1;
  const tmpQ = new THREE.Quaternion(), swayQ = new THREE.Quaternion(), axis = new THREE.Vector3(), zAxis = new THREE.Vector3(0, 0, 1);

  function update(dt, t) {
    if (cutT >= 0) {
      const home = Math.round(cake.rotation.y / (Math.PI * 2)) * Math.PI * 2;
      cake.rotation.y += (home - cake.rotation.y) * Math.min(1, dt * 4);
      vel = 0;
    } else if (!dragging) {
      cake.rotation.y += vel * dt;
      vel *= Math.pow(0.03, dt);
      idle += dt;
      // after a spin, glide back so the name faces her, with a gentle sway
      if (idle > 1.6 && Math.abs(vel) < 0.2) {
        const home = Math.round(cake.rotation.y / (Math.PI * 2)) * Math.PI * 2;
        const target = home + Math.sin(t * 0.5) * 0.28;
        cake.rotation.y += (target - cake.rotation.y) * Math.min(1, dt * 1.2);
      }
    }

    camera.position.lerp(camTarget, 1 - Math.pow(0.06, dt));
    look.lerp(lookTarget, 1 - Math.pow(0.06, dt));
    camera.lookAt(look);

    const ry = cake.rotation.y;
    axis.set(-Math.cos(ry), 0, -Math.sin(ry)); // flames lean away from her

    let litCount = 0;
    for (const c of candles) {
      if (c.lit) {
        if (blow > 0.22) c.health -= dt * blow * 1.25 * c.resist;
        else c.health = Math.min(1, c.health + dt * 0.25);
        if (c.health <= 0) { c.lit = false; puff(c); }
      }
      c.fade += ((c.lit ? 1 : 0) - c.fade) * Math.min(1, dt * (c.lit ? 4 : 14));
      if (c.lit) litCount++;
      const fl = 0.08 * Math.sin(t * 13 + c.phase) + 0.05 * Math.sin(t * 29 + c.phase * 2) + 0.03 * Math.sin(t * 47 + c.phase);
      const life = 0.45 + 0.55 * Math.max(0, c.health);
      const size = c.fade * life;
      c.flame.scale.set(size * (1 - fl * 0.5), size * (1 + fl + blow * 0.15), size * (1 - fl * 0.5));
      const leanAmt = c.lit ? Math.min(1.1, blow * 1.3) * (0.85 + 0.3 * Math.sin(t * 23 + c.phase)) : 0;
      tmpQ.setFromAxisAngle(axis, leanAmt);
      swayQ.setFromAxisAngle(zAxis, 0.06 * Math.sin(t * 7 + c.phase));
      c.flame.quaternion.copy(tmpQ).multiply(swayQ);
      c.flame.visible = c.fade > 0.02;
      c.glow.material.opacity = 0.8 + fl;
      c.light.intensity = 1.2 * c.fade * life * (1 + fl * 1.5);
    }

    for (let i = smoke.length - 1; i >= 0; i--) {
      const p = smoke[i];
      p.age += dt;
      if (p.age < 0) continue;
      const k = p.age / p.life;
      if (k >= 1) { cake.remove(p.s); p.s.material.dispose(); smoke.splice(i, 1); continue; }
      p.s.position.x += (p.vx + Math.sin(t * 2 + p.seed) * 0.08) * dt;
      p.s.position.z += (p.vz + Math.cos(t * 2 + p.seed) * 0.08) * dt;
      p.s.position.y += (0.55 - k * 0.2) * dt;
      p.s.scale.setScalar(0.08 + k * 0.6);
      p.s.material.opacity = Math.sin(Math.PI * Math.min(1, k * 1.3)) * 0.32;
    }

    let glow = 0;
    if (celebrateT >= 0) { celebrateT += dt; glow = Math.min(1, celebrateT / 1.5); }

    if (litCount === 0 && !firedAllOut && candles.length) {
      firedAllOut = true;
      setTimeout(() => allOutCb && allOutCb(), 700);
    }

    conf.position.y = Math.sin(t * 0.3) * 0.3;
    const pos = sparkGeo.attributes.position;
    for (let i = 0; i < SN; i++) {
      let y = pos.getY(i) + dt * (0.15 + (i % 5) * 0.04 + glow * 0.6);
      if (y > 5.5) y = 0;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;
    sparks.rotation.y = t * 0.05;
    for (const b of balloons) {
      b.g.position.y = b.base + Math.sin(t * b.speed + b.phase) * 0.35;
      b.g.rotation.z = Math.sin(t * 0.6 + b.phase) * 0.08;
    }
    updateCut(dt);
    for (const f of floaters) {
      f.m.position.y = f.base + Math.sin(t * f.speed + f.phase) * 0.6;
      f.m.rotation.y = Math.sin(t * 0.5 + f.phase) * 0.6;
    }
  }

  let raf = 0, last = performance.now(), running = false;
  const start = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt, (now - start) / 1000);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }

  return {
    setMode(m) { mode = m; idle = 0; frame(); if (m === "blow") vel = 0; },
    setBlow(s) { blow = s; },
    onAllOut(cb) { allOutCb = cb; },
    celebrate() { celebrateT = 0; },
    // knife cuts a slice; onChop(n) on each cut, onDone when the slice is on the plate
    cut(onDone, onChop) { mode = "cut"; frame(); cutT = 0; chops = 0; cutDone = onDone; chopCb = onChop; },
    // the slice flies toward the camera ("for you")
    giveSlice(onDone) { giveT = 0; giveDone = onDone; },
    litCount: () => candles.filter((c) => c.lit).length,
    reset() {
      for (const c of candles) { c.lit = true; c.health = 1; c.fade = 0; c.resist = 0.65 + Math.random() * 0.8; }
      firedAllOut = false; celebrateT = -1; blow = 0;
      cutT = giveT = -1; cutDone = giveDone = null; shake = 0; cake.position.x = 0;
      knife.visible = slice.visible = plate.visible = false;
      slice.position.set(0, 0, 0); slice.rotation.y = 0; slice.scale.setScalar(1);
      mode = "intro"; frame();
    },
    resume() { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); } },
    pause() { running = false; cancelAnimationFrame(raf); },
  };
}
