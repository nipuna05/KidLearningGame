// Pip's Learning Adventure — all state is stored locally (localStorage). No network, no tracking.
const BUILD = "53";
const KEY = window.PIP_KEY || "pip-adventure-v1", ROUND = 5, BREAK_MS = 15 * 60 * 1000;
const SUBJECTS = [["math","i-math","🔢"],["reading","i-read","📚"],["english","i-eng","🗣️"],["science","i-sci","🔬"],["world","i-world","🌍"],["logic","i-logic","🧩"],["memory","i-mem","🃏"],["trace","i-trace","✏️"],["spell","i-spell","🐝"]];
const KEYS = SUBJECTS.map(x => x[0]).concat("custom"), MAXLVL = 5;
const zero = v => Object.fromEntries(KEYS.map(k => [k, v]));
const STICKERS = ["🦄","🐉","🚀","🛸","🦖","🐙","🦋","🐬","🌈","🏆","🎨","🎸","🧸","🍭","🍕","🍦","🛼","⚡","🔮","👑","🦁","🐼","🐧","🌋"];
const SHOP = [["🎩",15],["👑",30],["🎓",20],["🧢",15],["🕶️",25],["🎀",15],["🪖",35],["🌟",50]];
const AVATARS = ["🦊","🐼","🐯","🐰","🐸","🦁"];
const defaults = () => ({ name: "", avatar: "🦊", lang: "en", sound: true, voice: true, theme: "classic", fun: true, mic: false, chat: false, stars: 0, hat: "", hats: [], stickers: [], streak: 0, lastDay: "", dailyDay: "",
  stats: {}, stage: 0, last: "", goalDay: "", goalCount: 0, goalPaid: false, lvl: zero(1), done: zero(0), ok: zero(0), tot: zero(0) });
