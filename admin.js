// ?admin — your private page with her answers (saved by app.js to JSONBin).
// The JSONBin master key is typed here once and kept only in this browser (localStorage), never in the code.
import { CONFIG } from "./config.js";

const API = "https://api.jsonbin.io/v3";
const KEY_STORE = "bd-admin-master-key";
const A = CONFIG.answers || {};
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const ist = (iso) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });

document.title = "Admin · Birthday answers";
document.querySelectorAll(".scene").forEach((s) => s.classList.remove("active"));
document.getElementById("three")?.classList.add("off");
document.getElementById("sound")?.classList.add("hidden");

const root = document.createElement("section");
root.id = "admin";
root.className = "scene page active";
root.innerHTML = `<div class="panel admin-card"><span class="pill">🔐 Admin</span><h2>${esc(CONFIG.name)}'s answers</h2><div id="adBody"></div></div>`;
document.body.appendChild(root);
const body = root.querySelector("#adBody");

function askKey(msg = "") {
  body.innerHTML = `
    <p class="muted">Unga JSONBin <b>Master Key</b> type pannunga. Idhu indha browser la mattum save aagum.</p>
    <input id="adKey" class="ad-input" type="password" autocomplete="off" placeholder="X-Master-Key" />
    ${msg ? `<p class="ad-err">${esc(msg)}</p>` : ""}
    <button id="adGo" class="btn glow">Open 🔓</button>`;
  const go = () => {
    const k = body.querySelector("#adKey").value.trim();
    if (!k) return;
    localStorage.setItem(KEY_STORE, k);
    load();
  };
  body.querySelector("#adGo").addEventListener("click", go);
  body.querySelector("#adKey").addEventListener("keydown", (e) => e.key === "Enter" && go());
}

async function api(path, key) {
  const r = await fetch(API + path, { headers: { "X-Master-Key": key, "X-Bin-Meta": "false", "X-Sort-Order": "descending" } });
  if (r.status === 401 || r.status === 403) throw Object.assign(new Error("Key thappu"), { auth: true });
  if (!r.ok) throw new Error(`JSONBin error ${r.status}`);
  return r.json();
}

async function load() {
  const key = localStorage.getItem(KEY_STORE);
  if (!A.collectionId) {
    body.innerHTML = `<p class="muted">Setup innum mudiyala: config.js la <b>answers.collectionId</b> illa.</p>`;
    return;
  }
  if (!key) return askKey();
  body.innerHTML = `<p class="muted">Loading… ⏳</p>`;
  try {
    // bin list, newest first, 10 per page
    let list = [], page = await api(`/c/${A.collectionId}/bins`, key);
    for (let n = 0; Array.isArray(page) && page.length && n < 10; n++) {
      list = list.concat(page);
      if (page.length < 10) break;
      page = await api(`/c/${A.collectionId}/bins/${page[page.length - 1].record}`, key);
    }
    const recs = await Promise.all(list.map((b) => api(`/b/${b.record}/latest`, key).catch(() => null)));
    render(recs.filter((r) => r && r.v === 1));
  } catch (err) {
    if (err.auth) {
      localStorage.removeItem(KEY_STORE);
      return askKey("Key thappu. Thirumba type pannunga.");
    }
    body.innerHTML = `<p class="ad-err">${esc(err.message)}</p><button id="adRetry" class="btn ghost">Retry 🔄</button>`;
    body.querySelector("#adRetry").addEventListener("click", load);
  }
}

let showTests = false;
function render(recs) {
  const shown = recs.filter((r) => showTests || !r.test);
  const hiddenTests = recs.length - shown.length;
  body.innerHTML = `
    <div class="ad-bar">
      <button id="adRefresh" class="btn ghost">Refresh 🔄</button>
      <label class="ad-toggle"><input type="checkbox" id="adTests" ${showTests ? "checked" : ""}/> Test entries um kaattu</label>
    </div>
    ${shown.length ? "" : `<p class="muted">Innum answers edhuvum varala${hiddenTests ? ` (${hiddenTests} test entries hidden)` : ""}.</p>`}
    ${shown.map(card).join("")}
    <button id="adForget" class="btn ghost ad-forget">Indha browser la key ah remove pannu</button>`;
  body.querySelector("#adRefresh").addEventListener("click", load);
  body.querySelector("#adTests").addEventListener("change", (e) => { showTests = e.target.checked; render(recs); });
  body.querySelector("#adForget").addEventListener("click", () => { localStorage.removeItem(KEY_STORE); askKey(); });
}

function card(r) {
  const gate = r.gate?.length ? `${r.gate.length} thadavai thappu (${r.gate.map(esc).join(", ")}), apram correct` : "First time ae correct ✅";
  const piece = r.piece == null ? "-" : r.piece === 0 ? "Udane Yes sonnanga 🥰" : `${r.piece} thadavai No press panni, apram kuduthaanga`;
  const love = r.love == null ? "Answer pannala" : r.love === 0 ? "Udane Yes 💖" : `${r.love} thadavai No press / chase panni, apram Yes 💖`;
  const quiz = (r.quiz || []).map((x) => `
      <li><span>${esc(x.q)}</span><b>${esc(x.a)}</b>${x.wrong?.length ? `<i>Mudhalla: ${x.wrong.map(esc).join(", ")}</i>` : ""}</li>`).join("");
  return `
    <article class="ad-entry">
      <header>
        <b>${esc(r.name)}</b>
        <span class="ad-tag ${r.finished ? "ok" : "part"}">${r.finished ? "Full ah mudichaanga 🎉" : "Letter open pannala"}</span>
        ${r.test ? `<span class="ad-tag test">TEST</span>` : ""}
      </header>
      <p class="ad-time">${esc(ist(r.sent))}</p>
      <dl>
        <dt>🔒 Unga birthday</dt><dd>${gate}</dd>
        <dt>🍰 First piece</dt><dd>${piece}</dd>
        <dt>💖 Do you love me?</dt><dd>${love}</dd>
        <dt>💌 Letter</dt><dd>${r.letter ? "Open pannanga" : "Open pannala"}</dd>
      </dl>
      <p class="ad-sub">📝 Quiz</p>
      <ol class="ad-quiz">${quiz}</ol>
    </article>`;
}

load();
