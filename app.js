import { CONFIG } from "./config.js";
import { createConfetti } from "./confetti.js";
import * as audio from "./audio.js";
import { createArrowScene, createTree } from "./scenes.js";

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const name = CONFIG.name;
const nick = CONFIG.nick || name;
const fill = (s) => s.replaceAll("{name}", name).replaceAll("{nick}", nick);

document.querySelectorAll(".her-name").forEach((el) => (el.textContent = name));
document.querySelectorAll(".nick").forEach((el) => (el.textContent = nick + "!"));
document.querySelectorAll(".nick-plain").forEach((el) => (el.textContent = nick));
$("fromName").textContent = CONFIG.from;
document.title = `Happy Birthday, ${name} 🎂`;

// ── Her answers: saved for the ?admin page (JSONBin, CONFIG.answers) and/or mailed (Web3Forms, CONFIG.notifyKey) ──
// Sent once when she opens the letter; if she leaves after the quiz without opening it, what she answered so far.
const LOG = { start: new Date(), gate: [], piece: null, quiz: [], love: null, letter: false };
const sentKinds = { partial: false, done: false };
const istTime = (d) => d.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
function reportText(finished) {
  const L = [];
  L.push(`${name} ${finished ? "finished the birthday site 🎉" : "left before opening the letter"}`);
  L.push(`Started: ${istTime(LOG.start)}  ·  Sent: ${istTime(new Date())} (India time)`);
  L.push("");
  L.push(`🔒 Your birthday: ${LOG.gate.length ? `wrong ${LOG.gate.length} time(s) first (${LOG.gate.join(", ")}), then got it right` : "got it right first time"}`);
  L.push(`🍰 First piece: ${LOG.piece == null ? "-" : LOG.piece === 0 ? "said Yes straight away" : `pressed No ${LOG.piece} time(s), then gave it`}`);
  L.push("");
  L.push("📝 Quiz:");
  LOG.quiz.forEach((x, i) => L.push(`${i + 1}. ${x.q}\n   → ${x.a}${x.wrong.length ? `   (first picked: ${x.wrong.join(", ")})` : ""}`));
  L.push("");
  L.push(`💖 Do you love me?: ${LOG.love == null ? "didn't answer" : LOG.love === 0 ? "Yes straight away" : `pressed / chased No ${LOG.love} time(s), then Yes`}`);
  L.push(`💌 Opened the letter: ${LOG.letter ? "yes" : "no"}`);
  return L.join("\n");
}
function post(url, headers, body) {
  try {
    fetch(url, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) }).catch(() => {});
  } catch {}
}
function sendReport(finished) {
  const kind = finished ? "done" : "partial";
  if (sentKinds.done || sentKinds[kind] || !LOG.quiz.length) return;
  sentKinds[kind] = true;
  const A = CONFIG.answers || {};
  if (A.accessKey && A.collectionId) {
    const sent = new Date();
    post("https://api.jsonbin.io/v3/b", {
      "X-Access-Key": A.accessKey, "X-Collection-Id": A.collectionId, "X-Bin-Private": "true",
      "X-Bin-Name": `${testing ? "TEST " : ""}${name} ${sent.toISOString().slice(0, 16)}${finished ? "" : " partial"}`,
    }, { v: 1, name, finished, test: testing, start: LOG.start.toISOString(), sent: sent.toISOString(),
         gate: LOG.gate, piece: LOG.piece, quiz: LOG.quiz, love: LOG.love, letter: LOG.letter });
  }
  if (CONFIG.notifyKey) {
    post("https://api.web3forms.com/submit", { Accept: "application/json" }, {
      access_key: CONFIG.notifyKey, from_name: "Birthday site", message: reportText(finished),
      subject: `${testing ? "[TEST] " : ""}🎂 ${name}'s birthday answers${finished ? "" : " (not finished yet)"}`,
    });
  }
}
addEventListener("pagehide", () => sendReport(false));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && LOG.love != null) sendReport(false); });

// ── Party flags along the top ─────────────────────────────────────
(function bunting() {
  const colors = ["#ff8fab", "#ffc75f", "#b9a7ff", "#8fdcc8", "#ff9db5", "#ffd6a5"];
  const n = Math.max(9, Math.round(innerWidth / 52));
  const box = $("bunting");
  for (let i = 0; i < n; i++) {
    const f = document.createElement("i");
    const x = i / (n - 1);
    f.style.setProperty("--c", colors[i % colors.length]);
    f.style.setProperty("--sag", Math.round(Math.sin(Math.PI * x) * 18) + "px");
    f.style.setProperty("--d", (i % 4) * 0.3 + "s");
    box.appendChild(f);
  }
})();