// several players per device: p1 keeps the original key, others use KEY-pN
const PKEY = KEY + "-profiles", pkey = id => id === "p1" ? KEY : KEY + "-" + id;
let P = (() => { try { const p = JSON.parse(localStorage.getItem(PKEY)); if (p && Array.isArray(p.ids) && p.ids.length && p.ids.includes(p.cur)) return p; } catch (e) {} return { ids: ["p1"], cur: "p1" }; })();
const saveP = () => localStorage.setItem(PKEY, JSON.stringify(P));
const readProfile = id => { let o = {}; try { o = JSON.parse(localStorage.getItem(pkey(id)) || "{}"); } catch (e) {} const s = Object.assign(defaults(), o); s.name = String(s.name || "").replace(/[\s\u200b-\u200f\ufeff]+/g, " ").trim(); ["lvl","done","ok","tot"].forEach(f => { s[f] = Object.assign(zero(f === "lvl" ? 1 : 0), s[f]); }); return s; };
let S = readProfile(P.cur);
(() => { const keep = P.ids.filter(id => { if (id === P.cur) return true; const s = readProfile(id); return s.name || s.stars; }); if (keep.length !== P.ids.length) { P.ids.filter(id => !keep.includes(id)).forEach(id => localStorage.removeItem(pkey(id))); P.ids = keep; saveP(); } })();
let guest = false; // guest = play without saving
const save = () => { if (!guest) localStorage.setItem(pkey(P.cur), JSON.stringify(S)); };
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
// note: {f, d, type, g (gain), to (slide to Hz), vib (vibrato Hz), at (delay s), h (add a bell overtone)}
function play(notes) {
  if (!S.sound) return;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t0 = ac.currentTime;
    notes.forEach(n => { const t = t0 + (n.at || 0), g = ac.createGain(), o = ac.createOscillator(); o.type = n.type || "sine"; o.frequency.setValueAtTime(n.f, t);
      if (n.to) o.frequency.exponentialRampToValueAtTime(n.to, t + n.d);
      if (n.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = n.vib; lg.gain.value = n.f * .05; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + n.d); }
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(n.g || .18, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + n.d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + n.d + .02);
      if (n.h) { const o2 = ac.createOscillator(), g2 = ac.createGain(); o2.frequency.value = n.f * 2.76; g2.gain.setValueAtTime((n.g || .18) * .4, t); g2.gain.exponentialRampToValueAtTime(.001, t + n.d * .5); o2.connect(g2).connect(ac.destination); o2.start(t); o2.stop(t + n.d); } });
  } catch (e) {}
}
const seq = (fs, d, o = {}, gap = .8) => fs.map((f, i) => Object.assign({ f, d, at: i * d * gap }, o));
function noise(d, f0, f1, g = .25) {
  if (!S.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const n = ac.sampleRate * d, buf = ac.createBuffer(1, n, ac.sampleRate), data = buf.getChannelData(0); for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), gn = ac.createGain(), t = ac.currentTime; src.buffer = buf; bp.type = "bandpass"; bp.Q.value = 1.2; bp.frequency.setValueAtTime(f0, t); bp.frequency.linearRampToValueAtTime(f1, t + d);
    gn.gain.setValueAtTime(.0001, t); gn.gain.linearRampToValueAtTime(g, t + d * .3); gn.gain.linearRampToValueAtTime(.0001, t + d); src.connect(bp).connect(gn).connect(ac.destination); src.start(t); } catch (e) {}
}
const buzz = ms => { try { if (S.sound && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
const THEMES = {
  classic: { good: () => tone([523, 659, 784]), bad: () => tone([330, 262], .18, "sine"), win: () => tone([523, 659, 784, 1047], .15), tap: () => tone([440], .05) },
  bubbles: { good: () => play([{ f: 500, to: 1000, d: .1 }, { f: 700, to: 1400, d: .12, at: .1 }]), bad: () => play([{ f: 300, to: 200, d: .22, g: .12 }]), win: () => play([400, 560, 750, 1000, 1300].map((f, i) => ({ f, to: f * 1.8, d: .12, at: i * .09 }))), tap: () => play([{ f: 600, to: 1000, d: .05, g: .1 }]) },
  bells: { good: () => play(seq([1047, 1319, 1568], .5, { h: 1, g: .14 }, .3)), bad: () => play([{ f: 392, d: .5, h: 1, g: .1 }]), win: () => play(seq([784, 988, 1175, 1568, 1976], .6, { h: 1, g: .13 }, .25)), tap: () => play([{ f: 1319, d: .18, h: 1, g: .08 }]) },
  chip: { good: () => play(seq([523, 784, 1047], .08, { type: "square", g: .08 }, 1)), bad: () => play(seq([262, 196], .15, { type: "square", g: .07 }, 1)), win: () => play(seq([523, 659, 784, 1047, 784, 1047], .1, { type: "square", g: .08 }, 1)), tap: () => play([{ f: 880, d: .04, type: "square", g: .05 }]) },
  animals: { good: () => play([{ f: 900, to: 1500, d: .09 }, { f: 1200, to: 1800, d: .09, at: .1 }, { f: 1000, to: 1700, d: .1, at: .2 }]), bad: () => play([{ f: 200, to: 130, d: .35, type: "sawtooth", g: .07, vib: 6 }]), win: () => { play([{ f: 1000, to: 1800, d: .1 }, { f: 1200, to: 2000, d: .1, at: .12 }, { f: 900, to: 1600, d: .1, at: .24 }, { f: 1300, to: 2100, d: .12, at: .36 }]); }, tap: () => play([{ f: 300, to: 600, d: .07, g: .12 }]) }
};
const theme = () => THEMES[S.theme] || THEMES.classic;
const sfx = { good: () => { theme().good(); buzz(30); }, bad: () => { theme().bad(); buzz([20, 40, 20]); }, win: () => { theme().win(); buzz([40, 30, 80]); }, tap: () => theme().tap(), cheer: () => { if (S.fun !== false) noise(1.1, 900, 2200, .22); } };
// Fun animal sounds, synthesised (no audio files). Played after a correct answer when the question is about that animal.
const ANIMALS = [
  [/cat|kitten|🐱|🐈|පූසා|බළලා/i, () => play([{ f: 600, to: 900, d: .18, vib: 7, g: .12 }, { f: 900, to: 450, d: .3, vib: 6, g: .12, at: .18 }])],
  [/dog|puppy|🐶|🐕|බල්ලා/i, () => play([{ f: 300, to: 160, d: .12, type: "sawtooth", g: .09 }, { f: 300, to: 160, d: .14, type: "sawtooth", g: .09, at: .22 }])],
  [/cow|calf|🐮|🐄|එළදෙන|ගවයා/i, () => play([{ f: 150, to: 110, d: .9, type: "sawtooth", g: .09, vib: 5 }])],
  [/sheep|lamb|🐑|බැටළු/i, () => play([{ f: 330, to: 300, d: .6, type: "sawtooth", g: .07, vib: 22 }])],
  [/duck|🦆|තාරාවා/i, () => play([{ f: 520, to: 330, d: .12, type: "square", g: .06 }, { f: 520, to: 330, d: .12, type: "square", g: .06, at: .18 }])],
  [/bird|chick|hen|🐔|🐦|🐥|කුරුල්ලා/i, () => play(seq([1800, 2200, 1900, 2400], .07, { to: 2600, g: .08 }, 1.3))],
  [/frog|🐸|ගෙම්බා/i, () => play([{ f: 200, to: 140, d: .12, type: "square", g: .06, vib: 30 }, { f: 220, to: 150, d: .12, type: "square", g: .06, at: .18, vib: 30 }])],
  [/lion|tiger|🦁|🐯|සිංහයා|කොටියා/i, () => { play([{ f: 110, to: 70, d: .9, type: "sawtooth", g: .1, vib: 25 }]); noise(.8, 300, 150, .12); }],
  [/elephant|🐘|අලියා/i, () => play([{ f: 400, to: 900, d: .5, type: "sawtooth", g: .07, vib: 12 }])],
  [/horse|🐴|🐎|අශ්වයා/i, () => play([{ f: 700, to: 1100, d: .15, type: "sawtooth", g: .06, vib: 25 }, { f: 1100, to: 500, d: .35, type: "sawtooth", g: .06, at: .15, vib: 25 }])],
  [/mouse|mice|🐭|🐁|මීයා/i, () => play(seq([2400, 2700, 2400], .05, { g: .06 }, 1.4))],
  [/monkey|🐒|වඳුරා/i, () => play(seq([700, 900, 700, 950, 750], .09, { to: 1100, g: .08, vib: 12 }, 1))],
  [/pig|🐷|🐖|ඌරා/i, () => play([{ f: 220, to: 160, d: .14, type: "sawtooth", g: .08, vib: 18 }, { f: 230, to: 160, d: .14, type: "sawtooth", g: .08, at: .2, vib: 18 }])]
];
function animalFx(q) {
  if (!S.sound || S.fun === false || !q) return; const txt = [q.text, q.big, q.options && q.options[q.answer]].join(" ");
  const hit = ANIMALS.find(a => a[0].test(txt)); if (hit) setTimeout(hit[1], 350);
}
function say(text, lang) {
  if (!S.voice || !text || !("speechSynthesis" in window)) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang || L()._speech; u.rate = .85; const v = pickVoice(u.lang); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {}
}
const FEM = /female|woman|zira|hazel|susan|samantha|victoria|karen|moira|tessa|fiona|libby|sonia|aria|jenny|emma|michelle|ava|natasha|catherine|heera|thilini|veena|serena|allison|kate|amy|joanna|salli|ivy|kendra|nicole|olivia|clara|sara|siri/i;
const MAL = /male|david|mark|george|james|daniel|alex|fred|ryan|guy|davis|christopher|eric|brian|liam|william|sameera|prabhat|ravi|rishi|tom|aaron|arthur|oliver|matthew|joey|justin|kevin|russell/i;
function voiceGender(v) { const n = v.name || ""; return FEM.test(n) ? "f" : MAL.test(n) ? "m" : "?"; }
function voicesFor(lang) {
  if (!("speechSynthesis" in window)) return [];
  const base = (lang || L()._speech).slice(0, 2).toLowerCase();
  return speechSynthesis.getVoices().filter(v => (v.lang || "").toLowerCase().replace("_", "-").startsWith(base));
}
function pickVoice(lang) {
  const list = voicesFor(lang); if (!list.length) return null;
  if (S.vname) { const v = list.find(x => x.name === S.vname); if (v) return v; }
  if (S.vgender === "f" || S.vgender === "m") { const v = list.find(x => voiceGender(x) === S.vgender); if (v) return v; }
  return null;
}
function voicePickerHTML() {
  if (!("speechSynthesis" in window)) return "";
  const list = voicesFor(), g = S.vgender || "auto";
  const b = (k, t) => `<button class="btn ${g === k ? "green" : "ghost"}" data-vg="${k}">${t}</button>`;
  const opts = list.map(v => `<option value="${v.name.replace(/"/g, "&quot;")}"${S.vname === v.name ? " selected" : ""}>${voiceGender(v) === "f" ? "👩 " : voiceGender(v) === "m" ? "👨 " : "🗣️ "}${v.name.replace(/</g, "")}</option>`).join("");
  return `<div class="trow" style="display:block;cursor:default"><span>${L().voiceWho}</span><div class="prow" style="margin:8px 0 2px">${b("auto", "✨ " + L().vAuto)}${b("f", "👩 " + L().vFemale)}${b("m", "👨 " + L().vMale)}<button class="btn ghost" data-act="vtest">▶ ${L().vTest}</button></div>${list.length ? `<select id="vsel" style="width:100%;margin-top:6px;padding:8px;border-radius:12px;font:inherit"><option value="">${L().vAuto}</option>${opts}</select>` : `<small>${L().vNone}</small>`}</div>`;
}
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => { if ($(".pp") && $("#vsel") === null) { try { parentPanel(); } catch (e) {} } };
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
  return `<div class="top">${back ? `<button class="icon-btn" data-act="home" aria-label="${L().home}">🏠</button>` : `<button class="icon-btn${guest ? " locked" : ""}" data-act="parents" aria-label="${L().parents}">${guest ? "🔒" : "👪"}</button>`}
  <span class="pill">⭐ ${S.stars}</span><span class="pill">🔥 ${S.streak} ${S.streak === 1 ? L().day1 : L().streak}</span><button class="icon-btn" data-act="pip" aria-label="${L().askPip}">💬</button></div>`;
}
function rank() { const n = S.stars; return n < 40 ? 0 : n < 150 ? 1 : 2; }

let setupStep = 1, setupName = "", editing = false, adding = false;
const hasNamed = () => P.ids.some(id => (id === P.cur ? S : readProfile(id)).name);
function keepName() { const e = $("#nm"); if (e) setupName = e.value; }
function viewSetup() {
  if (setupStep === 1) app.innerHTML = `<h1 style="font-size:1.45rem;margin:.2em 0">${L().title}</h1>${mascot("3.4rem")}<div style="text-align:center">
  <p><button class="btn ${S.lang === "en" ? "green" : "ghost"}" style="font-size:1rem;min-height:44px;padding:8px 18px" data-lang="en">English</button> <button class="btn ${S.lang === "si" ? "green" : "ghost"}" style="font-size:1rem;min-height:44px;padding:8px 18px" data-lang="si">සිංහල</button></p>
  ${editing || adding || guest ? `${adding ? `<h2 style="margin:.4em 0">👶 ${L().addKid}</h2>` : guest ? `<h2 style="margin:.4em 0">🎈 ${L().playGuest}</h2>` : ""}<h2>${L().whatName}</h2><input id="nm" type="text" maxlength="14" autocomplete="off"><h2>${L().pickFriend}</h2>
  <div class="avatars">${AVATARS.map(a => `<button data-av="${a}" class="${a === S.avatar ? "sel" : ""}">${a}</button>`).join("")}</div>` : `<h2 style="margin:.6em 0">${L().welcomeLine}</h2>`}
  <div class="sticky-cta">${editing ? `<button class="btn ghost" data-act="editcancel">${L().cancel}</button> <button class="btn orange" data-act="editsave">${L().save} ✔</button>` : guest ? `<button class="btn purple" data-act="guestgo">▶ ${L().play}</button> <button class="btn ghost" data-act="guestback" style="font-size:1rem;min-height:46px">${L().cancel}</button>` : adding ? `<button class="btn orange" data-act="next">${L().next} ➜</button>` : `<div class="bigacts"><button class="btn green" data-act="login">🔑 ${L().logIn}</button>${getParent() ? "" : `<button class="btn orange" data-act="mkparent">👪 ${L().parentCreate}</button>`}<button class="btn purple" data-act="guest">🎈 ${L().playGuest}</button></div>`}</div></div><small class="build">v${BUILD}</small>`;
  else app.innerHTML = `<h1 style="font-size:1.45rem;margin:.2em 0">${L().title}</h1>${mascot("3.4rem")}<div style="text-align:center"><h2>${L().stage}</h2>
  <div style="display:grid;gap:10px;max-width:420px;margin:0 auto">${L().stages.map((n, i) => `<button class="btn ${i === S.stage ? "green" : "ghost"}" style="font-size:1.05rem;min-height:54px;padding:8px 16px" data-stage="${i}">${n}</button>`).join("")}</div>
  <small>${L().stageHelp}</small><div class="sticky-cta"><button class="btn ghost" data-act="back" aria-label="back">⬅</button> <button class="btn orange" data-act="start">${L().letsGo} 🚀</button></div></div><small class="build">v${BUILD}</small>`;
  const e = $("#nm"); if (e) e.value = setupName;
}
function topicLabel(t) { return (L().topics || I18N.en.topics)[t] || t; }
function topicStats() { return Object.entries(S.stats || {}).map(([key, v]) => { const [k, t] = key.split("|"); return { k, t, a: v.a, f: v.f, w: v.w, s: v.s, bad: (v.w + 2 * v.s) / v.a, acc: v.f / v.a }; }).filter(x => x.a >= 4); }
const weakest = () => topicStats().filter(x => x.bad >= .4 && x.acc < .7).sort((x, y) => y.bad - x.bad);
const strongest = () => topicStats().filter(x => x.acc >= .75).sort((x, y) => y.acc - x.acc || y.a - x.a);
const GOAL = 3;
function goalCount() { return S.goalDay === today() ? S.goalCount : 0; }
function viewHome() {
  touchDay();
  const claimed = S.dailyDay === today(), gc = Math.min(goalCount(), GOAL), last = SUBJECTS.find(x => x[0] === S.last), weak = weakest()[0];
  app.innerHTML = `${topbar(false)}
  <div class="homehead"><div class="hero"><span class="cloud c1">☁️</span><span class="cloud c2">☁️</span>${mascot("6rem")}
    <div class="bubble">${L().hello(S.name || "")}<br><small>${L().levelName[rank()]}</small></div></div>
  <div class="hside"><div class="hrow"><div class="goal"><b class="gtitle">🎯 ${L().goalTitle}</b><div class="gstars" aria-hidden="true">${Array.from({ length: GOAL }, (_, i) => `<span class="${i < gc ? "on" : ""}">⭐</span>`).join("")}</div><small>${L().goalText(gc, GOAL)} ${gc >= GOAL ? "🎉" : ""}</small></div>${claimed ? "" : `<button class="giftbtn" data-act="daily" aria-label="${L().daily}"><span class="gem">🎁</span><span>${L().daily}</span></button>`}</div>
  <div class="cta">${last ? `<button class="btn green" data-play="${last[0]}">▶ ${L().cont}: ${last[2]} ${L()[last[0]]}</button>` : ""}${weak ? `<button class="btn" data-focus="${weak.k}|${weak.t}">🎯 ${L().practice}: ${topicLabel(weak.t)}</button>` : ""}</div></div></div>
  <div class="homebody"><div class="map">${SUBJECTS.map(([k, cls, em]) => `<button class="island ${cls}" data-play="${k}"><span class="em">${em}</span>${L()[k]}
    <span class="lvbadge">${L().lvl} ${S.lvl[k]} · ${L().levelLabels[S.lvl[k] - 1].split("·").pop().trim()}</span>
    <span class="seg">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= S.lvl[k] ? "on" : ""}"></i>`).join("")}</span></button>`).join("")}${cqIslands()}</div>
  <p style="text-align:center"><button class="btn ghost" data-act="stickers">🎟️ ${L().stickers} ${S.stickers.length}/${STICKERS.length}</button> <button class="btn ghost" data-act="shop">🛍️ ${L().shop}</button> <button class="btn ghost" data-act="players">👥 ${L().players}</button></p></div>`;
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
    return `<button class="mcard${open ? " open" : ""}${R.done.has(c.p) ? " ok" : ""}" data-card="${i}" ${open && f.length > 5 ? `style="font-size:${f.length > 8 ? 1 : 1.3}rem"` : ""}>${open ? f : "❓"}</button>`; }).join("");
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
// ---------- Tracing (letters, numbers, shapes, words) ----------
const TS = 400, CELL = 5, BRUSH = 14;
function traceItems(level) {
  const T = x => ({ type: "text", v: x }), digits = "0123456789".split(""), up = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), low = "abcdefghijklmnopqrstuvwxyz".split("");
  const pool = level <= 1 ? ["circle", "square", "triangle", "star"].map(n => ({ type: "shape", v: n })).concat("12345".split("").map(T))
    : level === 2 ? digits.map(T) : level === 3 ? up.map(T) : level === 4 ? low.map(T) : WORDS.map(w => w[1]).filter(w => w.length <= 5).map(T);
  return shuffle(pool).slice(0, 3);
}
function shapePath(c, n) {
  c.beginPath();
  if (n === "circle") c.arc(200, 200, 120, 0, 7);
  else if (n === "square") c.rect(95, 95, 210, 210);
  else if (n === "triangle") { c.moveTo(200, 75); c.lineTo(325, 310); c.lineTo(75, 310); c.closePath(); }
  else for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 60 : 135; c[i ? "lineTo" : "moveTo"](200 + r * Math.cos(a), 205 + r * Math.sin(a)); } if (n === "star") c.closePath();
}
function drawGuide(c, it, color) {
  c.lineJoin = "round"; c.lineCap = "round";
  if (it.type === "shape") { shapePath(c, it.v); c.lineWidth = 34; c.strokeStyle = color; c.stroke(); return; }
  const size = it.v.length > 1 ? Math.min(230, 370 / (it.v.length * .6)) : 320;
  c.font = `900 ${size}px "Baloo 2","Comic Sans MS","Arial Rounded MT Bold",Arial,sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
  c.lineWidth = 10; c.strokeStyle = color; c.fillStyle = color; c.strokeText(it.v, 200, 215); c.fillText(it.v, 200, 215);
}
function startTrace() { R = { k: "trace", items: traceItems(S.lvl.trace), i: 0, done: 0, stars: 0, ok: 0 }; viewTrace(); }
function viewTrace() {
  const it = R.items[R.i];
  app.innerHTML = `${topbar(true)}<h2>✏️ ${L().trace} ${R.i + 1}/${R.items.length}</h2><div class="bubble">${L().traceHelp}</div>
  <div class="tracewrap"><canvas id="tc" width="${TS}" height="${TS}"></canvas></div><div class="bar" style="margin:10px 0"><i id="tp" style="width:0"></i></div>
  <p style="text-align:center"><button class="btn ghost" data-act="tclear">↺ ${L().clear}</button> <button class="btn ghost" data-act="tskip">${L().skip} ➜</button></p>`;
  initTrace(it); if (it.type === "text") say(it.v, "en-US");
}
function initTrace(it) {
  const cv = $("#tc"), c = cv.getContext("2d"), m = document.createElement("canvas"); m.width = m.height = TS; const mc = m.getContext("2d");
  drawGuide(mc, it, "#000"); const md = mc.getImageData(0, 0, TS, TS).data, N = TS / CELL, grid = new Uint8Array(N * N); let total = 0;
  for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) if (md[((gy * CELL + 2) * TS + gx * CELL + 2) * 4 + 3] > 128) { grid[gy * N + gx] = 1; total++; }
  const T = R.trace = { c, cv, grid, total, cov: 0, N, down: false, last: null, done: false, need: it.type === "text" && it.v.length > 1 ? .7 : .8, it };
  const paint = () => { c.clearRect(0, 0, TS, TS); drawGuide(c, it, "#d9d9f2"); };
  T.paint = paint; paint();
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * TS / r.width, (e.clientY - r.top) * TS / r.height]; };
  const mark = (x, y) => { const r = BRUSH + 3, x0 = Math.max(0, Math.floor((x - r) / CELL)), x1 = Math.min(N - 1, Math.floor((x + r) / CELL)), y0 = Math.max(0, Math.floor((y - r) / CELL)), y1 = Math.min(N - 1, Math.floor((y + r) / CELL));
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) { const g = gy * N + gx; if (grid[g] === 1 && Math.hypot(gx * CELL + 2 - x, gy * CELL + 2 - y) <= r) { grid[g] = 2; T.cov++; } } };
  const seg = (x, y) => { if (T.done) return; c.strokeStyle = "#4d96ff"; c.lineWidth = BRUSH * 2; c.lineCap = c.lineJoin = "round"; c.beginPath(); const l = T.last || [x, y]; c.moveTo(l[0], l[1]); c.lineTo(x, y); c.stroke();
    const dx = x - l[0], dy = y - l[1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4)); for (let k = 1; k <= n; k++) mark(l[0] + dx * k / n, l[1] + dy * k / n); T.last = [x, y];
    const p = T.cov / T.total; $("#tp").style.width = Math.min(100, p / T.need * 100) + "%"; if (p >= T.need) traceDone(); };
  T.seg = seg;
  cv.addEventListener("pointerdown", e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} T.down = true; T.last = null; seg(...pos(e)); });
  cv.addEventListener("pointermove", e => { if (T.down) { e.preventDefault(); seg(...pos(e)); } });
  const up = () => { T.down = false; T.last = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("pointerleave", up);
}
function traceDone() {
  const T = R.trace; if (T.done) return; T.done = true; R.done++; sfx.good(); confetti(25); $("#tp").style.width = "100%";
  const f = $("#tc"); f.style.boxShadow = "0 0 0 6px #2ecc71"; setTimeout(nextTrace, 1000);
}
function nextTrace() {
  if (!R || R.k !== "trace") return; R.i++;
  if (R.i >= R.items.length) { const n = R.items.length; R.ok = Math.round(R.done / n * ROUND); R.stars = R.done * 3; return endRound(); }
  viewTrace();
}
function traceClear() { const T = R && R.trace; if (!T || T.done) return; T.grid.forEach((v, i) => { if (v === 2) T.grid[i] = 1; }); T.cov = 0; T.last = null; T.paint(); $("#tp").style.width = "0"; }
function newQuestion() { if (R.k === "custom") return customQuestion(); let q, n = 0; do { q = GEN[R.k](S.lvl[R.k], L(), S.lang); q.topic = topicOf(R.k, q, L()); } while (R.focus && q.topic !== R.focus && ++n < 40); return q; }
function startRound(k, focus) {
  if (typeof k === "string" && k.startsWith("cq:")) return startCustom(k.slice(3));
  if (k === "custom") { const cs = cqLoad().find(x => x.title === focus); return cs ? startCustom(cs.id) : viewHome(); }
  if (k === "memory") return startMemory();
  if (k === "spell") return startSpell(focus);
  if (k === "trace") return startTrace(); R = { k, i: 0, stars: 0, ok: 0, combo: 0, wrong: 0, q: null, focus: focus || "" }; R.q = newQuestion(); viewQuestion(); }
