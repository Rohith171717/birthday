import * as THREE from "three";

// ── Small canvas-texture helpers ─────────────────────────────────
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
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

function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(5, 5);
  s.bezierCurveTo(5, 5, 4, 0, 0, 0);
  s.bezierCurveTo(-6, 0, -6, 7, -6, 7);
  s.bezierCurveTo(-6, 11, -3, 15.4, 5, 19);
  s.bezierCurveTo(12, 15.4, 16, 11, 16, 7);
  s.bezierCurveTo(16, 7, 16, 0, 10, 0);
  s.bezierCurveTo(7, 0, 5, 5, 5, 5);
  return s;
}
function heartGeometry(size, depth) {
  const g = new THREE.ExtrudeGeometry(heartShape(), {
    depth, bevelEnabled: true, bevelThickness: depth * 0.6, bevelSize: depth * 0.5, bevelSegments: 3, curveSegments: 16,
  });
  g.center();
  g.rotateZ(Math.PI); // the path is drawn upside down
  g.scale(size / 20, size / 20, size / 20);
  return g;
}

function flameGeometry(segments = 24) {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const r = Math.sin(Math.PI * t) * Math.pow(1 - t, 0.55) * 0.6;
    pts.push(new THREE.Vector2(Math.max(r, 0.0001), t));
  }
  return new THREE.LatheGeometry(pts, segments);
}