// ── Floating hearts in the background ─────────────────────────────
const HEARTS = ["🎈", "💗", "🎀", "✨", "🎉", "🌸", "💕", "🧸"];
let heartRate = 1100;
(function spawn() {
  const i = document.createElement("i");
  i.textContent = HEARTS[(Math.random() * HEARTS.length) | 0];
  i.style.left = Math.random() * 100 + "vw";
  i.style.fontSize = 12 + Math.random() * 22 + "px";
  i.style.animationDuration = 9 + Math.random() * 9 + "s";
  i.style.setProperty("--dx", (Math.random() - 0.5) * 160 + "px");
  i.style.setProperty("--r", (Math.random() - 0.5) * 80 + "deg");
  i.style.setProperty("--o", 0.35 + Math.random() * 0.45);
  i.addEventListener("animationend", () => i.remove());
  $("hearts").appendChild(i);
  setTimeout(spawn, heartRate * (0.6 + Math.random() * 0.8));
})();

const confetti = createConfetti($("confetti"));

// ── Scene switching ───────────────────────────────────────────────
let cake = null;
function show(id) {
  document.querySelectorAll(".scene").forEach((s) => s.classList.toggle("active", s.id === id));
  const threeD = id === "intro" || id === "blow";
  $("three").classList.toggle("off", !threeD);
  if (cake) threeD ? cake.resume() : setTimeout(() => !$("three").classList.contains("off") || cake.pause(), 900);
}

async function typeInto(el, text, speed = 45) {
  el.classList.remove("done");
  el.textContent = "";
  for (const ch of text) {
    el.textContent += ch;
    await wait(ch === "." ? speed * 4 : speed);
  }
  el.classList.add("done");
}

function setLine(el, text) {
  el.classList.remove("fade-line");
  void el.offsetWidth; // restart the animation
  el.textContent = text;
  el.classList.add("fade-line");
}

// ── Sound toggle ──────────────────────────────────────────────────
$("sound").addEventListener("click", () => {
  audio.init();
  const m = audio.toggleMute();
  $("sound").textContent = m ? "🔇" : "🔊";
  $("sound").setAttribute("aria-label", m ? "Unmute music" : "Mute music");
});

// ── 00 Lock: she must tell MY birthday ────────────────────────────
// The Skip buttons show only on a "?test" link, so the link she gets never has them.
const testing = CONFIG.showSkip && new URLSearchParams(location.search).has("test");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
let selMonth = 0, selDay = 0;
function pickChip(box, btn) {
  box.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === btn));
  audio.init();
  audio.pop();
}
function renderDays() {
  const max = selMonth ? new Date(2024, selMonth, 0).getDate() : 31; // 2024 = leap year, so 29 Feb is allowed
  if (selDay > max) selDay = 0;
  $("gDays").innerHTML = Array.from({ length: max }, (_, i) =>
    `<button class="chip${i + 1 === selDay ? " on" : ""}" data-d="${i + 1}" aria-label="Date ${i + 1}">${i + 1}</button>`).join("");
}
$("gMonths").innerHTML = MONTHS.map((m, i) => `<button class="chip" data-m="${i + 1}" aria-label="${m}">${m.slice(0, 3)}</button>`).join("");
$("gMonths").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  selMonth = +b.dataset.m;
  pickChip($("gMonths"), b);
  renderDays();
});
$("gDays").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  selDay = +b.dataset.d;
  pickChip($("gDays"), b);
});
renderDays();
const WRONG = [
  "Thappu! 😤 En birthday kuda theriyaadha?",
  "Again thappu… naan romba hurt aayitten 💔",
  "Seriously? 🙄 Yosichu sollu",
  "Ithu yaaroda birthday? Unga annan oda birthday date ah? 😒",
];
let gateTries = 0, gateDone = false;

function gateSay(text, ok = false) {
  const el = $("gateMsg");
  el.classList.remove("hidden", "ok");
  el.classList.toggle("ok", ok);
  setLine(el, text);
}

$("gateBtn").addEventListener("click", async () => {
  if (gateDone) return;
  audio.init();
  const day = selDay, month = selMonth;
  if (!day || !month) return gateSay("Date um month um select pannu first 🙄");
  const me = CONFIG.myBirthday;
  if (day === me.day && month === me.month) {
    gateDone = true;
    audio.chime();
    confetti.hearts(30);
    $("padlock").classList.remove("nope");
    $("padlock").classList.add("open");
    gateSay("Paravaala, kandupidichutta! It's ok 😌", true);
    await wait(2600);
    startCountdown();
    return;
  }
  gateTries++;
  LOG.gate.push(`${day} ${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][month - 1]}`);
  audio.pop();
  const card = document.querySelector(".gate-card");
  card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
  const lock = $("padlock");
  lock.classList.remove("nope"); void lock.offsetWidth; lock.classList.add("nope");
  let msg = WRONG[(gateTries - 1) % WRONG.length];
  if (month === me.month) msg = "Month correctu, date thappu! 😏 Innum konjam yosi";
  else if (day === me.day) msg = "Date correctu, month thappu! 😏 Almost…";
  else if (gateTries >= 4) msg += ` (Hint: ${MONTHS[me.month - 1]} month 🤫)`;
  gateSay(msg);
});

