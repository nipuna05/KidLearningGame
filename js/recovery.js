// PIN recovery (recovery code + grown-up reset of a player PIN) and backup / restore of everything saved on this device.
// Loaded before app.js; only uses app.js helpers when the functions are called.
let rcAfter = null;
const RC_ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function rcGen() { const a = new Uint32Array(8); crypto.getRandomValues(a); let s = ""; a.forEach(n => { s += RC_ALPHA[n % RC_ALPHA.length]; }); return s.slice(0, 4) + "-" + s.slice(4); }
const rcNorm = t => String(t || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
function rcEnsure() { const pr = getParent(); if (!pr) return ""; if (!pr.rc) { pr.rc = rcGen(); localStorage.setItem(PARKEY, JSON.stringify(pr)); } return pr.rc; }
function rcShow(after) {
  rcAfter = after || null;
  modal(`<div class="em">🧾</div><h2>${L().rcTitle}</h2><p>${L().rcText}</p><p class="rccode">${rcEnsure()}</p><p><button class="btn green" data-act="rcdone">${L().rcSaved}</button></p>`);
}
function rcDone() { closeModal(); const f = rcAfter; rcAfter = null; if (f) f(); }
function rcForgot() {
  const pr = getParent(); if (!pr) return;
  if (!pr.rc) { modal(`<h2>🔑 ${L().rcForgot}</h2><p>${L().rcNone}</p><p><button class="btn ghost" data-act="close">${L().close}</button></p>`); return; }
  modal(`<h2>🔑 ${L().rcForgot}</h2><p>${L().rcEnter}</p><input id="rcin" type="text" autocomplete="off" maxlength="9" placeholder="XXXX-XXXX" style="text-align:center;letter-spacing:.1em"><p>${L().rcNew}</p>
  <input id="rcpin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" style="max-width:160px;text-align:center;letter-spacing:.4em;font-size:1.6rem"><p id="rcmsg" style="min-height:1.4em;color:#c0392b"></p>
  <p><button class="btn green" data-act="rcreset">${L().save} ✔</button> <button class="btn ghost" data-act="close">${L().cancel}</button></p>`);
}
function rcReset() {
  const pr = getParent(); if (!pr) return;
  if (rcNorm($("#rcin").value) !== rcNorm(pr.rc)) { $("#rcmsg").textContent = L().rcBad; return; }
  const v = $("#rcpin").value; if (!/^\d{4}$/.test(v)) { $("#rcmsg").textContent = L().parentPinBad; return; }
  pr.pin = v; localStorage.setItem(PARKEY, JSON.stringify(pr));
  modal(`<div class="em">✅</div><h2>${L().rcChanged}</h2><p><button class="btn green" data-act="rcdone">${L().ok}</button></p>`); rcAfter = () => { if ($("#pinin")) { $("#pinmsg").textContent = ""; $("#pinin").focus(); } };
}
function kidForgot() {
  const pr = getParent(); let note, v = "";
  if (pr) note = L().kidForgotParent; else { const g = gateSum(); note = L().gateQ2(g[0]); v = g[1]; }
  modal(`<h2>🔑 ${L().rcForgot}</h2><p>${note}</p><input id="kfp" type="${pr ? "password" : "text"}" inputmode="${pr ? "text" : "numeric"}" autocomplete="off" style="text-align:center"><p id="kfmsg" style="min-height:1.4em;color:#c0392b"></p>
  <p><button class="btn green" data-act="kidreset" data-v="${v}">${L().ok}</button> <button class="btn ghost" data-act="close">${L().cancel}</button></p>`);
}
function kidReset(v) {
  const pr = getParent(), val = $("#kfp").value.trim();
  const ok = pr ? (val === pr.pin || (pr.rc && rcNorm(val) === rcNorm(pr.rc))) : val === v;
  if (!ok) { $("#kfmsg").textContent = L().wrong; $("#kfp").value = ""; return; }
  if (lockId === P.cur) { S.pin = ""; save(); } else { const o = readProfile(lockId); o.pin = ""; localStorage.setItem(pkey(lockId), JSON.stringify(o)); }
  closeModal(); openProfile(lockId, true, false);
}
function bkExport() {
  const keys = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(KEY) && !k.endsWith("-build")) keys[k] = localStorage.getItem(k); }
  const blob = new Blob([JSON.stringify({ app: "pips-adventure", v: 1, at: today(), keys })], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "pips-backup-" + today() + ".json"; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
}
function bkPick() { const f = $("#bkfile"); if (f) f.click(); }
function bkRestore(file) {
  if (!file) return; const r = new FileReader();
  r.onload = () => {
    let o; try { o = JSON.parse(r.result); } catch (e) { o = null; }
    const ks = o && o.app === "pips-adventure" && o.keys && typeof o.keys === "object" ? Object.keys(o.keys) : null;
    if (!ks || !ks.length || ks.some(k => !k.startsWith(KEY) || typeof o.keys[k] !== "string")) { alert(L().bkBad); return; }
    if (!confirm(L().bkConfirm)) return;
    ks.forEach(k => localStorage.setItem(k, o.keys[k])); location.reload();
  };
  r.readAsText(file);
}