// ── The cake scene ───────────────────────────────────────────────
export function createCake(canvas, { name, nick, candles: candleCount }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffe6ee, 16, 42);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 150);

  // Lights
  const ambient = new THREE.AmbientLight(0xfff0f4, 0.7);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffc2d4, 1.1);
  const key = new THREE.DirectionalLight(0xfff1e2, 2.2);
  key.position.set(4, 8, 6);
  const rim = new THREE.DirectionalLight(0xff9db5, 1.6);
  rim.position.set(-5, 3, -6);
  scene.add(ambient, hemi, key, rim);

  const cake = new THREE.Group();
  scene.add(cake);

  const cream = new THREE.MeshStandardMaterial({ color: 0xfff1e4, roughness: 0.45 });
  const pinkIcing = new THREE.MeshStandardMaterial({ color: 0xff7fb0, roughness: 0.35 });
  const pearl = new THREE.MeshStandardMaterial({ color: 0xfff3f8, roughness: 0.15, metalness: 0.35 });
  const goldPearl = new THREE.MeshStandardMaterial({ color: 0xffd38a, roughness: 0.2, metalness: 0.7 });

  // Plate + soft shadow
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(2.75, 2.55, 0.14, 72),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0 })
  );
  plate.position.y = 0.07;
  cake.add(plate);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshBasicMaterial({ map: radial("rgba(184,75,109,0.35)", "rgba(184,75,109,0)"), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.01;
  scene.add(shadow);

  const BASE = 0.14;
  // Bottom tier
  const t1H = 1.3, t1R = 2.1, t1Top = BASE + t1H;
  const tier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(t1R, t1R, t1H, 80),
    new THREE.MeshStandardMaterial({ color: 0xf9a8c9, roughness: 0.6 })
  );
  tier1.position.y = BASE + t1H / 2;
  cake.add(tier1);

  // "Happy Birthday" written around the bottom tier
  const band = canvasTex(2048, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#ffffff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = "rgba(150,20,80,.55)";
    g.shadowBlur = 6;
    const words = `Happy Birthday ${nick || ""} ♥`.replace("  ", " ");
    let fs = 128;
    g.font = `${fs}px "Great Vibes", cursive`;
    const tw = g.measureText(words).width;
    if (tw > w * 0.46) fs = Math.floor((fs * w * 0.46) / tw);
    g.font = `${fs}px "Great Vibes", cursive`;
    for (const cx of [w * 0.25, w * 0.75]) g.fillText(words, cx, h * 0.55);
  });
  band.wrapS = THREE.RepeatWrapping;
  band.offset.x = 0.25; // centre the first copy on the front of the cake
  const bandMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(t1R + 0.006, t1R + 0.006, 0.55, 80, 1, true),
    new THREE.MeshStandardMaterial({ map: band, transparent: true, roughness: 0.5, depthWrite: false })
  );
  bandMesh.position.y = BASE + 0.6;
  cake.add(bandMesh);

  const ring = (r, tube, y, mat) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 14, 96), mat);
    m.rotation.x = Math.PI / 2;
    m.position.y = y;
    cake.add(m);
  };
  const pearls = (r, y, count, size, mat) => {
    const g = new THREE.SphereGeometry(size, 14, 10);
    const inst = new THREE.InstancedMesh(g, mat, count);
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      m.makeTranslation(Math.sin(a) * r, y, Math.cos(a) * r);
      inst.setMatrixAt(i, m);
    }
    cake.add(inst);
  };
  const drips = (r, y, count, mat, maxLen) => {
    const m = new THREE.Matrix4();
    const geo = new THREE.CapsuleGeometry(0.075, 1, 4, 10);
    const inst = new THREE.InstancedMesh(geo, mat, count);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.05;
      const len = 0.08 + Math.random() * maxLen;
      m.compose(
        new THREE.Vector3(Math.sin(a) * r, y - len / 2, Math.cos(a) * r),
        new THREE.Quaternion(),
        new THREE.Vector3(1, len, 1)
      );
      inst.setMatrixAt(i, m);
    }
    cake.add(inst);
  };

  ring(t1R, 0.13, t1Top, cream);
  drips(t1R + 0.01, t1Top, 46, cream, 0.22);
  pearls(t1R + 0.05, BASE + 0.08, 52, 0.09, pearl);

  // Top tier
  const t2H = 1.0, t2R = 1.45, t2Top = t1Top + t2H;
  const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(t2R, t2R, t2H, 80), cream);
  tier2.position.y = t1Top + t2H / 2;
  cake.add(tier2);
  ring(t2R, 0.1, t2Top, pinkIcing);
  drips(t2R + 0.01, t2Top, 34, pinkIcing, 0.3);
  pearls(t2R + 0.04, t1Top + 0.07, 38, 0.07, goldPearl);

  // Decorations on the bottom tier's ledge: little hearts and rosettes
  const smallHeart = heartGeometry(0.34, 0.08);
  const heartMat = new THREE.MeshStandardMaterial({ color: 0xe8185e, roughness: 0.3, emissive: 0x400010 });
  const rosette = new THREE.SphereGeometry(0.13, 16, 12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = (t1R + t2R) / 2 + 0.03;
    if (i % 2 === 0) {
      const h = new THREE.Mesh(smallHeart, heartMat);
      h.position.set(Math.sin(a) * r, t1Top + 0.2, Math.cos(a) * r);
      h.rotation.y = a;
      cake.add(h);
    } else {
      const ro = new THREE.Mesh(rosette, cream);
      ro.position.set(Math.sin(a) * r, t1Top + 0.08, Math.cos(a) * r);
      ro.scale.set(1, 0.75, 1);
      cake.add(ro);
    }
  }

  // Name plaque on top
  const plaqueTex = canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = "#fff7ee";
    g.fillRect(0, 0, w, w);
    g.strokeStyle = "#e0a84b";
    g.lineWidth = 26;
    g.beginPath();
    g.arc(w / 2, w / 2, w / 2 - 40, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#c72c6a";
    g.textAlign = "center";
    g.textBaseline = "middle";
    let size = 260;
    g.font = `${size}px "Great Vibes", cursive`;
    const tw = g.measureText(name).width;
    if (tw > 700) size = Math.floor((size * 700) / tw);
    g.font = `${size}px "Great Vibes", cursive`;
    g.fillText(name, w / 2, w / 2 + 10);
    g.font = `70px serif`;
    g.fillText("♥", w / 2, w / 2 + size * 0.62 + 20);
  });
  const plaque = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.05, 64), [
    new THREE.MeshStandardMaterial({ color: 0xe0a84b, metalness: 0.6, roughness: 0.3 }),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.5 }),
    cream,
  ]);
  plaque.position.y = t2Top + 0.03;
  plaque.rotation.y = Math.PI / 2; // makes the cap's texture read left-to-right from the front
  cake.add(plaque);

  // ── Candles ────────────────────────────────────────────────────
  const stripes = canvasTex(128, 512, (g, w, h) => {
    g.fillStyle = "#fff6fa";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#ff5d9e";
    g.lineWidth = 26;
    for (let y = -h; y < h * 2; y += 90) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y + 90);
      g.stroke();
    }
  });
  const candleGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.7, 20);
  const candleMat = new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.4 });
  const wickGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.09, 6);
  const wickMat = new THREE.MeshBasicMaterial({ color: 0x222222 });
  const flameGeo = flameGeometry();
  const outerMat = new THREE.MeshBasicMaterial({ color: 0xffa53d, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const innerMat = new THREE.MeshBasicMaterial({ color: 0xfff4c8, transparent: true, opacity: 1, depthWrite: false });
  const blueMat = new THREE.MeshBasicMaterial({ color: 0x5b7bff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const glowTex = radial("rgba(255,200,120,0.9)", "rgba(255,120,60,0)");
  const smokeTex = radial("rgba(165,150,165,0.6)", "rgba(180,170,180,0)");

  const candles = [];
  const ringR = 1.12;
  const CANDLE_H = 0.7;
  for (let i = 0; i < candleCount; i++) {
    const a = (i / candleCount) * Math.PI * 2 + Math.PI / candleCount;
    const g = new THREE.Group();
    g.position.set(Math.sin(a) * ringR, t2Top, Math.cos(a) * ringR);
    const body = new THREE.Mesh(candleGeo, candleMat);
    body.position.y = CANDLE_H / 2;
    const wick = new THREE.Mesh(wickGeo, wickMat);
    wick.position.y = CANDLE_H + 0.04;
    g.add(body, wick);

    const flame = new THREE.Group();
    flame.position.y = CANDLE_H + 0.05;
    const outer = new THREE.Mesh(flameGeo, outerMat.clone());
    outer.scale.set(0.16, 0.36, 0.16);
    const inner = new THREE.Mesh(flameGeo, innerMat.clone());
    inner.scale.set(0.08, 0.2, 0.08);
    inner.position.y = 0.01;
    const blue = new THREE.Mesh(flameGeo, blueMat.clone());
    blue.scale.set(0.09, 0.08, 0.09);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.set(0.7, 0.7, 1);
    glow.position.y = 0.14;
    flame.add(outer, inner, blue, glow);
    g.add(flame);

    const light = new THREE.PointLight(0xffa04a, 2.2, 5, 1.6);
    light.position.y = CANDLE_H + 0.25;
    g.add(light);

    cake.add(g);
    candles.push({
      group: g, flame, outer, inner, glow, light,
      phase: Math.random() * 100, health: 1, lit: true, resist: 0.65 + Math.random() * 0.8, fade: 1,
    });
  }

  // Smoke puffs
  const smoke = [];
  function puff(c) {
    for (let k = 0; k < 22; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 }));
      s.position.copy(c.group.position).add(new THREE.Vector3(0, CANDLE_H + 0.1, 0));
      s.scale.setScalar(0.08);
      cake.add(s);
      smoke.push({ s, age: -k * 0.06, life: 2.4 + Math.random() * 1.2, vx: (Math.random() - 0.5) * 0.12, vz: (Math.random() - 0.5) * 0.12, seed: Math.random() * 10 });
    }
  }

  // ── Background: stars, floating hearts, sparkles ───────────────
  const dot = radial("rgba(255,255,255,1)", "rgba(255,255,255,0)", 64);
  const disc = canvasTex(64, 64, (g, w) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 2, 0, 7); g.fill(); });
  const starGeo = new THREE.BufferGeometry();
  const N = 420;
  const sp = new Float32Array(N * 3), sc = new Float32Array(N * 3);
  const pastel = [0xff8fab, 0xffc75f, 0xb9a7ff, 0x8fdcc8, 0xff9db5, 0x9ad0ff].map((h) => new THREE.Color(h));
  for (let i = 0; i < N; i++) {
    sp.set([(Math.random() - 0.5) * 40, -2 + Math.random() * 18, -6 - Math.random() * 22], i * 3);
    const col = pastel[i % pastel.length];
    sc.set([col.r, col.g, col.b], i * 3);
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(sc, 3));
  const starMat = new THREE.PointsMaterial({ size: 0.28, map: disc, vertexColors: true, transparent: true, alphaTest: 0.4, depthWrite: false, fog: false });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  const sparkGeo = new THREE.BufferGeometry();
  const SN = 140;
  const spk = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) {
    const r = 2.6 + Math.random() * 2.2, a = Math.random() * Math.PI * 2;
    spk.set([Math.sin(a) * r, Math.random() * 5, Math.cos(a) * r], i * 3);
  }
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(spk, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ size: 0.11, map: dot, color: 0xffb020, transparent: true, depthWrite: false }));
  scene.add(sparks);

  const bigHeart = heartGeometry(1, 0.25);
  const floaters = [];
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(
      bigHeart,
      new THREE.MeshStandardMaterial({ color: [0xff6fa5, 0xff3d7f, 0xffb3d1, 0xd9468f][i % 4], emissive: 0x3a0a1a, roughness: 0.35, metalness: 0.2, transparent: true, opacity: 0.9 })
    );
    const side = i % 2 ? 1 : -1;
    m.position.set(side * (5 + Math.random() * 7), -1 + Math.random() * 9, -6 - Math.random() * 12);
    m.scale.setScalar(0.4 + Math.random() * 0.7);
    scene.add(m);
    floaters.push({ m, base: m.position.y, speed: 0.3 + Math.random() * 0.5, phase: Math.random() * 10 });
  }

  // Balloons
  const balloonGeo = new THREE.SphereGeometry(0.62, 32, 24);
  balloonGeo.scale(1, 1.2, 1);
  const knotGeo = new THREE.ConeGeometry(0.1, 0.16, 12);
  const balloonColors = [0xff6b91, 0xffc75f, 0xb9a7ff, 0x7fd8c3, 0xff9db5, 0x8cc8ff, 0xff8f6b];
  const balloons = [];
  const spots = [[-5.2, 4.2, -2.5], [5.4, 3.6, -3], [-7.5, 6.5, -7], [7.8, 6.8, -6.5], [-3.6, 7.6, -8], [3.4, 8.2, -9], [-10, 3, -11], [10.5, 3.5, -10], [0.5, 9.5, -14], [-1.8, 2.5, -16]];
  spots.forEach(([x, y, z], i) => {
    const g = new THREE.Group();
    const col = balloonColors[i % balloonColors.length];
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.22, metalness: 0.05, emissive: col, emissiveIntensity: 0.08 });
    const b = new THREE.Mesh(balloonGeo, mat);
    const knot = new THREE.Mesh(knotGeo, mat);
    knot.position.y = -0.78;
    const pts = [];
    for (let k = 0; k <= 12; k++) pts.push(new THREE.Vector3(Math.sin(k * 0.9) * 0.06, -0.85 - k * 0.2, 0));
    const string = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xc58aa0 }));
    g.add(b, knot, string);
    g.position.set(x, y, z);
    scene.add(g);
    balloons.push({ g, base: y, phase: Math.random() * 10, speed: 0.4 + Math.random() * 0.4 });
  });

  // ── Camera framing ─────────────────────────────────────────────
  const look = new THREE.Vector3(0, 1.5, 0);
  const lookTarget = look.clone();
  const camTarget = new THREE.Vector3();
  let mode = "intro";
  function frame() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    const aspect = w / h;
    camera.aspect = aspect;
    camera.fov = aspect < 1 ? 52 : 40;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const blowing = mode === "blow";
    const needW = blowing ? 2.9 : 3.05; // half-width of the scene we want visible
    const dW = needW / (Math.tan(halfFov) * aspect);
    const dH = (blowing ? 3.1 : 4.1) / Math.tan(halfFov);
    const d = Math.max(dW, dH);
    const elev = blowing ? 0.6 : 0.4;
    // aim above the cake so it sits lower on screen, leaving room for the text
    lookTarget.set(0, blowing ? 2.45 : 2.25, 0);
    camTarget.set(0, lookTarget.y + d * Math.sin(elev) - (blowing ? 0.4 : 0.6), d * Math.cos(elev));
  }
  addEventListener("resize", frame);
  frame();
  camera.position.copy(camTarget).multiplyScalar(1.6);

  // ── Drag to spin (mouse + touch) ───────────────────────────────
  let dragging = false, lastX = 0, lastY = 0, vel = 0, idle = 0, tilt = 0;
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true; lastX = e.clientX; lastY = e.clientY; vel = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    const k = 6 / Math.max(canvas.clientWidth, 320);
    cake.rotation.y += dx * k;
    vel = dx * k * 60;
    tilt = THREE.MathUtils.clamp(tilt + dy * 0.004, -0.28, 0.35);
    idle = 0;
  });
  const end = () => { dragging = false; };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  // ── Blow logic ─────────────────────────────────────────────────
  let blow = 0, allOutCb = null, firedAllOut = false, celebrateT = -1;
  const tmpQ = new THREE.Quaternion(), swayQ = new THREE.Quaternion(), axis = new THREE.Vector3();

  function update(dt, t) {
    // spin
    if (!dragging) {
      cake.rotation.y += vel * dt;
      vel *= Math.pow(0.04, dt);
      idle += dt;
      if (mode === "intro" && idle > 2) cake.rotation.y += dt * 0.35 * Math.min(1, (idle - 2) / 1.5);
      if (mode === "blow" && idle > 4) tilt *= Math.pow(0.3, dt);
    }
    cake.rotation.x = tilt;

    camera.position.lerp(camTarget, 1 - Math.pow(0.08, dt));
    look.lerp(lookTarget, 1 - Math.pow(0.08, dt));
    camera.lookAt(look);

    // Lean direction: away from the camera, expressed in cake space
    // (world "away" is -z; rotate it into the cake's spin; tilt axis = up × direction)
    const ry = cake.rotation.y;
    axis.set(-Math.cos(ry), 0, -Math.sin(ry));

    let litCount = 0;
    for (const c of candles) {
      if (c.lit) {
        if (blow > 0.22) c.health -= dt * blow * 1.25 * c.resist;
        else c.health = Math.min(1, c.health + dt * 0.25);
        if (c.health <= 0) {
          c.lit = false;
          puff(c);
        }
      }
      c.fade += ((c.lit ? 1 : 0) - c.fade) * Math.min(1, dt * (c.lit ? 4 : 14));
      if (c.lit) litCount++;

      const fl = 0.08 * Math.sin(t * 13 + c.phase) + 0.05 * Math.sin(t * 29 + c.phase * 2) + 0.03 * Math.sin(t * 47 + c.phase);
      const life = 0.45 + 0.55 * Math.max(0, c.health);
      const size = c.fade * life;
      c.flame.scale.set(size * (1 - fl * 0.5), size * (1 + fl + blow * 0.15), size * (1 - fl * 0.5));
      const leanAmt = c.lit ? Math.min(1.1, blow * 1.3) * (0.85 + 0.3 * Math.sin(t * 23 + c.phase)) : 0;
      tmpQ.setFromAxisAngle(axis, leanAmt);
      swayQ.setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.06 * Math.sin(t * 7 + c.phase));
      c.flame.quaternion.copy(tmpQ).multiply(swayQ);
      c.flame.visible = c.fade > 0.02;
      c.glow.material.opacity = 0.5 + fl;
      c.light.intensity = 2.2 * c.fade * life * (1 + fl * 1.5);
    }

    // Smoke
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

    // Room gets a little darker as candles go out, then glows during the celebration
    const litRatio = candles.length ? litCount / candles.length : 0;
    let glow = 0;
    if (celebrateT >= 0) { celebrateT += dt; glow = Math.min(1, celebrateT / 1.5); }
    ambient.intensity = 0.5 + 0.2 * litRatio + 0.2 * glow;
    hemi.intensity = 0.9 + 0.2 * litRatio + 0.2 * glow;

    if (litCount === 0 && !firedAllOut && candles.length) {
      firedAllOut = true;
      setTimeout(() => allOutCb && allOutCb(), 700);
    }

    // Ambient motion

    stars.position.y = Math.sin(t * 0.3) * 0.3;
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
    for (const f of floaters) {
      f.m.position.y = f.base + Math.sin(t * f.speed + f.phase) * 0.6;
      f.m.rotation.y = Math.sin(t * 0.5 + f.phase) * 0.6;
      f.m.rotation.z = Math.sin(t * 0.4 + f.phase) * 0.15;
    }
  }

  // ── Loop ───────────────────────────────────────────────────────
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
    litCount: () => candles.filter((c) => c.lit).length,
    reset() {
      for (const c of candles) { c.lit = true; c.health = 1; c.fade = 0; c.resist = 0.65 + Math.random() * 0.8; }
      firedAllOut = false; celebrateT = -1; blow = 0; tilt = 0;
      mode = "intro"; frame();
    },
    resume() { if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); } },
    pause() { running = false; cancelAnimationFrame(raf); },
  };
}