// ── 00b Countdown to her birthday ─────────────────────────────────
let cdTimer = 0, clockSkew = 0;
// Use the web server's clock (the HTTP Date header) so a wrong phone clock
// can't open the gift early or late. Only corrects skews over 30 s.
async function syncClock() {
  try {
    const t0 = Date.now();
    const r = await fetch(location.pathname + "?t=" + t0, { method: "HEAD", cache: "no-store" });
    const d = Date.parse(r.headers.get("date"));
    if (!isNaN(d)) {
      const skew = d + (Date.now() - t0) / 2 - Date.now();
      clockSkew = Math.abs(skew) > 30000 ? skew : 0;
    }
  } catch {}
}
syncClock();
const now = () => Date.now() + clockSkew;
// number in the middle of a ring; the ring fills by `frac` (0–1)
function setUnit(el, v, frac) {
  const ring = el.parentElement;
  ring.querySelector(".arc").style.strokeDashoffset = String(276.5 * (1 - Math.min(1, Math.max(0, frac))));
  if (el.textContent === v) return;
  el.textContent = v;
  ring.classList.remove("tick"); void ring.offsetWidth; ring.classList.add("tick");
}
const pad2 = (n) => String(n).padStart(2, "0");
function startCountdown() {
  show("countdown");
  $("cdMsg").textContent = fill(CONFIG.countdownMsg);
  const target = new Date(CONFIG.herBirthday);
  const IST = { timeZone: "Asia/Kolkata" };
  const day = target.toLocaleDateString("en-IN", { ...IST, day: "numeric", month: "long" });
  const time = target.toLocaleTimeString("en-IN", { ...IST, hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase();
  $("cdDate").textContent = `📅 ${day} · ${time}`;
  $("skipBtn").classList.toggle("hidden", !testing);
  const tick = () => {
    const left = Math.max(0, target - now());
    const s = Math.floor(left / 1000);
    const d = Math.floor(s / 86400), hh = Math.floor(s / 3600) % 24, mm = Math.floor(s / 60) % 60, ss = s % 60;
    setUnit($("cdD"), pad2(d), d / 30);
    setUnit($("cdH"), pad2(hh), hh / 24);
    setUnit($("cdM"), pad2(mm), mm / 60);
    setUnit($("cdS"), pad2(ss), ss / 60);
    if (left === 0) {
      clearInterval(cdTimer);
      if ($("openGift").classList.contains("hidden")) {
        $("cdLeft").textContent = "Time aayiduchu! 🥳";
        document.querySelector(".cd-card").classList.add("ready");
        $("openGift").classList.remove("hidden");
        $("skipBtn").classList.add("hidden");
        audio.chime();
        confetti.burst();
      }
    }
  };
  clearInterval(cdTimer);
  syncClock().then(tick);
  tick();
  cdTimer = setInterval(tick, 1000);
}

function openGift() {
  clearInterval(cdTimer);
  audio.init();
  audio.pop();
  intro();
}
$("openGift").addEventListener("click", openGift);
$("skipBtn").addEventListener("click", openGift);

// ── 01 Intro ──────────────────────────────────────────────────────
async function intro() {
  await cakeReady;
  show("intro");
  $("wishBtn").classList.add("hidden");
  await typeInto($("introLine"), `En ${CONFIG.name} kaaga oru special birthday ready pannirukken... ✨`);
  $("wishBtn").classList.remove("hidden");
}

// ── 02 Blow the candles ───────────────────────────────────────────
let mic = null, holding = false, blowLoop = 0, micAsk = null;

$("wishBtn").addEventListener("click", async () => {
  audio.init();
  audio.chime();
  if (!cake) { show("blow"); return allOut(); } // no 3D support: skip straight to the celebration
  show("blow");
  cake.setMode("blow");
  ["micMeter", "holdBtn", "toArrow"].forEach((id) => $(id).classList.add("hidden"));
  setLine($("blowLine"), "Eye ah moodi oru wish pannu...");
  $("blowSub").textContent = "😊 Time eduthukko, avasaram illa";

  // ask for the microphone now, while she is wishing
  micAsk = audio.startMic().then((m) => (mic = m)).catch(() => (mic = null));
  await Promise.all([wait(4200), micAsk]);

  setLine($("blowLine"), `Ippo candles ah oodhu, ${CONFIG.name}! 💨`);
  $("holdBtn").classList.remove("hidden");
  if (mic) {
    $("micMeter").classList.remove("hidden");
    $("blowSub").textContent = "Phone ah mic pakkam vechu nalla oodhu 😤💨";
    $("holdBtn").textContent = "Mic work aagalaya? Itha pidichukittu oodhu 💨";
    $("holdBtn").style.fontSize = "14px";
  } else {
    $("blowSub").textContent = "Mic off ah irukku, paravaala! Button ah pidichukittu oodhu 😄";
    $("holdBtn").textContent = "Inga pidichukittu oodhu 💨";
    $("holdBtn").style.fontSize = "";
  }
  runBlowLoop();
});

function runBlowLoop() {
  cancelAnimationFrame(blowLoop);
  const tick = () => {
    const s = Math.max(mic ? mic.strength() : 0, holding ? 0.85 : 0);
    cake.setBlow(s);
    $("micMeter").firstElementChild.style.width = Math.round(s * 100) + "%";
    blowLoop = requestAnimationFrame(tick);
  };
  tick();
}

const hold = (on) => (e) => {
  e.preventDefault();
  holding = on;
  $("holdBtn").classList.toggle("pressed", on);
};
$("holdBtn").addEventListener("pointerdown", hold(true));
["pointerup", "pointerleave", "pointercancel"].forEach((ev) => $("holdBtn").addEventListener(ev, hold(false)));
$("holdBtn").addEventListener("contextmenu", (e) => e.preventDefault());

async function allOut() {
  cancelAnimationFrame(blowLoop);
  holding = false;
  if (mic) { mic.stop(); mic = null; }
  ["micMeter", "holdBtn"].forEach((id) => $(id).classList.add("hidden"));
  if (cake) { cake.setBlow(0); cake.celebrate(); }
  confetti.burst();
  setTimeout(() => confetti.burst(), 900);
  audio.playBirthday();
  heartRate = 350;
  setLine($("blowLine"), "Yayyy! Un wish kandippa nadakkum! ❤️");
  $("blowSub").textContent = `Happy Birthday, ${name}! 🎂`;
  await wait(3800);
  heartRate = 1100;
  if (!cake) return $("toArrow").classList.remove("hidden");
  // the knife cuts the first slice, then the popup asks for it 🍰
  setLine($("blowLine"), "Ippo cake cut pannalaam! 🔪🎂");
  $("blowSub").textContent = "";
  cake.cut(openPiece, () => { audio.pop(); confetti.hearts(6); });
}

// ── 02a "First piece enakku tharuviya?" ───────────────────────────
let pieceStage = -1, pieceBusy = false, pieceNos = 0;
function setPiece({ emoji, q, sub }) {
  const st = $("pieceEmoji");
  st.textContent = emoji;
  st.classList.remove("swap"); void st.offsetWidth; st.classList.add("swap");
  for (const [id, t] of [["pieceQ", q], ["pieceSub", sub || ""]]) {
    const el = $(id);
    el.textContent = fill(t);
    el.classList.remove("qin"); void el.offsetWidth; el.classList.add("qin");
  }
}
function openPiece() {
  const P = CONFIG.piece;
  pieceStage = -1; pieceBusy = false;
  setPiece(P);
  $("pieceYes").textContent = P.yes;
  $("pieceNo").textContent = P.no;
  $("pieceYes").style.scale = "";
  $("pieceBtns").classList.remove("hidden");
  $("piecePop").classList.remove("hidden", "closing");
  setLine($("blowLine"), "First piece ready! 🍰");
  audio.chime();
}
async function pieceYes() {
  if (pieceBusy) return;
  pieceBusy = true;
  if (LOG.piece == null) LOG.piece = pieceNos;
  audio.chime();
  $("pieceBtns").classList.add("hidden");
  setPiece(CONFIG.piece.thanks);
  confetti.hearts(40);
  await wait(2300);
  $("piecePop").classList.add("closing");
  await wait(300);
  $("piecePop").classList.add("hidden");
  cake.giveSlice(() => confetti.hearts(30));
  setLine($("blowLine"), "Cha, Thank you rii, Snake 💗");
  await wait(1800);
  $("toArrow").classList.remove("hidden");
}
$("pieceYes").addEventListener("click", pieceYes);
$("pieceNo").addEventListener("click", async () => {
  const S = CONFIG.piece.noStages || [];
  if (pieceBusy) return;
  pieceNos++;
  if (pieceStage >= S.length - 1) return pieceYes(); // last stage: "Sari, tharuven 😌"
  pieceBusy = true;
  audio.sad();
  const card = $("pieceCard");
  card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
  $("pieceEmoji").textContent = "💔";
  await wait(600);
  pieceStage++;
  setPiece(S[pieceStage]);
  $("pieceNo").textContent = S[pieceStage].no;
  $("pieceYes").style.scale = String(1 + (pieceStage + 1) * 0.15);
  pieceBusy = false;
});

// ── 02b Shoot the heart with the arrow ────────────────────────────
const arrowScene = createArrowScene($("bowCanvas"), $("target"), {
  onRelease: () => audio.whoosh(),
  onMiss: () => {
    $("arrowSub").textContent = "Konjam miss aayiduchu! Innoru thadavai try pannu 😄";
    setTimeout(() => arrowScene.retry(), 250);
  },
  onHit: async (hc) => {
    audio.pop();
    audio.chime();
    $("target").classList.add("hit");
    $("arrowSub").textContent = "Correct ah heart la pattuchu! 💘";
    confetti.pop(hc.x, hc.y, 50);
    await wait(900);
    const bloom = $("bloom");
    bloom.style.setProperty("--x", hc.x + "px");
    bloom.style.setProperty("--y", hc.y + "px");
    bloom.classList.add("go");
    await wait(1150);
    bigHappyBirthday();
  },
});

$("toArrow").addEventListener("click", () => {
  audio.pop();
  $("arrowSub").textContent = "Arrow ah pinnaadi izhuthu, heart ku nera vidu 🏹";
  $("target").classList.remove("hit");
  $("bloom").classList.remove("go");
  arrowScene.reset();
  show("arrow");
  setTimeout(() => arrowScene.start(), 50);
});

// ── 02c Big magenta "Happy Birthday" ──────────────────────────────
async function bigHappyBirthday() {
  const title = $("hbTitle");
  title.innerHTML = "";
  let k = 0;
  for (const word of ["Happy", "Birthday"]) {
    const w = document.createElement("span");
    w.style.display = "inline-block";
    w.style.margin = "0 .12em";
    for (const ch of word) {
      const s = document.createElement("span");
      s.textContent = ch;
      s.style.animationDelay = 0.9 + k++ * 0.09 + "s";
      w.appendChild(s);
    }
    title.appendChild(w);
  }
  show("hb");
  arrowScene.stop();
  await wait(4300);
  heartTree();
}

// ── 02d Heart tree: "Once again Happy Birthday, my lovely Sneka madam" ─
const tree = createTree($("treeCanvas"));
async function heartTree() {
  $("treeName").textContent = fill(CONFIG.treeLine || "my lovely {name} 💗");
  $("toLove").classList.add("hidden");
  // restart the text animations
  document.querySelectorAll(".tree-text > *").forEach((el) => { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; });
  show("tree");
  tree.start();
  audio.playBirthday();
  await wait(6500);
  $("toLove").classList.remove("hidden");
}

// ── 02e "Do you love me?" ─────────────────────────────────────────
let stage = 0, dodges = 0, lastDodge = 0, noIsYes = false;
const lastStage = () => stage >= CONFIG.love.length - 1;
function setLove({ emoji, q, sub }) {
  const st = $("loveEmoji");
  st.textContent = emoji;
  st.classList.remove("swap"); void st.offsetWidth; st.classList.add("swap");
  for (const [id, t] of [["loveQ", q], ["loveSub", sub || ""]]) {
    const el = $(id);
    el.textContent = fill(t);
    el.classList.remove("qin"); void el.offsetWidth; el.classList.add("qin");
  }
}
let busy = false;
function taunt(x, y, text) {
  const t = document.createElement("div");
  t.className = "taunt";
  t.textContent = text;
  t.style.left = x + "px";
  t.style.top = y + "px";
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1400);
}
function resetLove() {
  stage = 0; dodges = 0; noIsYes = false;
  const no = $("noBtn");
  no.classList.remove("runaway");
  no.style.left = no.style.top = no.style.scale = "";
  no.textContent = "No 🙄";
  busy = false;
  $("loveBtns").appendChild(no); // back inside the card
  $("yesBtn").style.scale = "";
  $("loveBtns").classList.remove("hidden");
  $("toQuiz").classList.add("hidden");
  setLove(CONFIG.love[0]);
}
// after the quiz: the REAL final question
async function goLove() {
  resetLove();
  show("love");
}
function sayYes() {
  if (LOG.love == null) LOG.love = stage + dodges;
  audio.chime();
  $("loveBtns").classList.add("hidden");
  const no = $("noBtn");
  no.classList.remove("runaway");
  $("loveBtns").appendChild(no);
  setLove(CONFIG.loveYes);
  confetti.burst();
  confetti.hearts(50);
  setTimeout(() => $("toQuiz").classList.remove("hidden"), 1200);
}
function dodge() {
  const no = $("noBtn"), yes = $("yesBtn").getBoundingClientRect();
  const was = no.getBoundingClientRect();
  const T = CONFIG.taunts || [], L = CONFIG.noLabels || [];
  if (T.length) taunt(was.left + was.width / 2, was.top + was.height / 2, T[dodges % T.length]);
  audio.boing();
  dodges++;
  lastDodge = performance.now();
  // move it to <body> so "fixed" means the whole screen, not the card
  if (no.parentElement !== document.body) document.body.appendChild(no);
  no.classList.add("runaway");
  const w = no.offsetWidth, h = no.offsetHeight;
  let x = 0, y = 0;
  for (let i = 0; i < 12; i++) {
    x = 12 + Math.random() * Math.max(10, innerWidth - w - 24);
    y = 70 + Math.random() * Math.max(10, innerHeight - h - 100);
    const overlapsYes = x < yes.right + 12 && x + w > yes.left - 12 && y < yes.bottom + 12 && y + h > yes.top - 12;
    if (!overlapsYes) break;
  }
  no.style.left = x + "px";
  no.style.top = y + "px";
  $("yesBtn").style.scale = String(Math.min(1.7, 1.3 + dodges * 0.06));
  no.style.scale = "";
  no.classList.remove("wiggle"); void no.offsetWidth; no.classList.add("wiggle");
  if (!noIsYes && L.length) no.textContent = L[(dodges - 1) % L.length];
  if (dodges === 4) setLove({ emoji: "😭", q: "{name} madam, please Yes sollunga!", sub: "No button ae tired aagiduchu 😂" });
  if (dodges >= 7 && !noIsYes) {
    noIsYes = true;
    no.textContent = "Sari sari, Yes 💖";
  }
}
$("yesBtn").addEventListener("click", sayYes);
$("noBtn").addEventListener("click", async () => {
  if (noIsYes) return sayYes();
  if (busy || performance.now() - lastDodge < 400) return;
  if (lastStage()) return dodge();
  // a little drama before the next "think again" stage
  busy = true;
  audio.sad();
  const card = $("loveCard"), no = $("noBtn");
  card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
  $("loveEmoji").textContent = "💔";
  await wait(650);
  stage++;
  setLove(CONFIG.love[stage]);
  $("yesBtn").style.scale = String(1 + stage * 0.12);
  no.style.scale = String(1 - stage * 0.1);
  busy = false;
});
// on the last stage the No button runs away before it can be pressed
$("noBtn").addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && lastStage() && !noIsYes) dodge(); });
$("noBtn").addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && lastStage() && !noIsYes) { e.preventDefault(); dodge(); } });

