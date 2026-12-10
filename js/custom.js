// "My quizzes": a grown-up writes multiple-choice quizzes (stored only on this device, shared by all players).
// Limits keep it simple and safe: 4 quizzes, 40 questions each, short texts, 2-4 answer options per question.
const cqKey = () => KEY + "-quizzes", CQ_MAX_SETS = 4, CQ_MAX_Q = 40, CQ_ICONS = ["🌟", "🐾", "🔤", "🔢", "🌍", "🎨", "🎵", "🍎", "⚽", "🏠"];
const cqClean = (t, n) => String(t || "").replace(/[|<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
function cqLoad() { try { const a = JSON.parse(localStorage.getItem(cqKey()) || "[]"); return Array.isArray(a) ? a.filter(s => s && s.id && Array.isArray(s.qs)) : []; } catch (e) { return []; } }
function cqSave(a) { try { localStorage.setItem(cqKey(), JSON.stringify(a)); } catch (e) {} }
const cqReady = s => s.qs.length >= 3;
function cqIslands() {
  if (typeof guest !== "undefined" && guest) return ""; // guests get the basic games only
  return cqLoad().filter(cqReady).map(s => `<button class="island i-custom" data-play="cq:${esc(s.id)}"><span class="em">${esc(s.icon)}</span>${esc(s.title)}<span class="lvbadge">${s.qs.length} ${L().cqCount}</span></button>`).join("");
}
// ---- playing
function startCustom(id) {
  const s = cqLoad().find(x => x.id === id); if (!s || !cqReady(s)) return viewHome();
  let pool = []; while (pool.length < ROUND) { const b = shuffle(s.qs); if (pool.length && b[0] === pool[pool.length - 1]) b.push(b.shift()); pool = pool.concat(b); }
  R = { k: "custom", play: "cq:" + id, title: s.title, items: pool.slice(0, ROUND), i: 0, stars: 0, ok: 0, combo: 0, wrong: 0, q: null, focus: "" };
  R.q = newQuestion(); viewQuestion();
}
function customQuestion() {
  const [text, correct, wrongs] = R.items[R.i], q = mc(text, "", correct, wrongs, text);
  q.topic = R.title; q.lang = /[\u0D80-\u0DFF]/.test(text) ? "si-LK" : "en-US"; return q;
}
// ---- editor
let QE = null;
function cqSync() { const t = document.getElementById("cqt"); if (t && QE) QE.title = cqClean(t.value, 24); }
function cqMsg(t) { const m = document.getElementById("cqmsg"); if (m) m.textContent = t; }
function cqPanel() {
  const a = cqLoad();
  modal(`<div class="pp"><div class="pphead"><h2>✏️ ${L().cqMine}</h2><button class="icon-btn" data-act="parentsback" aria-label="${L().close}">✕</button></div>
  <section class="psec">${a.length ? a.map(s => `<div class="cqrow"><span>${esc(s.icon)} <b>${esc(s.title || "—")}</b> <small>(${s.qs.length}${cqReady(s) ? "" : " · " + L().cqNeed})</small></span><button class="btn ghost" data-act="cqedit" data-id="${esc(s.id)}" aria-label="edit">✏️</button><button class="btn ghost" data-act="cqdel" data-id="${esc(s.id)}" aria-label="delete">🗑️</button></div>`).join("") : `<p>${L().cqEmpty}</p>`}</section>
  <p style="text-align:center">${a.length < CQ_MAX_SETS ? `<button class="btn green" data-act="cqnew">➕ ${L().cqNew}</button>` : `<small>${L().cqMax}</small>`}</p></div>`);
}
function cqEditor(msg) {
  const q = QE;
  modal(`<div class="pp"><div class="pphead"><h2>✏️ ${L().cqMine}</h2><button class="icon-btn" data-act="cqcancel" aria-label="${L().close}">✕</button></div>
  <section class="psec"><label>${L().cqTitle}<input id="cqt" type="text" maxlength="24" value="${esc(q.title)}" autocomplete="off"></label>
  <div class="prow">${CQ_ICONS.map(i => `<button class="btn ${i === q.icon ? "green" : "ghost"}" style="min-width:48px;padding:6px 10px" data-act="cqicon" data-icon="${i}">${i}</button>`).join("")}</div></section>
  <section class="psec"><h3>${q.qs.length} / ${CQ_MAX_Q}</h3>${q.qs.map((x, i) => `<div class="cqrow"><span>${esc(x[0])} → <b>${esc(x[1])}</b></span><button class="btn ghost" data-act="cqdelq" data-i="${i}" aria-label="remove">✕</button></div>`).join("")}</section>
  <section class="psec"><input id="cqq" type="text" maxlength="80" placeholder="${L().cqQ}" autocomplete="off"><input id="cqc" type="text" maxlength="30" placeholder="${L().cqCorrect}" autocomplete="off"><input id="cqw1" type="text" maxlength="30" placeholder="${L().cqWrong} 1" autocomplete="off"><input id="cqw2" type="text" maxlength="30" placeholder="${L().cqWrong} 2 (${L().cqOpt})" autocomplete="off"><input id="cqw3" type="text" maxlength="30" placeholder="${L().cqWrong} 3 (${L().cqOpt})" autocomplete="off">
  <button class="btn" data-act="cqaddq" style="width:100%;margin-top:6px;font-size:1rem;min-height:46px">➕ ${L().cqAdd}</button></section>
  <section class="psec"><small>${L().cqBulk}</small><textarea id="cqbulk" rows="4" placeholder="What is 2+2? | 4 | 3 | 5"></textarea><button class="btn ghost" data-act="cqbulkadd" style="font-size:1rem;min-height:44px">${L().cqBulkAdd}</button></section>
  <p id="cqmsg" role="status" style="min-height:1.4em;margin:6px 2px;font-weight:700">${msg || ""}</p>
  <div class="prow pfoot"><button class="btn ghost" data-act="cqcancel" style="font-size:1rem;min-height:46px">${L().cancel}</button><button class="btn green" data-act="cqsave" style="font-size:1rem;min-height:46px">✔ ${L().cqSave}</button></div></div>`);
}
function cqEdit(id) { const s = id && cqLoad().find(x => x.id === id); QE = s ? JSON.parse(JSON.stringify(s)) : { id: "q" + Date.now().toString(36), title: "", icon: "🌟", qs: [] }; cqEditor(); }
function cqAddOne(q, c, wrongs) {
  q = cqClean(q, 80); c = cqClean(c, 30); wrongs = [...new Set(wrongs.map(w => cqClean(w, 30)).filter(w => w && w !== c))].slice(0, 3);
  if (!q || !c || !wrongs.length) return false; if (QE.qs.length >= CQ_MAX_Q) return false; QE.qs.push([q, c, wrongs]); return true;
}
function cqAdd() {
  cqSync(); const v = id => (document.getElementById(id) || {}).value || "";
  if (!cqAddOne(v("cqq"), v("cqc"), [v("cqw1"), v("cqw2"), v("cqw3")])) return cqMsg(QE.qs.length >= CQ_MAX_Q ? L().cqMax : L().cqFill);
  cqEditor("✅ " + L().cqAdded(1)); const e = document.getElementById("cqq"); if (e) e.focus();
}
function cqBulk() {
  cqSync(); let ok = 0, bad = 0;
  String((document.getElementById("cqbulk") || {}).value || "").split(/\r?\n/).forEach(line => { if (!line.trim()) return; const f = line.split("|"); if (f.length >= 3 && cqAddOne(f[0], f[1], f.slice(2))) ok++; else bad++; });
  cqEditor((ok ? "✅ " + L().cqAdded(ok) : "") + (bad ? " ⚠️ " + L().cqSkipped(bad) : ""));
}
function cqDone() {
  cqSync(); if (!QE.title) return cqMsg(L().cqNeed); if (QE.qs.length < 3) return cqMsg(L().cqNeed);
  const a = cqLoad(), i = a.findIndex(x => x.id === QE.id); if (i >= 0) a[i] = QE; else a.push(QE); cqSave(a); QE = null; cqPanel();
}
function cqDelete(id) { if (!confirm(L().cqDelSure)) return; cqSave(cqLoad().filter(x => x.id !== id)); cqPanel(); }
