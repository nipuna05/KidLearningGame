// Question generators and banks. Each question: {text, big, options:[string], answer:index, say}
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function mc(text, big, correct, wrongs, say) {
  const opts = shuffle([correct, ...wrongs.filter((w, i) => wrongs.indexOf(w) === i && w !== correct)].slice(0, 4));
  if (!opts.includes(correct)) opts[0] = correct;
  const o = shuffle(opts);
  return { text, big, options: o, answer: o.indexOf(correct), say: say || text };
}
function near(n, lo, hi, k) { const s = new Set(); let g = 0; while (s.size < k && g++ < 50) { const v = n + rnd(-3, 3); if (v !== n && v >= lo && v <= hi) s.add(v); } return [...s]; }

// word bank: emoji, English, Sinhala, category
const WORDS = [
  ["🐶","dog","බල්ලා","animal"],["🐱","cat","පූසා","animal"],["🐘","elephant","අලියා","animal"],["🐄","cow","ගවයා","animal"],["🐟","fish","මාළුවා","animal"],["🐦","bird","කුරුල්ලා","animal"],
  ["🍎","apple","ඇපල්","food"],["🍌","banana","කෙසෙල්","food"],["🥚","egg","බිත්තරය","food"],["🥛","milk","කිරි","food"],["🍞","bread","පාන්","food"],["🍚","rice","බත්","food"],
  ["☀️","sun","ඉර","sky"],["🌙","moon","සඳ","sky"],["⭐","star","තරුව","sky"],["☁️","cloud","වලාකුළ","sky"],
  ["🌳","tree","ගස","thing"],["🌸","flower","මල","thing"],["🏠","house","ගෙදර","thing"],["📖","book","පොත","thing"],["⚽","ball","පන්දුව","thing"],["🚗","car","කාර් එක","thing"],["⛵","boat","බෝට්ටුව","thing"]
];
const CAT = { animal: ["an animal", "සතෙක්"], food: ["food", "කෑමක්"] };
const OPPS = [["hot","cold","උණුසුම්","සීතල"],["big","small","විශාල","කුඩා"],["up","down","උඩ","පහළ"],["day","night","දවල්","රෑ"],["happy","sad","සතුටු","දුක්"],["fast","slow","ඉක්මන්","සෙමින්"],["open","close","ඇරීම","වැසීම"],["full","empty","පිරුණු","හිස්"]];
const SCI = [
  // level, en q, si q, big, en correct, si correct, en wrongs, si wrongs
  [1,"What do plants need to grow?","පැළයක් වැවීමට අවශ්‍ය කුමක්ද?","🌱","Water and sun","වතුර සහ හිරු එළිය",["Candy","Toys"],["රසකැවිලි","සෙල්ලම් බඩු"]],
  [1,"Which animal says “moo”?","“අම්මා” යැයි කියන්නේ කුමන සතාද?","🔊","Cow","ගවයා",["Dog","Duck"],["බල්ලා","තාරාවා"]],
  [1,"What is the sky colour on a sunny day?","හිරු එළිය ඇති දවසක අහස කුමන පාටද?","🌤️","Blue","නිල්",["Green","Pink"],["කොළ","රෝස"]],
  [1,"Which one can fly?","පියාසර කළ හැක්කේ කුමකටද?","🪽","Bird","කුරුල්ලා",["Fish","Cat"],["මාළුවා","පූසා"]],
  [1,"What do we use to see?","අපි දකින්නේ කුමකින්ද?","👀","Eyes","ඇස්",["Ears","Nose"],["කන්","නාසය"]],
  [2,"Where does a fish live?","මාළුවා ජීවත් වන්නේ කොහේද?","🐟","In water","වතුරේ",["In a tree","In sand"],["ගහක","වැලිවල"]],
  [2,"What is ice when it melts?","අයිස් දියවූ විට කුමක් වේද?","🧊","Water","වතුර",["Sand","Milk"],["වැලි","කිරි"]],
  [2,"Which planet do we live on?","අපි ජීවත් වන්නේ කුමන ග්‍රහලොවේද?","🌍","Earth","පෘථිවිය",["Mars","Moon"],["අඟහරු","සඳ"]],
  [2,"What gives us light in the day?","දවල් අපට එළිය දෙන්නේ කුමක්ද?","☀️","The Sun","ඉර",["The Moon","A rock"],["සඳ","ගලක්"]],
  [2,"Which is a baby cat called?","පූස් පැටියාට කියන්නේ?","🐱","Kitten","පූස් පැටියා",["Puppy","Chick"],["බල්ලන් පැටියා","කුකුළු පැටියා"]],
  [3,"How many legs does a spider have?","මකුළුවෙකුට කකුල් කීයක් තිබේද?","🕷️","8","8",["6","4"],["6","4"]],
  [3,"What do bees make?","මී මැස්සන් සාදන්නේ කුමක්ද?","🐝","Honey","මී පැණි",["Milk","Bread"],["කිරි","පාන්"]],
  [3,"Which is the biggest animal on land?","ගොඩබිම විශාලතම සතා කවුද?","🐘","Elephant","අලියා",["Cat","Rabbit"],["පූසා","හාවා"]],
  [3,"What do magnets attract?","චුම්බක ආකර්ෂණය කරන්නේ?","🧲","Iron","යකඩ",["Paper","Wood"],["කඩදාසි","ලී"]],
  [3,"What helps us breathe?","හුස්ම ගැනීමට උපකාරී වන්නේ?","🫁","Lungs","පෙනහළු",["Knees","Hair"],["දණහිස්","කෙස්"]],
  [3,"Which season is the coldest?","සීතලම කාලය කුමක්ද?","❄️","Winter","ශීත ඍතුව",["Summer","Spring"],["ග්‍රීෂ්ම","වසන්ත"]]
];
const ODD = [["🍎🍌🍇","🚗"],["🐶🐱🐰","🍕"],["⚽🏀🎾","🌳"],["🚗🚌🚲","🐟"],["🌞🌙⭐","🍔"],["🍓🍒🍎","🐸"]];
const SEQ_EMO = ["🔴","🔵","🟡","🟢","🍎","🍌","⭐","🌙"];