function viewQuestion() {
  const q = R.q;
  app.innerHTML = `${topbar(true)}<div class="bar" style="margin:12px 0"><i style="width:${R.i / ROUND * 100}%"></i></div>
  <div style="text-align:center;font-weight:700">${L().question(R.i + 1, ROUND)} ${R.combo > 1 ? "· " + L().combo(R.combo) : ""}</div>
  ${mascot("3.4rem")}
  <div class="qcard"><div class="qtext">${q.text}</div>${q.passage ? `<p style="font-size:1.25rem;text-align:left;background:#fff8dc;padding:10px;border-radius:14px">${q.passage}</p>` : ""}${q.big ? `<div class="qbig">${q.big}</div>` : ""}<button class="icon-btn" data-act="speak" aria-label="read">🔊</button></div>
  <div class="opts">${q.options.map((o, i) => `<button class="opt" data-opt="${i}" ${String(o).length > 11 ? `style="font-size:${String(o).length > 20 ? 1.1 : 1.5}rem"` : ""}>${o}</button>`).join("")}</div><div id="fb" class="bubble" style="visibility:hidden">.</div>`;
  say(q.say || q.text, q.lang);
}
const maxTries = q => Math.min(3, q.options.length - 1);
function record(q, firstTry, wrongs, skipped) {
  const key = R.k + "|" + (q.topic || R.k), st = S.stats[key] || (S.stats[key] = { a: 0, f: 0, w: 0, s: 0 });
  st.a++; if (firstTry) st.f++; st.w += wrongs; if (skipped) st.s++; save();
}
function answer(i, btn) {
  if (!R || R.locked || !R.q) return; const q = R.q, fb = $("#fb"); fb.style.visibility = "visible";
  if (i === q.answer) {
    R.locked = true; btn.classList.add("good"); sfx.good(); const gain = R.wrong === 0 ? 3 : 1; R.stars += gain; S.stars += gain; R.paid = (R.paid || 0) + gain;
    const pill = document.querySelector(".top .pill"); if (pill) { pill.textContent = "⭐ " + S.stars; pill.classList.remove("bump"); void pill.offsetWidth; pill.classList.add("bump"); }
    R.ok += R.wrong === 0 ? 1 : 0; R.combo = R.wrong === 0 ? R.combo + 1 : 0; record(q, R.wrong === 0, R.wrong, false);
    fb.textContent = (R.combo > 1 ? L().combo(R.combo) + " " : "") + pick(L().great) + " " + "⭐".repeat(gain); if (R.combo >= 3) confetti(20);
    say(pick(L().great)); animalFx(q); nextAfter(900);
  } else {
    btn.classList.add("bad"); sfx.bad(); R.wrong++; R.combo = 0;
    if (R.wrong >= maxTries(q)) { R.locked = true; fb.textContent = L().showAnswer; document.querySelectorAll(".opt")[q.answer].classList.add("good"); document.querySelectorAll(".opt").forEach(b => b.style.pointerEvents = "none"); record(q, false, R.wrong, true); nextAfter(1900); }
    else fb.textContent = pick(L().tryAgain);
  }
}
function nextAfter(ms) { setTimeout(() => { if (!R) return; R.i++; R.wrong = 0; R.locked = false; if (R.i >= ROUND) return endRound(); R.q = newQuestion(); viewQuestion(); }, ms); }
function endRound() {
  const k = R.k, acc = R.ok / ROUND; let up = false;
  S.done[k]++; S.ok[k] += R.ok; S.tot[k] += ROUND; S.last = k;
  if (S.goalDay !== today()) { S.goalDay = today(); S.goalCount = 0; S.goalPaid = false; } S.goalCount++;
  let goalMsg = ""; if (S.goalCount >= GOAL && !S.goalPaid) { S.goalPaid = true; S.stars += 5; goalMsg = `<div>🎯 ${L().goalDone}</div>`; }
  if (acc >= .8 && S.lvl[k] < MAXLVL) { S.lvl[k]++; up = true; } else if (acc < .4 && S.lvl[k] > 1) S.lvl[k]--;
  let bonus = R.stars; S.stars += bonus - (R.paid || 0);
  const free = STICKERS.filter(s => !S.stickers.includes(s)); let sticker = pick(free.length ? free : STICKERS), dup = !free.length;
  if (dup) { S.stars += 2; } else S.stickers.push(sticker);
  save(); sfx.win(); if (R.ok >= 3) setTimeout(sfx.cheer, 500); confetti(60);
  app.innerHTML = `${topbar(true)}<h1>${L().roundDone}</h1>${mascot("6rem")}<div class="bubble">${L().earned(bonus)}<div class="stars">${"⭐".repeat(Math.min(15, bonus))}</div>${up ? `<div>🆙 ${L().levelUp}</div>` : ""}${goalMsg}</div>
  <div class="qcard"><div>${dup ? L().dupSticker : L().newSticker}</div><div class="qbig">${sticker}</div></div>
  <p style="text-align:center"><button class="btn green" data-play="${R.play || k}">${L().again}</button> <button class="btn ghost" data-act="home">${L().home}</button></p>`;
  say(pick(L().great)); R = null;
}
function viewStickers() {
  app.innerHTML = `${topbar(true)}<h2>🎟️ ${L().stickerBook}</h2><div class="sticker-grid">${STICKERS.map(s => `<div class="sticker ${S.stickers.includes(s) ? "" : "locked"}">${S.stickers.includes(s) ? s : "❔"}</div>`).join("")}</div>`;
}
function viewShop() {
  app.innerHTML = `${topbar(true)}<h2>🛍️ ${L().shop}</h2>${mascot("4.5rem")}<div class="bubble">⭐ ${S.stars} · ${L().earnHow}</div><div class="shop">${SHOP.map(([h, p]) => {
    const own = S.hats.includes(h), on = S.hat === h;
    return `<div class="item"><div class="em">${h}</div>${own ? `<button data-wear="${h}" ${on ? "disabled" : ""}>${on ? L().wearing : L().wear}</button>` : `<button data-buy="${h}" ${S.stars < p ? "disabled" : ""}>⭐ ${p} ${S.stars < p ? "" : L().buy}</button>`}</div>`; }).join("")}</div>`;
}
function modal(html) { ov.innerHTML = `<div class="modal">${html}</div>`; ov.hidden = false; }
function closeModal() { ov.hidden = true; ov.innerHTML = ""; }
let lastGate = "";
function gateSum() { // grown-up check: varied sums, never the same one twice in a row
  let expr, v, n = 0;
  do {
    const a = rnd(6, 12), b = rnd(6, 12), c = rnd(3, 9), d = rnd(11, 49), e = rnd(11, 49);
    const kinds = [() => [`${a} × ${b}`, a * b], () => [`${a} × ${b} + ${c}`, a * b + c], () => [`(${c} + ${rnd(3, 9)}) × ${rnd(3, 6)}`, 0], () => [`${a} × ${b} − ${c}`, a * b - c], () => [`${d} + ${e} + ${a}`, d + e + a], () => [`${d + e} − ${d}`, e], () => [`${a + 20} × ${rnd(3, 5)}`, 0]];
    const k = pick(kinds)(); expr = k[0]; v = k[1]; if (!v) v = Function('"use strict";return (' + expr.replace(/×/g, "*") + ")")();
  } while (expr === lastGate && ++n < 20);
  lastGate = expr; return [expr, v];
}
const PARKEY = KEY + "-parent";
const getParent = () => { try { const o = JSON.parse(localStorage.getItem(PARKEY)); return o && /^\d{4}$/.test(o.pin) ? o : null; } catch (e) { return null; } };
function viewParentCreate() {
  closeModal(); app.innerHTML = `<h1 style="font-size:1.45rem;margin:.2em 0">${L().title}</h1><div style="text-align:center"><div style="font-size:3.5rem">👪</div><h2>${L().parentCreate}</h2><p><small>${L().parentHint}</small></p>
  <input id="pname" type="text" maxlength="20" autocomplete="off" placeholder="${L().parentName}"><p>${L().parentPin}</p>
  <input id="ppin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="1234" style="max-width:160px;text-align:center;letter-spacing:.4em;font-size:1.6rem"><p id="pmsg" style="min-height:1.4em;color:#c0392b"></p>
  <p><button class="btn orange" data-act="parentcreate" style="font-size:1.2rem">${L().parentMake} ✔</button> <button class="btn ghost" data-act="parentback" style="font-size:1rem;min-height:46px">${L().cancel}</button></p></div><small class="build">v${BUILD}</small>`;
}
function parentCreate() {
  const n = $("#pname").value.trim(), pin = $("#ppin").value;
  if (!n) { $("#pname").focus(); return; } if (!/^\d{4}$/.test(pin)) { $("#pmsg").textContent = L().parentPinBad; return; }
  localStorage.setItem(PARKEY, JSON.stringify({ name: n, pin, rc: rcGen() }));
  rcShow(() => { if (hasNamed()) { render(); viewPlayers(); } else { adding = true; setupStep = 1; setupName = ""; viewSetup(); } });
}
function viewParentLogin() {
  const pr = getParent(); if (!pr) { if (hasNamed()) viewPlayers(); else modal(`<div class="em">🔑</div><h2>${L().logIn}</h2><p>${L().noAccount}</p><p><button class="btn orange" data-act="mkparent">👪 ${L().parentCreate}</button> <button class="btn ghost" data-act="parentback">${L().cancel}</button></p>`); return; }
  closeModal(); app.innerHTML = `<h1 style="font-size:1.45rem;margin:.2em 0">${L().title}</h1><div style="text-align:center"><div style="font-size:3.5rem">👪</div><h2>${esc(pr.name)}</h2><p>${L().pinEnter}</p>
  <input id="pinin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" style="max-width:160px;text-align:center;letter-spacing:.4em;font-size:1.6rem"><p id="pinmsg" style="min-height:1.4em;color:#c0392b"></p>
  <p><button class="btn orange" data-act="parentok" style="font-size:1.2rem">OK ✔</button> <button class="linkbtn" data-act="rcforgot">${L().rcForgot}</button>  <button class="btn ghost" data-act="parentback" style="font-size:1rem;min-height:46px">${L().cancel}</button></p></div><small class="build">v${BUILD}</small>`;
  setTimeout(() => { const e = $("#pinin"); if (e) e.focus(); }, 100);
}
function parentOk() { const pr = getParent(); if (pr && $("#pinin").value === pr.pin) { render(); viewPlayers(); } else { $("#pinmsg").textContent = L().pinWrong; $("#pinin").value = ""; } }
function parents() {
  if (guest) { modal(`<div class="em">🔒</div><h2>${L().guestLocked}</h2><p>${L().guestLockedText}</p><p>${getParent() ? "" : `<button class="btn orange" data-act="mkparent">👪 ${L().parentCreate}</button> `}<button class="btn green" data-act="login">🔑 ${L().logIn}</button> <button class="btn ghost" data-act="close">${L().close}</button></p>`); return; }
  const pr = getParent();
  if (pr) { modal(`<h2>👪 ${esc(pr.name)}</h2><p>${L().pinEnter}</p><input id="gate" type="password" inputmode="numeric" maxlength="4" style="max-width:160px;text-align:center;letter-spacing:.4em;font-size:1.6rem"><p><button class="btn" data-act="gateok" data-v="${pr.pin}">${L().ok}</button> <button class="linkbtn" data-act="rcforgot">${L().rcForgot}</button> <button class="btn ghost" data-act="close">${L().close}</button></p>`); return; }
  const [expr, v] = gateSum();
  modal(`<h2>👪 ${L().gate}</h2><p>${L().gateQ2(expr)}</p><input id="gate" type="text" inputmode="numeric"><p><button class="btn" data-act="gateok" data-v="${v}">${L().ok}</button> <button class="btn ghost" data-act="close">${L().close}</button></p>`);
}
function panelInsights() {
  const row = x => `<tr><td>${topicLabel(x.t)} <small>(${L()[x.k]})</small></td><td>${Math.round(x.acc * 100)}% ${L().firstTry}</td><td>${x.a} ${L().asked}</td></tr>`;
  const w = weakest().slice(0, 3), g = strongest().slice(0, 2);
  if (!topicStats().length) return `<p><small>${L().noStats}</small></p>`;
  return `<h3 style="margin:.6em 0 .2em">🎯 ${L().weak}</h3>${w.length ? `<table>${w.map(row).join("")}</table>` : `<p><small>—</small></p>`}<h3 style="margin:.6em 0 .2em">💪 ${L().strong}</h3>${g.length ? `<table>${g.map(row).join("")}</table>` : `<p><small>—</small></p>`}`;
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function reportData() {
  const subj = ["math", "reading", "english", "science", "world", "logic"].map(k => { const asked = Object.entries(S.stats).filter(([key]) => key.startsWith(k + "|")).reduce((n, [, v]) => n + v.a, 0), f = Object.entries(S.stats).filter(([key]) => key.startsWith(k + "|")).reduce((n, [, v]) => n + v.f, 0);
    return { name: L()[k], lvl: S.lvl[k], lvlName: L().levelLabels[S.lvl[k] - 1], rounds: S.done[k], asked, pct: asked ? Math.round(f / asked * 100) : null }; });
  const fmt = x => ({ name: topicLabel(x.t), area: L()[x.k], pct: Math.round(x.acc * 100), asked: x.a });
  return { name: S.name, date: new Date().toLocaleDateString(S.lang === "si" ? "si-LK" : "en-GB", { year: "numeric", month: "long", day: "numeric" }), stage: L().stages[S.stage], stars: S.stars, streak: S.streak, rounds: ["math", "reading", "english", "science", "world", "logic", "memory", "trace"].reduce((n, k) => n + S.done[k], 0), subj, weak: weakest().slice(0, 5).map(fmt), strong: strongest().slice(0, 3).map(fmt) };
}
function reportHTML() {
  const d = reportData(), li = x => `<li><b>${esc(x.name)}</b> (${esc(x.area)}) — ${x.pct}% ${L().firstTry}, ${x.asked} ${L().asked}</li>`;
  return `<div class="rep"><h1>🦊 ${esc(L().title)}</h1><h2>${L().reportTitle}</h2>
  <table class="kv"><tr><td>${L().childLbl}</td><td><b>${esc(d.name)}</b></td><td>${L().dateLbl}</td><td>${esc(d.date)}</td></tr><tr><td>${L().stageLbl}</td><td colspan="3">${esc(d.stage)}</td></tr>
  <tr><td>${L().starsLbl}</td><td>${d.stars}</td><td>${L().streakLbl}</td><td>${d.streak}</td></tr><tr><td>${L().roundsLbl}</td><td colspan="3">${d.rounds}</td></tr></table>
  <table class="grid"><tr><th>${L().subjLbl}</th><th>${L().lvlLbl}</th><th>${L().ftLbl}</th><th>${L().qLbl}</th></tr>${d.subj.map(r => `<tr><td>${esc(r.name)}</td><td>L${r.lvl} · ${esc(r.lvlName)}</td><td>${r.pct === null ? "—" : r.pct + "%"}</td><td>${r.asked}</td></tr>`).join("")}</table>
  <h3>🎯 ${L().weak}</h3>${d.weak.length ? `<ul>${d.weak.map(li).join("")}</ul><p>${L().tipLine}</p>` : `<p>${L().noneYet}</p>`}
  <h3>💪 ${L().strong}</h3>${d.strong.length ? `<ul>${d.strong.map(li).join("")}</ul>` : `<p>${L().noneYet}</p>`}
  <p class="note">${L().reportNote}</p></div>`;
}
function reportText() {
  const d = reportData(), l = x => `- ${x.name} (${x.area}): ${x.pct}% ${L().firstTry}, ${x.asked} ${L().asked}`;
  return [`${L().title} — ${L().reportTitle}`, `${L().childLbl}: ${d.name} | ${L().dateLbl}: ${d.date}`, `${L().stageLbl}: ${d.stage}`, `${L().starsLbl}: ${d.stars} | ${L().streakLbl}: ${d.streak} | ${L().roundsLbl}: ${d.rounds}`, "",
    ...d.subj.map(r => `${r.name}: L${r.lvl} (${r.lvlName}), ${r.pct === null ? "—" : r.pct + "%"} ${L().firstTry}, ${r.asked} ${L().qLbl}`), "", `${L().weak}:`, ...(d.weak.length ? d.weak.map(l) : ["- " + L().noneYet]), `${L().strong}:`, ...(d.strong.length ? d.strong.map(l) : ["- " + L().noneYet]), "", L().reportNote].join("\n");
}
function showReport() {
  let pv = document.getElementById("printview"); if (!pv) { pv = document.createElement("div"); pv.id = "printview"; document.body.appendChild(pv); } pv.innerHTML = reportHTML();
  modal(`<div class="repwrap">${reportHTML()}</div><div class="repbtns"><button class="btn green" data-act="doprint">🖨️ ${L().printReport}</button><button class="btn" data-act="doshare">📤 ${L().shareReport}</button><button class="btn ghost" data-act="parentsback">${L().close}</button></div><p id="repmsg"><small></small></p>`);
}
async function shareReport() {
  const text = reportText(), msg = $("#repmsg small");
  try { if (navigator.share) { await navigator.share({ title: L().reportTitle, text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); if (msg) msg.textContent = L().copied; } catch (e) { if (msg) msg.textContent = text; }
}
const APP_URL = "https://nipuna05.github.io/KidLearningGame/";
function socialHTML() {
  const t = encodeURIComponent(L().shareMsg), u = encodeURIComponent(APP_URL);
  const links = [["WhatsApp", "#25d366", "💬", `https://wa.me/?text=${t}%20${u}`], ["Facebook", "#1877f2", "f", `https://www.facebook.com/sharer/sharer.php?u=${u}&quote=${t}`], ["X", "#111", "𝕏", `https://twitter.com/intent/tweet?text=${t}&url=${u}`],
    ["Telegram", "#229ed9", "✈", `https://t.me/share/url?url=${u}&text=${t}`], ["Email", "#ea4335", "✉", `mailto:?subject=${encodeURIComponent("Pip's Learning Adventure")}&body=${t}%20${u}`]];
  return `<h3>${L().shareApp}</h3><div class="soc">${links.map(([n, c, i, h]) => `<a href="${h}" target="_blank" rel="noopener" style="background:${c}" aria-label="${n}"><b>${i}</b><span>${n}</span></a>`).join("")}<button style="background:#7b61ff" data-act="shareapp" aria-label="${L().shareMore}"><b>📤</b><span>${L().shareMore}</span></button><button style="background:#555" data-act="copylink" aria-label="${L().copyLink}"><b>🔗</b><span>${L().copyLink}</span></button></div><small id="sharemsg"></small>`;
}
let ppTab = "p";
function parentPanel() {
  const rows = SUBJECTS.map(([k]) => `<tr><td>${L()[k]}</td><td title="${L().levelLabels[S.lvl[k] - 1]}">L${S.lvl[k]}</td><td>${S.tot[k] ? Math.round(S.ok[k] / S.tot[k] * 100) : 0}%</td><td>${S.done[k]}</td></tr>`).join("");
  const tog = (id, on, label, note) => `<label class="trow"><span>${label}${note ? `<small>${note}</small>` : ""}</span><input type="checkbox" id="${id}" ${on ? "checked" : ""}></label>`;
  const tabs = [["p", "📊", L().tabProgress], ["s", "⚙️", L().tabSettings], ["a", "🔊", L().tabSound], ["m", "🎁", L().tabMore]];
  modal(`<div class="pp" data-tab="${ppTab}"><div class="pphead"><h2>👪 ${L().parentArea}</h2><button class="icon-btn" data-act="close" aria-label="${L().close}">✕</button></div>
  <div class="ptabs">${tabs.map(([k, i, t]) => `<button class="ptab${k === ppTab ? " on" : ""}" data-ptab="${k}"><span>${i}</span>${t}</button>`).join("")}</div>
  <section class="psec" data-t="p"><h3>📊 ${L().progress}${P.ids.length > 1 || S.name ? ` · ${S.avatar} ${esc(S.name)}` : ""}</h3>${panelInsights()}<table><tr><th></th><th>Lvl</th><th>1st try</th><th>Rounds</th></tr>${rows}</table>
  <button class="btn green" data-act="report" style="font-size:1rem;min-height:48px;width:100%;margin-top:10px">🖨️ ${L().printReport}</button></section>
  <section class="psec" data-t="s"><h3>${L().lang}</h3><div class="prow"><button class="btn ${S.lang === "en" ? "green" : "ghost"}" data-lang="en" data-keep="1">EN</button><button class="btn ${S.lang === "si" ? "green" : "ghost"}" data-lang="si" data-keep="1">සිං</button></div>
  <h3>${L().stage}</h3><div class="prow">${L().stages.map((n, i) => `<button class="btn ${i === S.stage ? "green" : "ghost"}" data-stage="${i}" data-keep="1">${n}</button>`).join("")}</div>
  <small>${[1, 2, 3, 4, 5].map(i => `L${i} = ${L().levelLabels[i - 1]}`).join(" · ")}</small></section>
  <section class="psec" data-t="a"><h3>🔊 ${L().tabSound}</h3>${tog("snd", S.sound, L().sound)}<div class="trow" style="display:block;cursor:default"><span>${L().soundStyle}</span><div class="prow" style="margin:8px 0 2px">${Object.keys(THEMES).map(k => `<button class="btn ${(S.theme || "classic") === k ? "green" : "ghost"}" data-theme="${k}">${L()["th_" + k]}</button>`).join("")}</div></div>${tog("fun", S.fun !== false, L().funSounds)}${tog("vc", S.voice, L().voice)}${S.voice ? voicePickerHTML() : ""}${window.PIP_CHAT_URL ? tog("chat", S.chat, L().chatOpt, L().chatWarn) : ""}${tog("mic", S.mic, L().micOpt, L().micNote)}</section>
  ${getParent() ? `<section class="psec" data-t="s"><button class="btn ghost" data-act="rcview" style="width:100%;font-size:1.05rem;min-height:50px">🧾 ${L().rcView}</button></section>` : ""}
  ${guest ? "" : `<section class="psec" data-t="s"><button class="btn ghost" data-act="pinset" style="width:100%;font-size:1.05rem;min-height:50px">🔒 ${L().pinTitle}${S.pin ? " ✔" : ""}</button></section>`}
  ${guest ? "" : `<section class="psec" data-t="m"><h3>💾 ${L().bkTitle}</h3><div class="prow"><button class="btn ghost" data-act="backup">⬇️ ${L().bkExport}</button><button class="btn ghost" data-act="restore">⬆️ ${L().bkRestore}</button></div><input type="file" id="bkfile" accept=".json,application/json" hidden><small>${L().bkHint}</small></section>`}
  <section class="psec" data-t="m"><button class="btn green" data-act="cqpanel" style="width:100%;font-size:1.05rem;min-height:50px">✏️ ${L().cqMine}</button><small style="display:block;margin-top:6px">${L().cqHint}</small></section>
  <section class="psec" data-t="m">${socialHTML()}</section>
  <section class="psec small" data-t="m"><small>${L().disclaimer}</small><small>${L().privacy} <a href="privacy.html" target="_blank" rel="noopener">${L().privacyLink}</a></small><small>v${BUILD} · <button class="linkbtn" data-act="whatsnew">${L().whatsNew}</button></small></section>
  <div class="prow pfoot"><button class="btn orange" data-act="reset" style="font-size:1rem;min-height:46px">${L().reset}</button>${P.ids.length > 1 ? `<button class="btn ghost" data-act="rmplayer" style="font-size:1rem;min-height:46px">${L().removePlayer}</button>` : ""}<button class="btn" data-act="close" style="font-size:1rem;min-height:46px">${L().close}</button></div></div>`);
}
// ---------- what's new (shown once after an update, never on a first install) ----------
const BUILD_KEY = KEY + "-build";
function whatsNewHTML(items) {
  return `<div class="pp"><div class="em">🎉</div><h2>${L().whatsNew}</h2><section class="psec">${items.map(e => `<ul style="margin:6px 0;padding-left:20px;text-align:left">${(S.lang === "si" ? e.si : e.en).map(x => `<li style="margin:6px 0">${x}</li>`).join("")}</ul>`).join("")}</section><p style="text-align:center"><button class="btn green" data-act="close">${L().ok}</button></p></div>`;
}
function checkWhatsNew() {
  let last = null; try { last = localStorage.getItem(BUILD_KEY); } catch (e) {}
  const fresh = !S.name && P.ids.length === 1 && last === null; // brand new install: nothing to announce
  try { localStorage.setItem(BUILD_KEY, BUILD); } catch (e) {}
  if (fresh || !S.name || typeof WHATSNEW === "undefined") return;
  const from = last === null ? 0 : +last, items = WHATSNEW.filter(e => e.b > from && e.b <= +BUILD).slice(0, 3);
  if (items.length) modal(whatsNewHTML(items));
}
function openProfile(id, skipSave, fresh) {
  if (!skipSave) save(); const lang = S.lang; guest = false; adding = !!fresh; P.cur = id; saveP(); S = fresh ? Object.assign(defaults(), { lang }) : readProfile(id);
  document.documentElement.lang = S.lang; R = null; setupStep = 1; setupName = ""; editing = false; closeModal(); render();
}
function startGuest() { // step 1: switch to an empty, unsaved guest, then ask for a name and friend
  save(); const lang = S.lang; guest = true; S = Object.assign(defaults(), { lang }); setupName = ""; adding = false; editing = false;
  document.documentElement.lang = S.lang; R = null; closeModal(); render();
}
function guestGo() { keepName(); S.name = setupName.trim() || L().guest; setupName = ""; render(); }
function guestBack() { openProfile(P.cur, true, false); }
let lockId = "";
function viewLock(id) {
  lockId = id; const s = id === P.cur ? S : readProfile(id);
  closeModal(); app.innerHTML = `<h1 style="font-size:1.45rem;margin:.2em 0">${L().title}</h1><div style="text-align:center"><div style="font-size:4rem">${s.avatar}</div><h2>${esc(s.name)}</h2><p>${L().pinEnter}</p>
  <input id="pinin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" style="max-width:160px;text-align:center;letter-spacing:.4em;font-size:1.6rem"><p id="pinmsg" style="min-height:1.4em;color:#c0392b"></p>
  <p><button class="btn orange" data-act="pinok" style="font-size:1.2rem">OK ✔</button> <button class="linkbtn" data-act="kidforgot">${L().rcForgot}</button></p><p><button class="btn ghost" data-act="players" style="font-size:1rem;min-height:46px">👥 ${L().otherPlayer}</button></p></div><small class="build">v${BUILD}</small>`;
  setTimeout(() => { const e = $("#pinin"); if (e) e.focus(); }, 100);
}
function pinOk() {
  const v = ($("#pinin") || {}).value || "", s = lockId === P.cur ? S : readProfile(lockId);
  if (v === s.pin) openProfile(lockId, true, false); else { $("#pinmsg").textContent = L().pinWrong; $("#pinin").value = ""; }
}
function pinPanel() {
  modal(`<h2>🔒 ${L().pinTitle}</h2><p>${L().pinSetHint}</p><input id="pinnew" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="1234" style="max-width:160px;text-align:center;letter-spacing:.4em;font-size:1.6rem">
  <p><button class="btn green" data-act="pinsave">${L().save} ✔</button> ${S.pin ? `<button class="btn orange" data-act="pinrm">${L().pinRemove}</button> ` : ""}<button class="btn ghost" data-act="parentpanel">${L().cancel}</button></p>`);
}
function viewPlayers() {
  const rows = P.ids.map(id => { const s = id === P.cur ? S : readProfile(id); return `<button class="btn ${id === P.cur && !guest ? "green" : "ghost"}" style="width:100%;margin:5px 0;font-size:1.15rem;min-height:56px" data-player="${id}">${s.avatar} ${esc(s.name || "—")} · ⭐ ${s.stars}${s.pin ? " 🔒" : ""}</button>`; }).join("");
  modal(`<h2>👥 ${L().players}</h2>${rows}<p><button class="btn orange" data-act="addplayer" style="font-size:1.1rem">➕ ${L().addPlayer}</button> <button class="btn ghost" data-act="editname" style="font-size:1.1rem">✏️ ${L().editName}</button></p><p><button class="btn ghost" data-act="guest" style="font-size:1.1rem">🎈 ${L().playGuest}</button><br><small>${L().guestNote}</small></p><p><button class="btn ghost" data-act="close" style="font-size:1rem;min-height:46px">${L().close}</button></p>`);
}
function render() { if (!S.name || editing) viewSetup(); else { viewHome(); if (guest) app.insertAdjacentHTML("afterbegin", `<div class="guestbar">🎈 ${L().guestNote}</div>`); } }

// ---------- events ----------
document.addEventListener("click", e => {
  const t = e.target.closest("button, input"); if (!t) return; if (t.tagName === "BUTTON") sfx.tap();
  const d = t.dataset;
  if (d.av) { keepName(); S.avatar = d.av; save(); viewSetup(); }
  else if (d.lang) { S.lang = d.lang; document.documentElement.lang = d.lang; save(); if (d.keep) { parentPanel(); } else { keepName(); render(); } }
  else if (d.stage !== undefined) { S.stage = +d.stage; KEYS.forEach(k => S.lvl[k] = S.stage + 1); save(); if (d.keep) parentPanel(); else viewSetup(); }
  else if (d.player) { if (readProfile(d.player).pin && (guest || d.player !== P.cur)) viewLock(d.player); else if (d.player !== P.cur || guest) openProfile(d.player); else closeModal(); }
  else if (d.ptab) { ppTab = d.ptab; const pp = $(".pp"); if (pp) { pp.dataset.tab = ppTab; pp.querySelectorAll(".ptab").forEach(b => b.classList.toggle("on", b.dataset.ptab === ppTab)); pp.scrollTop = 0; const m = $(".modal"); if (m) m.scrollTop = 0; } }
  else if (d.vg) { S.vgender = d.vg === "auto" ? "" : d.vg; S.vname = ""; save(); parentPanel(); say(L().vSample); }
  else if (d.theme) { S.theme = d.theme; save(); parentPanel(); sfx.good(); }
  else if (d.pipq) pipAsk(d.pipq);
  else if (d.focus) { closeModal(); const [k, t] = d.focus.split("|"); startRound(k, t); }
  else if (d.play) startRound(d.play);
  else if (d.opt !== undefined) answer(+d.opt, t);
  else if (d.card !== undefined) flipCard(+d.card);
  else if (d.sl !== undefined) spellTap(+d.sl);
  else if (d.buy) { const p = SHOP.find(x => x[0] === d.buy)[1]; if (S.stars >= p) { S.stars -= p; S.hats.push(d.buy); S.hat = d.buy; save(); confetti(20); sfx.win(); viewShop(); } }
  else if (d.wear) { S.hat = d.wear; save(); viewShop(); }
  else if (d.act) ({
    start() { keepName(); const v = setupName.trim(); if (!v) { setupStep = 1; viewSetup(); $("#nm").focus(); return; } S.name = v; save(); viewHome(); },
    next() { keepName(); if (!setupName.trim()) { $("#nm").focus(); return; } setupStep = 2; viewSetup(); }, back() { setupStep = 1; viewSetup(); },
    home() { R = null; viewHome(); }, tclear: traceClear, tskip: nextTrace, speak() { say(R && R.q ? (R.q.say || R.q.text) : "", R && R.q && R.q.lang); }, stickers: viewStickers, shop: viewShop, parents,
    daily() { const n = rnd(3, 8); S.stars += n; S.dailyDay = today(); save(); confetti(60); sfx.win(); modal(`<div class="em">🎁</div><h2>${L().dailyGot(n)}</h2><p>${L().dailyDone}</p><button class="btn green" data-act="close">${L().ok}</button>`); },
    report: showReport, doprint() { window.print(); }, doshare: shareReport, parentsback() { parentPanel(); },
    shareapp() { const d = { title: "Pip's Learning Adventure", text: L().shareMsg, url: APP_URL }; if (navigator.share) navigator.share(d).catch(() => {}); else this.copylink(); },
    copylink() { const m = $("#sharemsg"), ok = () => { if (m) m.textContent = L().copied; }; try { navigator.clipboard.writeText(APP_URL).then(ok, () => { if (m) m.textContent = APP_URL; }); } catch (e) { if (m) m.textContent = APP_URL; } },
    spellsay: spellSay, spellundo: spellUndo, spellclear: spellClear,
    editname() { closeModal(); R = null; editing = true; setupStep = 1; setupName = S.name; viewSetup(); },
    editsave() { keepName(); const v = setupName.trim(); if (!v) { $("#nm").focus(); return; } S.name = v; editing = false; save(); viewHome(); },
    editcancel() { editing = false; viewHome(); },
    parentcreate: parentCreate, parentok: parentOk, parentback() { if (guest && !S.name) guest = false; closeModal(); render(); }, login: viewParentLogin, mkparent: viewParentCreate,
    rcdone: rcDone, rcforgot: rcForgot, rcreset: rcReset, rcview() { rcShow(parentPanel); }, kidforgot: kidForgot, kidreset() { kidReset(d.v); }, backup: bkExport, restore: bkPick,
    guest: startGuest, guestgo: guestGo, guestback: guestBack, pinok: pinOk, pinset: pinPanel, parentpanel: parentPanel,
    pinsave() { const v = ($("#pinnew") || {}).value || ""; if (!/^\d{4}$/.test(v)) { $("#pinnew").focus(); return; } S.pin = v; save(); parentPanel(); },
    pinrm() { S.pin = ""; save(); parentPanel(); },
    cqpanel: cqPanel, cqnew() { cqEdit(); }, cqedit() { cqEdit(d.id); }, cqdel() { cqDelete(d.id); }, cqcancel() { QE = null; cqPanel(); },
    cqicon() { cqSync(); QE.icon = d.icon; cqEditor(); }, cqdelq() { cqSync(); QE.qs.splice(+d.i, 1); cqEditor(); }, cqaddq: cqAdd, cqbulkadd: cqBulk, cqsave: cqDone,
    players: viewPlayers, whatsnew() { modal(whatsNewHTML(WHATSNEW.slice(0, 3))); },
    addplayer() { let n = 2; while (P.ids.includes("p" + n)) n++; if (P.ids.length >= 6) return; const id = "p" + n; P.ids.push(id); openProfile(id, false, true); },
    rmplayer() { if (P.ids.length > 1 && confirm(L().removeSure)) { const old = P.cur; localStorage.removeItem(pkey(old)); P.ids = P.ids.filter(x => x !== old); openProfile(P.ids[0], true); } },
    vtest() { say(L().vSample); }, pipsend: pipSend, pip: pipOpen, pipmic: pipMic, pipclose() { try { if (pipRec) pipRec.abort(); } catch (e) {} if (window.speechSynthesis) speechSynthesis.cancel(); closeModal(); },
    close() { closeModal(); if (!R) viewHome(); },
    gateok() { if ($("#gate").value.trim() === d.v) parentPanel(); else { $("#gate").value = ""; $("#gate").placeholder = L().wrong; } },
    reset() { if (confirm(L().resetSure)) { const lang = S.lang; S = Object.assign(defaults(), { lang }); localStorage.removeItem(SEEN_KEY); Object.keys(SEEN).forEach(k => SEEN[k].length = 0); save(); closeModal(); setupStep = 1; setupName = ""; render(); } }
  })[d.act]?.();
});
document.addEventListener("focusin", e => { if (e.target.matches("input[type=text]")) setTimeout(() => e.target.scrollIntoView({ block: "center", behavior: "smooth" }), 350); });
document.addEventListener("change", e => { if (e.target.id === "bkfile") { bkRestore(e.target.files[0]); return; } if (e.target.id === "vsel") { S.vname = e.target.value; save(); say(L().vSample); return; } if (e.target.id === "snd") S.sound = e.target.checked; if (e.target.id === "vc") S.voice = e.target.checked; if (e.target.id === "mic") S.mic = e.target.checked; if (e.target.id === "fun") S.fun = e.target.checked; if (e.target.id === "chat") S.chat = e.target.checked; save(); });
setInterval(() => { if (!breakShown && Date.now() - playStart > BREAK_MS) { breakShown = true; modal(`<div class="em">🤸</div><h2>${L().breakTitle}</h2><p>${L().breakText}</p><button class="btn green" data-act="close">${L().ok}</button>`); setTimeout(() => { playStart = Date.now(); breakShown = false; }, 1000); } }, 30000);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  // keep the app fresh: look for a new version on load and whenever the tab comes back, and reload once when a new version takes over (only when not mid-round)
  const hadSW = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (!hadSW || reloaded) return; reloaded = true; if (!R && !guest) location.reload(); else window.__pipUpdate = true; });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
    const chk = () => { try { reg.update(); } catch (e) {} };
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { chk(); if (window.__pipUpdate && !R) location.reload(); } });
    setInterval(chk, 15 * 60 * 1000);
  }).catch(() => {});
}
document.documentElement.lang = S.lang; if (S.pin && S.name) viewLock(P.cur); else { render(); checkWhatsNew(); }