// ── 03 Quiz ───────────────────────────────────────────────────────
let qi = 0, picks = [], wrongPicks = {};
$("toQuiz").addEventListener("click", () => {
  audio.pop();
  show("quiz");
  showResult();
});
$("toLove").addEventListener("click", () => {
  audio.pop();
  tree.stop();
  qi = 0; picks = []; wrongPicks = {}; LOG.quiz = []; LOG.love = null;
  $("quizPanel").classList.remove("hidden", "out");
  $("quizResult").classList.add("hidden");
  show("quiz");
  renderQ();
});

function renderQ() {
  const q = CONFIG.quiz[qi];
  const panel = $("quizPanel");
  panel.classList.remove("out");
  panel.style.animation = "none"; void panel.offsetWidth; panel.style.animation = "";
  $("quizEmoji").textContent = q.emoji || "💗";
  $("quizBar").style.width = ((qi + 1) / CONFIG.quiz.length) * 100 + "%";
  $("quizCount").textContent = `Kelvi ${qi + 1} / ${CONFIG.quiz.length}`;
  $("quizQ").textContent = fill(q.q);
  $("quizReact").classList.add("hidden");
  const box = $("quizA");
  box.innerHTML = "";
  if (q.type === "meter") return renderMeter(q, box);
  q.a.forEach((ans, i) => {
    const b = document.createElement("button");
    b.innerHTML = `<b>${"ABC"[i] || i + 1}</b><span>${esc(fill(ans.t))}</span>`;
    b.style.animationDelay = 0.1 + i * 0.08 + "s";
    b.addEventListener("click", (e) => choose(ans, b, e));
    box.appendChild(b);
  });
}