const GEN = {
  math(level, L, lang) {
    const t = rnd(1, level === 1 ? 3 : 4);
    if (level === 1 && t <= 2) { const n = rnd(1, 9), e = pick(["🍎","⭐","🐟","🎈","🐞"]); return mc(L.qCount, e.repeat(n), n, near(n, 1, 10, 3)); }
    if (level === 1) { const a = rnd(1, 5), b = rnd(1, 4); return mc(L.qAdd, `${a} + ${b} = ?`, a + b, near(a + b, 0, 10, 3), `${a} plus ${b}`); }
    if (level === 2) { if (t <= 2) { const a = rnd(3, 12), b = rnd(2, 9); return mc(L.qAdd, `${a} + ${b} = ?`, a + b, near(a + b, 0, 25, 3)); } const a = rnd(6, 15), b = rnd(1, 5); return mc(L.qAdd, `${a} − ${b} = ?`, a - b, near(a - b, 0, 20, 3)); }
    if (t <= 2) { const a = rnd(2, 6), b = rnd(2, 6); return mc(L.qAdd, `${a} × ${b} = ?`, a * b, near(a * b, 1, 40, 3)); }
    const a = rnd(12, 40), b = rnd(5, 19); return t === 3 ? mc(L.qAdd, `${a} + ${b} = ?`, a + b, near(a + b, 10, 70, 3)) : mc(L.qAdd, `${a + b} − ${b} = ?`, a, near(a, 5, 60, 3));
  },
  reading(level, L, lang) {
    const w = pick(WORDS), si = lang === "si", name = si ? w[2] : w[1];
    const t = rnd(1, 3);
    if (level === 1 || (si && t === 1)) { const others = shuffle(WORDS.filter(x => x !== w)).slice(0, 3).map(x => si ? x[2] : x[1]); return mc(L.qPic, w[0], name, others, name); }
    if (level === 2 && !si && t <= 2) { const letters = shuffle("abcdefghijklmnoprstw".split("").filter(c => c !== w[1][0])).slice(0, 3).map(c => c.toUpperCase()); return mc(L.qFirst, w[0], w[1][0].toUpperCase(), letters, w[1]); }
    if (level === 3 && !si && t <= 2) { const i = rnd(1, w[1].length - 1), miss = w[1][i], shown = w[1].slice(0, i) + "_" + w[1].slice(i + 1); const letters = shuffle("aeioubcdlmnrst".split("").filter(c => c !== miss)).slice(0, 3); return mc(L.qMissing, `${w[0]}  ${shown}`, miss, letters, w[1]); }
    if (t === 2 && CAT[w[3]]) { const wrong = shuffle(WORDS.filter(x => x[3] !== w[3])).slice(0, 3).map(x => x[0]); return mc(`${L.qCat} ${CAT[w[3]][si ? 1 : 0]}?`, "", w[0], wrong, ""); }
    if (level >= 2 && t === 3) { const o = pick(OPPS), k = si ? 2 : 0, wrongs = shuffle(OPPS.filter(x => x !== o)).slice(0, 3).map(x => x[(si ? 3 : 1)]); return mc(L.qOpp, o[k].toUpperCase(), o[si ? 3 : 1], wrongs, o[k]); }
    const others = shuffle(WORDS.filter(x => x !== w)).slice(0, 3).map(x => si ? x[2] : x[1]); return mc(L.qPic, w[0], name, others, name);
  },
  science(level, L, lang) {
    const si = lang === "si", pool = SCI.filter(q => q[0] === level), q = pick(pool.length ? pool : SCI), i = si ? 1 : 0;
    return mc(q[1 + i], q[3], q[4 + i], q[6 + i], q[1 + i]);
  },
  logic(level, L) {
    const t = rnd(1, 4);
    if (t === 1) { const [a, b] = shuffle(SEQ_EMO).slice(0, 2); const len = level === 1 ? 2 : 3; const pat = level === 3 ? [a, a, b] : level === 2 ? [a, b, b] : [a, b]; const seq = []; for (let i = 0; i < 6; i++) seq.push(pat[i % pat.length]); const ans = seq[5]; return mc(L.qNext, seq.slice(0, 5).join(" ") + " ❓", ans, SEQ_EMO.filter(x => x !== ans).slice(0, 3), ""); }
    if (t === 2) { const o = pick(ODD); const items = [...o[0].match(/\p{Extended_Pictographic}/gu)]; return mc(L.qOdd, o[0] + o[1], o[1], items, ""); }
    if (t === 3) { const n = level * 3 + rnd(2, 5), m = n + rnd(1, 3), e = pick(["🍪", "🐠", "🎈"]), swap = Math.random() < .5; const A = e.repeat(swap ? m : n), B = e.repeat(swap ? n : m); const o = shuffle([A, B]); return { text: L.qMore, big: "", options: o, answer: o.indexOf(A.length > B.length ? A : B), say: L.qMore }; }
    const a = rnd(1, 9 * level + 1), b = a + rnd(1, 5); return mc(L.qBigger, "", b, [a], "");
  }
};
