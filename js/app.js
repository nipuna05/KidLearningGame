// Pip's Learning Adventure — all state is stored locally (localStorage). No network, no tracking.
const KEY = "pip-adventure-v1", ROUND = 5, BREAK_MS = 15 * 60 * 1000;
const SUBJECTS = [["math","i-math","🔢"],["reading","i-read","📚"],["english","i-eng","🗣️"],["science","i-sci","🔬"],["world","i-world","🌍"],["logic","i-logic","🧩"],["memory","i-mem","🃏"]];
const KEYS = SUBJECTS.map(x => x[0]), MAXLVL = 5;
const zero = v => Object.fromEntries(KEYS.map(k => [k, v]));
const STICKERS = ["🦄","🐉","🚀","🛸","🦖","🐙","🦋","🐬","🌈","🏆","🎨","🎸","🧸","🍭","🍕","🍦","🛼","⚡","🔮","👑","🦁","🐼","🐧","🌋"];
const SHOP = [["🎩",15],["👑",30],["🎓",20],["🧢",15],["🕶️",25],["🎀",15],["🪖",35],["🌟",50]];
const AVATARS = ["🦊","🐼","🐯","🐰","🐸","🦁"];
const defaults = () => ({ name: "", avatar: "🦊", lang: "en", sound: true, voice: true, stars: 0, hat: "", hats: [], stickers: [], streak: 0, lastDay: "", dailyDay: "",
  stage: 0, last: "", goalDay: "", goalCount: 0, goalPaid: false, lvl: zero(1), done: zero(0), ok: zero(0), tot: zero(0) });
let S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || "{}"));
["lvl","done","ok","tot"].forEach(f => { S[f] = Object.assign(zero(f === "lvl" ? 1 : 0), S[f]); });
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
const L = () => I18N[S.lang] || I18N.en;
const $ = s => document.querySelector(s), app = $("#app"), ov = $("#overlay");
const today = () => new Date().toISOString().slice(0, 10);
let R = null, playStart = Date.now(), breakShown = false;

