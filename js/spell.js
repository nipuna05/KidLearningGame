// Spelling Bee: Pip says the word, the child taps letters to build it. Phonics: each tapped letter is spoken.
const SBEE = [
  [1, [["🐱","cat"],["🐶","dog"],["☀️","sun"],["🚌","bus"],["🎩","hat"],["🐷","pig"],["🥤","cup"],["🛏️","bed"],["🐜","ant"],["🦊","fox"]]],
  [2, [["🐟","fish"],["🐸","frog"],["🥛","milk"],["🌳","tree"],["⭐","star"],["🌙","moon"],["🦆","duck"],["⚽","ball"],["🍚","rice"],["🐻","bear"]]],
  [3, [["🍎","apple"],["🍞","bread"],["✈️","plane"],["🏠","house"],["🐴","horse"],["🐭","mouse"],["🕐","clock"],["🐍","snake"],["🐋","whale"],["🍇","grape"]]],
  [4, [["🏫","school"],["🍌","banana"],["🌸","flower"],["🪟","window"],["🍊","orange"],["✏️","pencil"],["🌈","rainbow"],["🚲","bicycle"],["🐢","turtle"],["🥕","carrot"]]],
  [5, [["🐘","elephant"],["☂️","umbrella"],["🦋","butterfly"],["🥦","broccoli"],["⛰️","mountain"],["📚","library"],["🍓","strawberry"],["🦒","giraffe"],["🚀","rocket"],["🐬","dolphin"]]]
];
function spellWords(lvl) {
  const pool = SBEE.filter(x => x[0] === lvl || x[0] === lvl - 1).flatMap(x => x[1]);
  return shuffle(pool).slice(0, ROUND);
}
function startSpell(focus) {
  R = { k: "spell", i: 0, stars: 0, ok: 0, paid: 0, wrong: 0, locked: false, words: spellWords(S.lvl.spell), cur: null, focus: focus || "" };
  spellNext();
}
function spellNext() {
  const [emoji, word] = R.words[R.i], extra = S.lvl.spell <= 1 ? 0 : S.lvl.spell <= 3 ? 2 : 3, abc = "abcdefghijklmnopqrstuvwxyz".split("").filter(c => !word.includes(c));
  R.wrong = 0; R.locked = false;
  R.cur = { emoji, word, slots: [], tray: shuffle(word.split("").concat(shuffle(abc).slice(0, extra))).map(ch => ({ ch, used: false })) };
  app.innerHTML = `${topbar(true)}<div class="bar" style="margin:12px 0"><i style="width:${R.i / ROUND * 100}%"></i></div>
  <div style="text-align:center;font-weight:700">${L().question(R.i + 1, ROUND)}</div>${mascot("3.4rem")}
  <div class="qcard"><div class="qtext">${L().spellHelp}</div><div class="qbig">${emoji}</div><button class="icon-btn" data-act="spellsay" aria-label="read">🔊</button></div>
  <div id="slots" class="slots"></div><div id="tray" class="tray"></div>
  <p style="text-align:center"><button class="btn ghost" data-act="spellundo" style="font-size:1rem;min-height:46px">↩ ${L().undo}</button> <button class="btn ghost" data-act="spellclear" style="font-size:1rem;min-height:46px">✕ ${L().clear}</button></p><div id="fb" class="bubble" style="visibility:hidden">.</div>`;
  paintSpell(); say(word, "en-US");
}
function paintSpell(cls) {
  const c = R.cur; $("#slots").className = "slots" + (cls ? " " + cls : "");
  $("#slots").innerHTML = c.word.split("").map((_, i) => `<span class="slot">${c.slots[i] !== undefined ? c.tray[c.slots[i]].ch : ""}</span>`).join("");
  $("#tray").innerHTML = c.tray.map((t, i) => `<button class="lt${t.used ? " used" : ""}" data-sl="${i}" aria-label="${t.ch}">${t.ch}</button>`).join("");
}
function spellTap(i) {
  if (!R || R.k !== "spell" || R.locked) return; const c = R.cur, t = c.tray[i]; if (!t || t.used || c.slots.length >= c.word.length) return;
  t.used = true; c.slots.push(i); sfx.tap(); say(t.ch, "en-US"); paintSpell();
  if (c.slots.length === c.word.length) spellCheck();
}
function spellUndo() { if (!R || R.k !== "spell" || R.locked) return; const c = R.cur, i = c.slots.pop(); if (i !== undefined) c.tray[i].used = false; paintSpell(); }
function spellClear() { if (!R || R.k !== "spell" || R.locked) return; R.cur.slots = []; R.cur.tray.forEach(t => t.used = false); paintSpell(); }
function spellCheck() {
  const c = R.cur, got = c.slots.map(i => c.tray[i].ch).join(""), fb = $("#fb"); fb.style.visibility = "visible"; R.locked = true;
  const q = { topic: "spelling" };
  if (got === c.word) {
    sfx.good(); const gain = R.wrong === 0 ? 3 : 1; R.stars += gain; S.stars += gain; R.paid += gain; R.ok += R.wrong === 0 ? 1 : 0; record(q, R.wrong === 0, R.wrong, false);
    const pill = document.querySelector(".top .pill"); if (pill) { pill.textContent = "⭐ " + S.stars; pill.classList.remove("bump"); void pill.offsetWidth; pill.classList.add("bump"); }
    paintSpell("ok"); fb.textContent = pick(L().great) + " " + "⭐".repeat(gain); say(c.word, "en-US"); setTimeout(spellAdvance, 1300);
  } else {
    sfx.bad(); R.wrong++; paintSpell("bad");
    if (R.wrong >= 3) { record(q, false, R.wrong, true); fb.textContent = L().showAnswer; setTimeout(() => { $("#slots").className = "slots ok"; $("#slots").innerHTML = c.word.split("").map(ch => `<span class="slot">${ch}</span>`).join(""); say(c.word.split("").join(", ") + ". " + c.word, "en-US"); }, 600); setTimeout(spellAdvance, 3200); }
    else { fb.textContent = pick(L().tryAgain); setTimeout(() => { if (R && R.k === "spell") { R.locked = false; spellClear(); } }, 800); }
  }
}
function spellAdvance() { if (!R || R.k !== "spell") return; R.i++; if (R.i >= ROUND) return endRound(); spellNext(); }
function spellSay() { if (R && R.k === "spell") say(R.cur.word, "en-US"); }
function spellHint() { // Pip: make the next correct letter glow
  const c = R.cur, need = c.word[c.slots.length]; if (R.locked || !need) return L().chatFail;
  const btn = [...document.querySelectorAll(".lt")].find((b, i) => !c.tray[i].used && c.tray[i].ch === need); if (btn) btn.classList.add("glow");
  return null;
}