const readMs = (t) => Math.max(2600, 1100 + [...(t || "")].length * 55);
function react(text) {
  const r = $("quizReact");
  r.textContent = fill(text);
  r.classList.remove("hidden");
  r.style.animation = "none"; void r.offsetWidth; r.style.animation = "";
}

async function nextQ() {
  $("quizPanel").classList.add("out");
  await wait(330);
  qi++;
  if (qi < CONFIG.quiz.length) renderQ();
  else goLove();
}

let choosing = false;
async function choose(ans, btn, e) {
  if (choosing) return;
  choosing = true;
  const all = [...btn.parentElement.children];
  audio.pop();
  all.forEach((b) => b.classList.add(b === btn ? "picked" : "dim"));
  const r = btn.getBoundingClientRect();
  if (ans.react) react(ans.react);
  if (ans.retry) {
    // "wrong answer" – shake it off and let her pick again 😂
    btn.classList.add("wrong");
    (wrongPicks[qi] ||= []).push(fill(ans.t));
    await wait(readMs(ans.react));
    all.forEach((b) => b.classList.remove("picked", "dim", "wrong"));
    btn.disabled = true;
    choosing = false;
    return;
  }
  confetti.pop(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  picks.push({ q: fill(CONFIG.quiz[qi].q), a: fill(ans.t), tag: ans.tag });
  LOG.quiz.push({ q: fill(CONFIG.quiz[qi].q), a: fill(ans.t), wrong: wrongPicks[qi] || [] });
  await wait(ans.react ? readMs(fill(ans.react)) : 900);
  choosing = false;
  nextQ();
}

// Swipe love meter (0–100%)
function renderMeter(q, box) {
  box.innerHTML = `
    <div class="lm">
      <div class="lm-heart">
        <svg viewBox="0 0 100 92" aria-hidden="true">
          <defs>
            <clipPath id="lmClip"><path d="M50 88 C20 66 2 48 2 28 C2 13 13 2 27 2 C37 2 45 8 50 16 C55 8 63 2 73 2 C87 2 98 13 98 28 C98 48 80 66 50 88Z"/></clipPath>
            <linearGradient id="lmGrad" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e8185e"/><stop offset="1" stop-color="#ff7aa2"/></linearGradient>
          </defs>
          <path fill="#ffe1ea" d="M50 88 C20 66 2 48 2 28 C2 13 13 2 27 2 C37 2 45 8 50 16 C55 8 63 2 73 2 C87 2 98 13 98 28 C98 48 80 66 50 88Z"/>
          <rect id="lmFill" x="0" y="92" width="100" height="0" fill="url(#lmGrad)" clip-path="url(#lmClip)"/>
        </svg>
        <b id="lmVal">50%</b>
      </div>
      <input id="lmRange" type="range" min="0" max="100" value="50" aria-label="Love meter, 0 to 100 percent" />
      <div class="lm-scale"><span>0%</span><span>50%</span><span>100%</span></div>
      <p class="lm-comment" id="lmComment"></p>
      <p class="lm-hint">${esc(fill(q.hint || ""))}</p>
      <button class="btn" id="lmLock">Lock pannu 💘</button>
    </div>`;
  const range = $("lmRange");
  const update = () => {
    const v = +range.value;
    $("lmVal").textContent = v + "%";
    const h = (92 * v) / 100;
    $("lmFill").setAttribute("y", 92 - h);
    $("lmFill").setAttribute("height", h);
    range.style.setProperty("--p", v + "%");
    let text = "";
    for (const [min, t] of q.comments || []) if (v >= min) text = t;
    $("lmComment").textContent = fill(text);
    $("lmVal").parentElement.classList.toggle("full", v === 100);
  };
  range.addEventListener("input", update);
  update();
  $("lmLock").addEventListener("click", async () => {
    const v = +range.value;
    audio.pop();
    if (v === 100) { audio.chime(); confetti.burst(); }
    else { const r = $("lmLock").getBoundingClientRect(); confetti.pop(r.left + r.width / 2, r.top, 20); }
    picks.push({ q: fill(q.q), a: `Love meter: ${v}% 💘`, tag: v >= 90 ? "us" : v >= 60 ? "you" : "me" });
    LOG.quiz.push({ q: fill(q.q), a: `Love meter: ${v}%`, wrong: [] });
    $("lmLock").disabled = true;
    await wait(2600);
    nextQ();
  }, { once: true });
}

function showResult() {
  const res = CONFIG.result;
  $("quizPanel").classList.add("hidden");
  $("resBadge").textContent = res.emoji || "🏆";
  $("resTitle").textContent = res.title;
  $("resText").classList.add("hidden");
  $("resHeart").textContent = fill(CONFIG.resultHeart || "");
  const all = CONFIG.resultAll;
  $("resAllTitle").textContent = all ? fill(all.title) : "";
  $("resAll").textContent = all ? fill(all.text) : "";
  $("resAllTitle").classList.toggle("hidden", !all);
  $("resAll").classList.toggle("hidden", !all);
  $("resSorry").textContent = fill(CONFIG.resultSorry || "");
  $("resSorry").classList.toggle("hidden", !CONFIG.resultSorry);
  $("resPicks").innerHTML = picks.map((p) => `<li>${esc(p.q)}<b>${esc(p.a)}</b></li>`).join("");
  $("quizResult").classList.remove("hidden");
  audio.chime();
  confetti.burst();
}
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ── 03b Official birthday report ──────────────────────────────────
$("toReport").addEventListener("click", () => {
  audio.pop();
  $("jokes").innerHTML = "";
  (CONFIG.report || []).forEach((j, i) => {
    const d = document.createElement("div");
    d.className = "joke";
    d.style.animationDelay = 0.3 + i * 0.35 + "s";
    d.innerHTML = `<b>${esc(j.big)}</b><p>${esc(fill(j.text))}</p>`;
    $("jokes").appendChild(d);
  });
  show("report");
});

// ── 04 Final card ─────────────────────────────────────────────────
$("toCard").addEventListener("click", () => {
  audio.pop();
  audio.startAmbient();
  $("envelope").className = "envelope";
  $("envelope").classList.remove("hidden");
  $("envHint").classList.remove("hidden");
  $("letter").classList.add("hidden");
  show("card");
});

let opening = false;
async function openEnvelope() {
  if (opening) return;
  opening = true;
  audio.chime();
  $("envHint").classList.add("hidden");
  $("envelope").classList.add("open");
  await wait(1600);
  $("envelope").classList.add("gone");
  await wait(550);
  $("envelope").classList.add("hidden");

  const body = $("letterBody");
  body.innerHTML = "";
  CONFIG.letter.forEach((t) => {
    const p = document.createElement("p");
    p.textContent = fill(t);
    body.appendChild(p);
  });
  $("moreBtn").classList.remove("hidden");
  ["surprise", "againBtn"].forEach((id) => $(id).classList.add("hidden"));
  $("letter").classList.remove("hidden");
  $("card").scrollTop = 0;
  // paragraphs fade in as they scroll into view (no empty gaps while reading)
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en, i) => {
      if (!en.isIntersecting) return;
      setTimeout(() => en.target.classList.add("show"), i * 220);
      io.unobserve(en.target);
    });
  }, { root: $("card"), threshold: 0.15 });
  [...body.children].forEach((p) => io.observe(p));
  confetti.hearts(18);
  heartRate = 600;
  opening = false;
  LOG.letter = true;
  setTimeout(() => sendReport(true), 1500);
}
$("envelope").addEventListener("click", openEnvelope);
$("envelope").addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && openEnvelope());