// ---------- sound & voice ----------
let ac;
function tone(freqs, dur = .12, type = "triangle") {
  if (!S.sound) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); let t = ac.currentTime;
    freqs.forEach(f => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur); t += dur * .8; });
  } catch (e) {}
}
const sfx = { good: () => tone([523, 659, 784]), bad: () => tone([330, 262], .18, "sine"), win: () => tone([523, 659, 784, 1047], .15), tap: () => tone([440], .05) };
function say(text, lang) {
  if (!S.voice || !text || !("speechSynthesis" in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang || L()._speech; u.rate = .85; speechSynthesis.speak(u); } catch (e) {}
}
function confetti(n = 40) {
  const c = $("#confetti"); const em = ["🎉","⭐","✨","🎈","💖","🌟"];
  for (let i = 0; i < n; i++) { const s = document.createElement("span"); s.textContent = pick(em); s.style.left = rnd(0, 100) + "vw"; s.style.animationDelay = Math.random() * .6 + "s"; c.appendChild(s); setTimeout(() => s.remove(), 3000); }
}

// ---------- daily streak ----------
function touchDay() {
  const t = today(); if (S.lastDay === t) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.streak = S.lastDay === y ? S.streak + 1 : 1; S.lastDay = t; save();
}

// ---------- views ----------
function mascot(size) { return `<div class="mascot" style="${size ? `font-size:${size}` : ""}">${S.hat ? `<span class="hat">${S.hat}</span>` : ""}${S.avatar}</div>`; }
function topbar(back) {
  return `<div class="top">${back ? `<button class="icon-btn" data-act="home" aria-label="${L().home}">🏠</button>` : `<button class="icon-btn" data-act="parents" aria-label="${L().parents}">👪</button>`}
  <span class="pill">⭐ ${S.stars}</span><span class="pill">🔥 ${S.streak} ${S.streak === 1 ? L().day1 : L().streak}</span></div>`;
}
function rank() { const n = S.stars; return n < 40 ? 0 : n < 150 ? 1 : 2; }

function viewSetup() {
  app.innerHTML = `<h1>${L().title}</h1>${mascot()}<div style="text-align:center"><h2>${L().whatName}</h2>
  <input id="nm" type="text" maxlength="14" autocomplete="off"><h2>${L().stage}</h2><div style="display:grid;gap:8px;max-width:420px;margin:0 auto">${L().stages.map((n, i) => `<button class="btn ${i === S.stage ? "green" : "ghost"}" style="font-size:1.1rem;min-height:52px" data-stage="${i}">${n}</button>`).join("")}</div><small>${L().stageHelp}</small><h2>${L().pickFriend}</h2>
  <div class="avatars">${AVATARS.map(a => `<button data-av="${a}" class="${a === S.avatar ? "sel" : ""}">${a}</button>`).join("")}</div>
  <p><button class="btn ${S.lang === "en" ? "green" : "ghost"}" data-lang="en">English</button> <button class="btn ${S.lang === "si" ? "green" : "ghost"}" data-lang="si">සිංහල</button></p>
  <button class="btn orange" data-act="start">${L().letsGo} 🚀</button></div>`;
}
const GOAL = 3;
function goalCount() { return S.goalDay === today() ? S.goalCount : 0; }
function viewHome() {
  touchDay();
  const claimed = S.dailyDay === today(), gc = Math.min(goalCount(), GOAL), last = SUBJECTS.find(x => x[0] === S.last);
  app.innerHTML = `${topbar(false)}
  <div class="hero"><span class="cloud c1">☁️</span><span class="cloud c2">☁️</span>${mascot("6rem")}
    <div class="bubble">${L().hello(S.name || "")}<br><small>${L().levelName[rank()]}</small></div></div>
  <div class="goal"><b>🎯 ${L().goalTitle}</b><div class="bar"><i style="width:${gc / GOAL * 100}%"></i></div><small>${L().goalText(gc, GOAL)} ${gc >= GOAL ? "✅" : ""}</small></div>
  <div class="cta">${claimed ? "" : `<button class="btn orange pulse" data-act="daily">🎁 ${L().daily}</button>`}${last ? `<button class="btn green" data-play="${last[0]}">▶ ${L().cont}: ${last[2]} ${L()[last[0]]}</button>` : ""}</div>
  <div class="map">${SUBJECTS.map(([k, cls, em]) => `<button class="island ${cls}${k === "memory" ? " wide" : ""}" data-play="${k}"><span class="em">${em}</span>${L()[k]}
    <span class="lvbadge">${L().lvl} ${S.lvl[k]} · ${L().levelLabels[S.lvl[k] - 1].split("·").pop().trim()}</span>
    <span class="seg">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= S.lvl[k] ? "on" : ""}"></i>`).join("")}</span></button>`).join("")}</div>
  <p style="text-align:center"><button class="btn ghost" data-act="stickers">🎟️ ${L().stickers} ${S.stickers.length}/${STICKERS.length}</button> <button class="btn ghost" data-act="shop">🛍️ ${L().shop}</button></p>`;
  say(L().hello(S.name || ""));
}
function startMemory() {
  const pairs = memoryPairs(S.lvl.memory, S.lang);
  R = { k: "memory", pairs: pairs.length, cards: shuffle(pairs.flatMap((p, i) => [{ p: i, f: p[0] }, { p: i, f: p[1] }])), up: [], done: new Set(), moves: 0, lock: false, stars: 0, ok: 0 };
  app.innerHTML = `${topbar(true)}<h2>🃏 ${L().memory}</h2>${mascot("3.4rem")}<div class="bubble">${L().memHelp} <b>${L().moves}: <span id="mv">0</span></b></div><div id="mgrid" class="mgrid"></div>`;
  paintMemory(); say(L().memHelp);
}
function paintMemory() {
  $("#mgrid").innerHTML = R.cards.map((c, i) => { const open = R.up.includes(i) || R.done.has(c.p); const f = String(c.f);
    return `<button class="mcard${open ? " open" : ""}${R.done.has(c.p) ? " ok" : ""}" data-card="${i}" ${f.length > 5 ? `style="font-size:${f.length > 8 ? 1 : 1.3}rem"` : ""}>${open ? f : "❓"}</button>`; }).join("");
  $("#mv").textContent = R.moves;
}
function flipCard(i) {
  if (!R || R.k !== "memory" || R.lock || R.up.includes(i) || R.done.has(R.cards[i].p)) return;
  R.up.push(i); paintMemory(); sfx.tap();
  if (R.up.length < 2) return;
  R.moves++; const [a, b] = R.up.map(x => R.cards[x]);
  if (a.p === b.p) { R.done.add(a.p); R.up = []; sfx.good(); paintMemory();
    if (R.done.size === R.pairs) { const eff = R.pairs / Math.max(R.moves, R.pairs); R.ok = Math.round(eff * ROUND); R.stars = 3 + Math.round(eff * R.pairs * 1.5); setTimeout(endRound, 900); } }
  else { R.lock = true; sfx.bad(); setTimeout(() => { R.up = []; R.lock = false; paintMemory(); }, 900); }
}
function newQuestion() { return GEN[R.k](S.lvl[R.k], L(), S.lang); }
function startRound(k) {
  if (k === "memory") return startMemory(); R = { k, i: 0, stars: 0, ok: 0, combo: 0, wrong: 0, q: null }; R.q = newQuestion(); viewQuestion(); }
function viewQuestion() {
  const q = R.q;
  app.innerHTML = `${topbar(true)}<div class="bar" style="margin:12px 0"><i style="width:${R.i / ROUND * 100}%"></i></div>
  <div style="text-align:center;font-weight:700">${L().question(R.i + 1, ROUND)} ${R.combo > 1 ? "· " + L().combo(R.combo) : ""}</div>
  ${mascot("3.4rem")}
  <div class="qcard"><div class="qtext">${q.text}</div>${q.passage ? `<p style="font-size:1.25rem;text-align:left;background:#fff8dc;padding:10px;border-radius:14px">${q.passage}</p>` : ""}${q.big ? `<div class="qbig">${q.big}</div>` : ""}<button class="icon-btn" data-act="speak" aria-label="read">🔊</button></div>
  <div class="opts">${q.options.map((o, i) => `<button class="opt" data-opt="${i}" ${String(o).length > 11 ? `style="font-size:${String(o).length > 20 ? 1.1 : 1.5}rem"` : ""}>${o}</button>`).join("")}</div><div id="fb" class="bubble" style="visibility:hidden">.</div>`;
  say(q.say || q.text, q.lang);
}
function answer(i, btn) {
  const q = R.q, fb = $("#fb"); fb.style.visibility = "visible";
  if (i === q.answer) {
    btn.classList.add("good"); sfx.good(); const gain = R.wrong === 0 ? 3 : 1; R.stars += gain; R.ok += R.wrong === 0 ? 1 : 0; R.combo = R.wrong === 0 ? R.combo + 1 : 0;
    fb.textContent = (R.combo > 1 ? L().combo(R.combo) + " " : "") + pick(L().great) + " " + "⭐".repeat(gain); if (R.combo >= 3) confetti(20);
    say(pick(L().great)); nextAfter(900);
  } else {
    btn.classList.add("bad"); sfx.bad(); R.wrong++; R.combo = 0;
    if (R.wrong >= 2) { fb.textContent = L().showAnswer; document.querySelectorAll(".opt")[q.answer].classList.add("good"); document.querySelectorAll(".opt").forEach(b => b.style.pointerEvents = "none"); nextAfter(1800); }
    else fb.textContent = pick(L().tryAgain);
  }
}
function nextAfter(ms) { setTimeout(() => { R.i++; R.wrong = 0; if (R.i >= ROUND) return endRound(); R.q = newQuestion(); viewQuestion(); }, ms); }
function endRound() {
  const k = R.k, acc = R.ok / ROUND; let up = false;
  S.done[k]++; S.ok[k] += R.ok; S.tot[k] += ROUND; S.last = k;
  if (S.goalDay !== today()) { S.goalDay = today(); S.goalCount = 0; S.goalPaid = false; } S.goalCount++;
  let goalMsg = ""; if (S.goalCount >= GOAL && !S.goalPaid) { S.goalPaid = true; S.stars += 5; goalMsg = `<div>🎯 ${L().goalDone}</div>`; }
  if (acc >= .8 && S.lvl[k] < MAXLVL) { S.lvl[k]++; up = true; } else if (acc < .4 && S.lvl[k] > 1) S.lvl[k]--;
  let bonus = R.stars; S.stars += bonus;
  const free = STICKERS.filter(s => !S.stickers.includes(s)); let sticker = pick(free.length ? free : STICKERS), dup = !free.length;
  if (dup) { S.stars += 2; } else S.stickers.push(sticker);
  save(); sfx.win(); confetti(60);
  app.innerHTML = `${topbar(true)}<h1>${L().roundDone}</h1>${mascot("6rem")}<div class="bubble">${L().earned(bonus)}<div class="stars">${"⭐".repeat(Math.min(15, bonus))}</div>${up ? `<div>🆙 ${L().levelUp}</div>` : ""}${goalMsg}</div>
  <div class="qcard"><div>${dup ? L().dupSticker : L().newSticker}</div><div class="qbig">${sticker}</div></div>
  <p style="text-align:center"><button class="btn green" data-play="${k}">${L().again}</button> <button class="btn ghost" data-act="home">${L().home}</button></p>`;
  say(pick(L().great)); R = null;
}
function viewStickers() {
  app.innerHTML = `${topbar(true)}<h2>🎟️ ${L().stickerBook}</h2><div class="sticker-grid">${STICKERS.map(s => `<div class="sticker ${S.stickers.includes(s) ? "" : "locked"}">${S.stickers.includes(s) ? s : "❔"}</div>`).join("")}</div>`;
}
function viewShop() {
  app.innerHTML = `${topbar(true)}<h2>🛍️ ${L().shop}</h2>${mascot("4.5rem")}<div class="shop">${SHOP.map(([h, p]) => {
    const own = S.hats.includes(h), on = S.hat === h;
    return `<div class="item"><div class="em">${h}</div>${own ? `<button data-wear="${h}" ${on ? "disabled" : ""}>${on ? L().wearing : L().wear}</button>` : `<button data-buy="${h}" ${S.stars < p ? "disabled" : ""}>⭐ ${p} ${S.stars < p ? "" : L().buy}</button>`}</div>`; }).join("")}</div>`;
}
function modal(html) { ov.innerHTML = `<div class="modal">${html}</div>`; ov.hidden = false; }
function closeModal() { ov.hidden = true; ov.innerHTML = ""; }
function parents() {
  const a = rnd(6, 9), b = rnd(6, 9);
  modal(`<h2>👪 ${L().gate}</h2><p>${L().gateQ(a, b)}</p><input id="gate" type="text" inputmode="numeric"><p><button class="btn" data-act="gateok" data-v="${a * b}">${L().ok}</button> <button class="btn ghost" data-act="close">${L().close}</button></p>`);
}
function parentPanel() {
  const rows = SUBJECTS.map(([k]) => `<tr><td>${L()[k]}</td><td>L${S.lvl[k]} · ${L().levelLabels[S.lvl[k] - 1]}</td><td>${S.tot[k] ? Math.round(S.ok[k] / S.tot[k] * 100) : 0}%</td><td>${S.done[k]}</td></tr>`).join("");
  modal(`<h2>${L().progress}</h2><table><tr><th></th><th>Lvl</th><th>First-try</th><th>Rounds</th></tr>${rows}</table>
  <p>${L().lang}: <button class="btn ${S.lang === "en" ? "green" : "ghost"}" data-lang="en" data-keep="1">EN</button> <button class="btn ${S.lang === "si" ? "green" : "ghost"}" data-lang="si" data-keep="1">සිං</button></p>
  <p><label><input type="checkbox" id="snd" ${S.sound ? "checked" : ""}> ${L().sound}</label> &nbsp; <label><input type="checkbox" id="vc" ${S.voice ? "checked" : ""}> ${L().voice}</label></p>
  <p>${L().stage}:<br>${L().stages.map((n, i) => `<button class="btn ${i === S.stage ? "green" : "ghost"}" style="font-size:.95rem;min-height:44px;margin:2px" data-stage="${i}" data-keep="1">${n}</button>`).join("")}</p><p><small>${L().disclaimer}</small></p><p><small>${L().privacy}</small></p><p><button class="btn orange" data-act="reset" style="font-size:1rem;min-height:44px">${L().reset}</button> <button class="btn" data-act="close">${L().close}</button></p>`);
}
function render() { if (!S.name) viewSetup(); else viewHome(); }

// ---------- events ----------
document.addEventListener("click", e => {
  const t = e.target.closest("button, input"); if (!t) return; if (t.tagName === "BUTTON") sfx.tap();
  const d = t.dataset;
  if (d.av) { S.avatar = d.av; save(); const nm = $("#nm").value; viewSetup(); $("#nm").value = nm; }
  else if (d.lang) { S.lang = d.lang; document.documentElement.lang = d.lang; save(); if (d.keep) { parentPanel(); } else { const nm = $("#nm") && $("#nm").value; render(); if (nm) $("#nm").value = nm; } }
  else if (d.stage !== undefined) { S.stage = +d.stage; KEYS.forEach(k => S.lvl[k] = S.stage + 1); save(); if (d.keep) parentPanel(); else { const nm = $("#nm").value; viewSetup(); $("#nm").value = nm; } }
  else if (d.play) startRound(d.play);
  else if (d.opt !== undefined) answer(+d.opt, t);
  else if (d.card !== undefined) flipCard(+d.card);
  else if (d.buy) { const p = SHOP.find(x => x[0] === d.buy)[1]; if (S.stars >= p) { S.stars -= p; S.hats.push(d.buy); S.hat = d.buy; save(); confetti(20); sfx.win(); viewShop(); } }
  else if (d.wear) { S.hat = d.wear; save(); viewShop(); }
  else if (d.act) ({
    start() { const v = $("#nm").value.trim(); if (!v) { $("#nm").focus(); return; } S.name = v; save(); viewHome(); },
    home() { R = null; viewHome(); }, speak() { say(R && R.q ? (R.q.say || R.q.text) : "", R && R.q && R.q.lang); }, stickers: viewStickers, shop: viewShop, parents,
    daily() { const n = rnd(3, 8); S.stars += n; S.dailyDay = today(); save(); confetti(60); sfx.win(); modal(`<div class="em">🎁</div><h2>${L().dailyGot(n)}</h2><p>${L().dailyDone}</p><button class="btn green" data-act="close">${L().ok}</button>`); },
    close() { closeModal(); if (!R) viewHome(); },
    gateok() { if ($("#gate").value.trim() === d.v) parentPanel(); else { $("#gate").value = ""; $("#gate").placeholder = L().wrong; } },
    reset() { if (confirm(L().resetSure)) { const lang = S.lang; S = Object.assign(defaults(), { lang }); localStorage.removeItem("pip-seen"); Object.keys(SEEN).forEach(k => SEEN[k].length = 0); save(); closeModal(); render(); } }
  })[d.act]?.();
});
document.addEventListener("change", e => { if (e.target.id === "snd") S.sound = e.target.checked; if (e.target.id === "vc") S.voice = e.target.checked; save(); });
setInterval(() => { if (!breakShown && Date.now() - playStart > BREAK_MS) { breakShown = true; modal(`<div class="em">🤸</div><h2>${L().breakTitle}</h2><p>${L().breakText}</p><button class="btn green" data-act="close">${L().ok}</button>`); setTimeout(() => { playStart = Date.now(); breakShown = false; }, 1000); } }, 30000);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
document.documentElement.lang = S.lang; render();