$("moreBtn").addEventListener("click", async () => {
  $("moreBtn").classList.add("hidden");
  $("surprise").textContent = fill(CONFIG.finalSurprise);
  $("surprise").classList.remove("hidden");
  audio.chime();
  confetti.burst();
  confetti.hearts(60);
  await wait(1800);
  $("againBtn").classList.remove("hidden");
  $("againBtn").scrollIntoView({ behavior: "smooth", block: "end" });
});

$("againBtn").addEventListener("click", () => {
  audio.stopAmbient();
  audio.pop();
  heartRate = 1100;
  if (cake) cake.reset();
  arrowScene.reset();
  tree.stop();
  resetLove();
  intro();
});

// ── Boot ──────────────────────────────────────────────────────────
// The 3D cake needs three.js (the biggest file), so it loads in the background while she is on the lock page.
let cakeReady = Promise.resolve();
async function loadCake() {
  const mod = import("./cake.js"); // start downloading straight away
  mod.catch(() => {});
  // make sure the script font is ready before it is painted onto the cake
  try {
    await Promise.race([document.fonts.load('120px "Pacifico"'), wait(2500)]);
  } catch {}
  try {
    const { createCake } = await mod;
    cake = createCake($("three"), { name, nick, candles: CONFIG.candles });
    cake.onAllOut(allOut);
    cake.resume();
    show(document.querySelector(".scene.active")?.id || "gate"); // pauses it again unless the cake scene is showing
  } catch (err) {
    console.error(err);
    $("three").classList.add("off");
  }
}
(async () => {
  show("gate");
  cakeReady = loadCake();
  if (testing) {
    // testing link: a Skip on the lock too
    const b = document.createElement("button");
    b.className = "skip";
    b.textContent = "Skip ⏭ (testing mattum)";
    b.addEventListener("click", () => { audio.init(); gateDone = true; startCountdown(); });
    document.querySelector(".gate-card").append(b);
  }
})();
