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

// Sinhala translations keyed by the exact English question text: { "English question": [siQuestion, siCorrect, [siWrong1, siWrong2]] }
const SI_TR = {};
const EN = q => { q.lang = "en-US"; return q; };
const lv = (bank, level) => { const p = bank.filter(x => x[0] === level); return pick(p.length ? p : bank.filter(x => Math.abs(x[0] - level) <= 1)); };

// ---------- English (Cambridge Young Learners / general ESL style) ----------
const GRAM = [
 [1,"This is ___ apple.","an",["a","two"]],[1,"I ___ a boy.","am",["is","are"]],[1,"She ___ a girl.","is",["am","are"]],[1,"They ___ my friends.","are",["is","am"]],[1,"My name ___ Sam.","is",["am","are"]],[1,"Dogs ___ animals.","are",["is","am"]],
 [2,"One box, two ___.","boxes",["boxs","boxies"]],[2,"He ___ a red bike.","has",["have","haves"]],[2,"We ___ football every Sunday.","play",["plays","playing"]],[2,"She ___ to school by bus.","goes",["go","going"]],[2,"There ___ two cats.","are",["is","am"]],[2,"One child, two ___.","children",["childs","childrens"]],[2,"___ you like tea?","Do",["Does","Is"]],[2,"My brother and ___ are tall.","I",["me","my"]],
 [3,"Yesterday I ___ to the park.","went",["go","goed"]],[3,"She is ___ than me.","taller",["tall","tallest"]],[3,"I ___ my homework last night.","finished",["finish","finishing"]],[3,"There isn't ___ milk.","any",["some","an"]],[3,"He is the ___ boy in class.","tallest",["taller","most tall"]],[3,"How ___ apples are there?","many",["much","lot"]],[3,"We ___ lunch at one o'clock every day.","have",["has","having"]],
 [4,"If it rains, we ___ stay at home.","will",["would","did"]],[4,"I have lived here ___ 2019.","since",["for","from"]],[4,"She has ___ finished her work.","already",["ago","soon"]],[4,"This is the ___ film I have ever seen.","best",["better","most good"]],[4,"The movie was so ___ that I fell asleep.","boring",["bored","bore"]],[4,"I was watching TV when the phone ___.","rang",["ring","rings"]],[4,"I am good ___ drawing.","at",["in","on"]],[4,"___ a sunny day today.","It's",["Its","Its'"]],
 [5,"I wish I ___ a bird.","were",["am","will be"]],[5,"The window ___ by the boy yesterday.","was broken",["broke","has break"]],[5,"Despite ___ tired, she finished the race.","being",["be","she was"]],[5,"I look forward to ___ you.","seeing",["see","saw"]],[5,"She suggested ___ early.","leaving",["to leave","left"]],[5,"By the time we arrived, the film ___.","had started",["has started","starts"]],[5,"If I ___ you, I would study more.","were",["am","will be"]],[5,"Each of the students ___ a book.","has",["have","are having"]],[5,"I haven't seen him ___ Monday.","since",["for","from"]]
];
const VOC = [
 [1,"🔴","red"],[1,"🔵","blue"],[1,"🟡","yellow"],[1,"🟢","green"],[1,"👁️","eye"],[1,"👂","ear"],[1,"👃","nose"],[1,"👄","mouth"],[1,"🖐️","hand"],[1,"🦶","foot"],[1,"🐶","dog"],[1,"🐱","cat"],
 [2,"🧑‍🏫","teacher"],[2,"🧑‍✈️","pilot"],[2,"👕","shirt"],[2,"🧦","socks"],[2,"👟","shoes"],[2,"🚌","bus"],[2,"🚲","bicycle"],[2,"✈️","plane"],[2,"🚂","train"],[2,"🍞","bread"],
 [3,"☂️","umbrella"],[3,"🌨️","snow"],[3,"🌈","rainbow"],[3,"⛈️","storm"],[3,"🏖️","beach"],[3,"🏥","hospital"],[3,"🏫","school"],[3,"🎻","violin"],[3,"🏊","swimming"],[3,"🚴","cycling"]
];
const SPELL = [[2,"friend","freind","frend"],[2,"school","scool","skool"],[2,"because","becuase","becase"],[3,"beautiful","beutiful","beautifull"],[3,"different","diffrent","diferent"],[3,"island","iland","ilend"],[4,"necessary","neccessary","necesary"],[4,"separate","seperate","separete"],[4,"February","Febuary","Feburary"],[4,"library","libary","liberry"],[5,"definitely","definately","definitly"],[5,"environment","enviroment","enviornment"],[5,"government","goverment","govenment"],[5,"knowledge","knowlege","nowledge"]];
const SYN = [[3,"big","large",["tiny","slow"],"same"],[3,"small","tiny",["huge","loud"],"same"],[3,"happy","glad",["angry","tired"],"same"],[3,"fast","quick",["slow","late"],"same"],[3,"begin","start",["stop","end"],"same"],
 [4,"tired","exhausted",["excited","hungry"],"same"],[4,"angry","furious",["calm","sleepy"],"same"],[4,"clever","intelligent",["silly","lazy"],"same"],[4,"hard","difficult",["soft","easy"],"same"],[4,"ancient","modern",["old","dusty"],"opp"],[4,"brave","cowardly",["bold","strong"],"opp"],
 [5,"abundant","plentiful",["scarce","costly"],"same"],[5,"conceal","hide",["reveal","find"],"same"],[5,"reluctant","unwilling",["eager","careful"],"same"],[5,"victory","defeat",["triumph","prize"],"opp"],[5,"generous","selfish",["kind","wealthy"],"opp"],[5,"expand","shrink",["grow","stretch"],"opp"]];
const PAIRS = [["ship","sheep"],["bit","beat"],["live","leave"],["full","fool"],["cap","cup"],["pen","pan"],["bad","bed"],["chair","share"],["three","free"],["very","berry"]];
const PASS = [
 [2,"Mia has a red hat. She likes her red hat very much.","What colour is Mia's hat?","Red",["Blue","Green"]],
 [2,"The cat sleeps on the sofa. The dog sleeps on the floor.","Where does the cat sleep?","On the sofa",["On the floor","In the bed"]],
 [3,"Ben goes to school by bus. He has lunch at twelve o'clock and plays football after school.","How does Ben go to school?","By bus",["By car","By bike"]],
 [3,"It is rainy today. Lily takes her umbrella and wears her boots.","What is the weather like?","Rainy",["Sunny","Windy"]],
 [4,"Ravi's family visited Kandy last weekend. They saw the Temple of the Tooth and ate ice cream by the lake. Ravi was tired but happy.","Where did they eat ice cream?","By the lake",["At the temple","On the train"]],
 [4,"Bees collect nectar from flowers and carry it to the hive, where they turn it into honey. Without bees, many plants could not grow fruit.","Why are bees important?","They help plants grow fruit",["They make plastic","They eat flowers"]],
 [5,"The library was quiet, apart from the soft ticking of the clock. Amara had been searching for a book about volcanoes for twenty minutes, and she was beginning to feel frustrated.","How was Amara feeling?","Frustrated",["Delighted","Sleepy"]],
 [5,"Dev put on his coat, grabbed his umbrella and wrapped a scarf around his neck before he left the house.","What was the weather probably like?","Cold and rainy",["Hot and sunny","Warm and dry"]]
];
function passage(level) {
  const p = lv(PASS, level), q = mc(p[2], "", p[3], p[4], p[1] + " " + p[2]); q.passage = p[1]; return EN(q);
}
function english(level, L) {
  const types = ["gram", "listen"]; if (level <= 3) types.push("vocab"); if (level >= 2) types.push("spell", "read"); if (level >= 3) types.push("syn");
  const t = pick(types);
  if (t === "gram") { const g = lv(GRAM, level); return EN(mc(L.qGram, g[1].replace("___", "_____"), g[2], g[3], g[1].replace("___", g[2]))); }
  if (t === "vocab") { const v = lv(VOC, level), pool = VOC.filter(x => Math.abs(x[0] - level) <= 1 && x !== v); return EN(mc(L.qPic, v[1], v[2], shuffle(pool).slice(0, 3).map(x => x[2]), v[2])); }
  if (t === "spell") { const s = lv(SPELL, level); return EN(mc(L.qSpell, "", s[1], [s[2], s[3]], s[1])); }
  if (t === "syn") { const s = lv(SYN, level); return EN(mc(s[4] === "same" ? L.qSame(s[1]) : L.qOppW(s[1]), s[1], s[2], s[3], s[1])); }
  if (t === "read") return passage(level);
  if (level <= 2) { const w = pick(WORDS).slice(); const o = shuffle(WORDS.filter(x => x !== w)).slice(0, 3).map(x => x[1]); const q = mc(L.qListen, "👂", w[1], o, w[1]); return EN(q); }
  if (level === 3) { const pr = pick(PAIRS), i = rnd(0, 1), q = mc(L.qListen, "👂", pr[i], [pr[1 - i]].concat(shuffle(PAIRS.flat().filter(x => !pr.includes(x))).slice(0, 2)), pr[i]); return EN(q); }
  const h = rnd(1, 11), k = rnd(0, 3), mm = [":00", ":30", ":15", ":45"][k], words = ["o'clock", "half past " + h, "quarter past " + h, "quarter to " + (h + 1)][k];
  const sentence = k === 0 ? `The train leaves at ${h} o'clock.` : `The train leaves at ${words}.`, time = `${h}${mm}`.replace(/(\d+):45/, `${h}:45`);
  const opts = new Set([time]); [":00", ":30", ":15", ":45"].forEach(m => opts.add(h + m)); opts.add((h % 12 + 1) + ":30");
  const q = mc(L.qListen, "👂", time, [...opts].filter(x => x !== time), sentence); return EN(q);
}

// ---------- World / geography ----------
const WORLD = [
 [1,"How many days are in a week?","📅","7",["5","10"]],[1,"Which one is a continent?","🌍","Asia",["Apple","Table"]],[1,"What is the big salty water called?","🌊","Ocean",["Lake","Puddle"]],[1,"Which place is very hot and sandy?","🏜️","Desert",["Forest","Ice cap"]],
 [2,"How many continents are there?","🌏","7",["5","9"]],[2,"Which is the biggest ocean?","🌊","Pacific Ocean",["Indian Ocean","Arctic Ocean"]],[2,"Which animal lives in the Arctic?","🧊","Polar bear",["Kangaroo","Camel"]],[2,"Where do kangaroos live?","🦘","Australia",["Africa","Antarctica"]],[2,"Opposite of North is...","🧭","South",["East","Up"]],
 [3,"What is the capital of France?","🗼","Paris",["Rome","Madrid"]],[3,"What is the capital of Japan?","🗾","Tokyo",["Beijing","Seoul"]],[3,"What is the capital of Egypt?","🏜️","Cairo",["Nairobi","Lagos"]],[3,"What is the capital of the UK?","🎡","London",["Dublin","Paris"]],[3,"Which island country lies off the southern tip of India?","🏝️","Sri Lanka",["Madagascar","Iceland"]],[3,"Which is the longest river in Africa?","🏞️","The Nile",["The Thames","The Ganges"]],[3,"What is the highest mountain on Earth?","🏔️","Mount Everest",["Mount Fuji","Kilimanjaro"]],
 [4,"What is the capital of Canada?","🍁","Ottawa",["Toronto","Vancouver"]],[4,"What is the capital of Australia?","🦘","Canberra",["Sydney","Melbourne"]],[4,"What is the capital of Kenya?","🦁","Nairobi",["Cairo","Accra"]],[4,"What is the capital of Brazil?","⚽","Brasília",["Rio de Janeiro","Lima"]],[4,"What is the capital of India?","🕌","New Delhi",["Mumbai","Dhaka"]],[4,"Which is the largest hot desert?","🏜️","Sahara",["Gobi","Kalahari"]],[4,"Which ocean lies between Africa and Australia?","🌊","Indian Ocean",["Atlantic Ocean","Arctic Ocean"]],[4,"Which continent has the most countries?","🌍","Africa",["Europe","South America"]],
 [5,"Which line of latitude is 0°?","🌐","The Equator",["Tropic of Cancer","Prime Meridian"]],[5,"In which continent is the Amazon rainforest?","🌳","South America",["Africa","Asia"]],[5,"Lines running north to south on a globe are called...","🌐","Longitude",["Latitude","Equator"]],[5,"Which is the smallest continent?","🌏","Australia / Oceania",["Europe","Antarctica"]],[5,"Which sea is so salty you float easily?","🧂","The Dead Sea",["The Red Sea","The Black Sea"]],[5,"What is the capital of Germany?","🏛️","Berlin",["Munich","Vienna"]]
];

// ---------- Extra science (English only; falls back from Sinhala UI) ----------
const SCI2 = [
 [1,"Which one is a fruit?","🍎","Apple",["Carrot","Potato"]],[1,"What do we use our nose for?","👃","Smelling",["Hearing","Seeing"]],[1,"Which is hot?","🔥","Fire",["Ice","Snow"]],
 [2,"Which part of a plant takes in water?","🌱","Roots",["Flowers","Fruits"]],[2,"A caterpillar turns into a...","🐛","Butterfly",["Beetle","Bird"]],[2,"Which one is a liquid?","🥤","Juice",["Rock","Air"]],[2,"In which season do many leaves fall?","🍂","Autumn",["Spring","Summer"]],[2,"Which animal lays eggs?","🥚","Hen",["Cow","Dog"]],
 [3,"Animals that eat only plants are called...","🐇","Herbivores",["Carnivores","Predators"]],[3,"Which force pulls things towards the ground?","🍎","Gravity",["Magnetism","Friction"]],[3,"Water as a gas is called...","♨️","Water vapour",["Ice","Snow"]],[3,"Which organ pumps blood around the body?","❤️","The heart",["The brain","The stomach"]],[3,"The Sun is a...","☀️","Star",["Planet","Moon"]],[3,"Which material can you see through?","🪟","Glass",["Wood","Metal"]],[3,"Which animal is a vertebrate (has a backbone)?","🦴","Fish",["Worm","Snail"]],
 [4,"How do plants make their food?","🌿","Photosynthesis",["Digestion","Evaporation"]],[4,"At what temperature does water boil (in °C)?","🌡️","100",["50","0"]],[4,"Which is a renewable energy source?","⚡","Solar power",["Coal","Oil"]],[4,"On which layer of the Earth do we live?","🌍","The crust",["The core","The mantle"]],[4,"Which planet is closest to the Sun?","🪐","Mercury",["Venus","Mars"]],[4,"When a liquid turns into a gas, it is called...","💨","Evaporation",["Condensation","Freezing"]],[4,"Which gas do plants take in from the air to make food?","🌬️","Carbon dioxide",["Oxygen","Helium"]],[4,"About how long does the Moon take to orbit the Earth?","🌙","About 1 month",["1 day","1 year"]],
 [5,"What is the chemical formula of water?","💧","H₂O",["CO₂","O₂"]],[5,"Which gas makes up most of Earth's air?","🌫️","Nitrogen",["Oxygen","Hydrogen"]],[5,"The unit of force is the...","💪","Newton",["Watt","Metre"]],[5,"What is the basic unit of all living things?","🔬","Cell",["Atom","Organ"]],[5,"What causes day and night?","🌗","Earth spinning on its axis",["Earth orbiting the Sun","The Moon moving"]],[5,"What causes the seasons?","🍁","The tilt of Earth's axis",["Distance from the Moon","Clouds"]],[5,"Sound cannot travel through...","🔇","A vacuum (empty space)",["Water","Steel"]],[5,"Which is an electrical insulator?","🔌","Plastic",["Copper","Iron"]]
];

// ---------- Math, logic, reading, generators ----------
const SHAPES = [["🔺","triangle",3],["🟦","square",4],["⬠","pentagon",5],["⬡","hexagon",6]];
const CLOCKS = "🕐🕑🕒🕓🕔🕕🕖🕗🕘🕙🕚🕛".match(/./gu), HALF = "🕜🕝🕞🕟🕠🕡🕢🕣🕤🕥🕦🕧".match(/./gu);
const FR = [["1/2","3/4"],["1/3","1/2"],["1/4","2/3"],["3/8","3/4"],["1/8","1/4"],["2/3","5/6"]];
const fv = f => { const [a, b] = f.split("/"); return a / b; };
const ANA = [["Bird : Nest :: Bee : ?","Hive",["Tree","Cave","Pond"]],["Hand : Glove :: Foot : ?","Sock",["Hat","Ring","Scarf"]],["Cow : Milk :: Hen : ?","Egg",["Wool","Honey","Meat"]],["Day : Night :: Up : ?","Down",["Left","Over","High"]],["Cat : Kitten :: Dog : ?","Puppy",["Cub","Calf","Lamb"]],["Eye : See :: Ear : ?","Hear",["Smell","Taste","Touch"]]];
function sci(level, lang, L) {
  const si = lang === "si", old = SCI.filter(q => q[0] === level), neu = SCI2.filter(q => q[0] === level);
  if (neu.length && (level > 3 || !old.length || Math.random() < .5)) { const q = pick(neu), tr = si && SI_TR[q[1]]; return tr ? mc(tr[0], q[2], tr[1], tr[2], tr[0]) : EN(mc(q[1], q[2], q[3], q[4], q[1])); }
  const q = pick(old), i = si ? 1 : 0; return mc(q[1 + i], q[3], q[4 + i], q[6 + i], q[1 + i]);
}
GEN.math = function (level, L) {
  const A = [];
  if (level <= 1) A.push(() => { const n = rnd(1, 9), e = pick(["🍎","⭐","🐟","🎈","🐞"]); return mc(L.qCount, e.repeat(n), n, near(n, 1, 10, 3)); }, () => { const a = rnd(1, 5), b = rnd(1, 4); return mc(L.qAdd, `${a} + ${b} = ?`, a + b, near(a + b, 0, 10, 3), `${a} plus ${b}`); });
  if (level === 2) A.push(() => { const a = rnd(3, 12), b = rnd(2, 9); return mc(L.qAdd, `${a} + ${b} = ?`, a + b, near(a + b, 0, 25, 3)); }, () => { const a = rnd(8, 18), b = rnd(1, 7); return mc(L.qAdd, `${a} − ${b} = ?`, a - b, near(a - b, 0, 20, 3)); },
    () => { const s = pick(SHAPES); return mc(L.qSides, s[0], s[2], SHAPES.map(x => x[2]).filter(x => x !== s[2]).concat([7]), s[1]); },
    () => { const h = rnd(1, 12); return mc(L.qTime, CLOCKS[h - 1], `${h}:00`, near(h, 1, 12, 3).map(x => x + ":00"), ""); });
  if (level === 3) A.push(() => { const a = pick([2, 3, 4, 5, 10]), b = rnd(2, 10); return mc(L.qAdd, `${a} × ${b} = ?`, a * b, near(a * b, 1, 100, 3)); }, () => { const a = rnd(12, 60), b = rnd(10, 35); return mc(L.qAdd, `${a} + ${b} = ?`, a + b, near(a + b, 10, 100, 3)); },
    () => { const n = rnd(1, 6) * 2; return mc(L.qAdd, `½ of ${n * 2} = ?`, n, near(n, 1, 30, 3)); }, () => { const h = rnd(1, 12); return mc(L.qTime, HALF[h - 1], `${h}:30`, [`${h}:00`, `${h}:15`, `${h % 12 + 1}:30`], ""); });
  if (level === 4) A.push(() => { const a = rnd(3, 9), b = rnd(3, 10); return mc(L.qAdd, `${a} × ${b} = ?`, a * b, near(a * b, 1, 100, 3)); }, () => { const b = rnd(2, 9), q = rnd(2, 9); return mc(L.qAdd, `${b * q} ÷ ${b} = ?`, q, near(q, 1, 12, 3)); },
    () => { const n = rnd(1000, 9999), d = Math.floor(n / 100) % 10; return mc(L.qHund, String(n), d, near(d, 0, 9, 3)); }, () => { let n; do n = rnd(11, 98); while (n % 5 === 0); const r = Math.round(n / 10) * 10; return mc(L.qRound, String(n), r, [r + 10, r - 10, r + 20].filter(x => x > 0)); },
    () => { const a = rnd(3, 9), b = rnd(3, 9); return mc(L.qAdd, `${a} × ? = ${a * b}`, b, near(b, 1, 12, 3)); });
  if (level >= 5) A.push(() => { const a = rnd(12, 49), b = rnd(3, 9); return mc(L.qAdd, `${a} × ${b} = ?`, a * b, [a * b + 10, a * b - 10, a * b + b, a * b - b]); }, () => { const a = rnd(300, 900), b = rnd(120, 290); return mc(L.qAdd, `${a} − ${b} = ?`, a - b, [a - b + 10, a - b - 10, a - b + 100]); },
    () => { const f = pick(FR), big = fv(f[0]) > fv(f[1]) ? f[0] : f[1]; return mc(L.qBigger, `${f[0]}  or  ${f[1]}`, big, [big === f[0] ? f[1] : f[0]]); },
    () => { const w = rnd(4, 12), h = rnd(2, 9); return mc(L.qPeri, `▭ ${w} × ${h}`, 2 * (w + h), [w * h, 2 * (w + h) + 2, w + h]); },
    () => { const a = rnd(1, 5) / 10, b = rnd(1, 4) / 10, c = (a + b).toFixed(1); return mc(L.qAdd, `${a.toFixed(1)} + ${b.toFixed(1)} = ?`, c, [(a + b + .1).toFixed(1), (a + b - .1).toFixed(1), (a + b + .2).toFixed(1)]); },
    () => { const n = rnd(2, 12) * 4; return mc(L.qAdd, `¾ of ${n} = ?`, n * 3 / 4, [n / 4, n / 2, n * 3 / 4 + 3]); });
  return pick(A)();
};
const _reading = GEN.reading;
GEN.reading = (level, L, lang) => level >= 4 ? passage(level) : _reading(Math.min(level, 3), L, lang);
GEN.science = (level, L, lang) => sci(level, lang, L);
GEN.english = (level, L) => english(level, L);
GEN.world = (level, L, lang) => { const q = lv(WORLD, level), tr = lang === "si" && SI_TR[q[1]]; return tr ? mc(tr[0], q[2], tr[1], tr[2], tr[0]) : EN(mc(q[1], q[2], q[3], q[4], q[1])); };
const _logic = GEN.logic;
GEN.logic = (level, L, lang) => {
  const t = rnd(1, level >= 2 ? 6 : 4);
  if (t >= 5) {
    if (t === 6 && level >= 3) { const a = pick(ANA); return EN(mc(L.qAna, a[0], a[1], a[2], a[0].replace("?", ""))); }
    const dbl = level >= 4 && Math.random() < .5, st = rnd(2, 3 + level), a = rnd(1, 10), seq = dbl ? [a, a * 2, a * 4, a * 8] : [a, a + st, a + 2 * st, a + 3 * st], nx = dbl ? a * 16 : a + 4 * st;
    return mc(L.qNext, seq.join(", ") + ", ❓", nx, [nx + 1, nx - 1, nx + st, nx + 2].filter(x => x !== nx));
  }
  return _logic(Math.min(level, 3), L, lang);
};

// ---------- Endless variety: word problems, new puzzle types, no-repeat memory ----------
const NAMES = ["Mia","Ravi","Amara","Liam","Aiko","Sofia","Kasun","Nimal","Zara","Omar","Lena","Tariq"];
const THINGS = ["apples","stickers","marbles","books","oranges","pencils","cards","shells"];
function wordProblem(level) {
  const n = pick(NAMES), n2 = pick(NAMES.filter(x => x !== n)), th = pick(THINGS), T = [];
  if (level <= 3) T.push(() => { const a = rnd(3, 12), b = rnd(2, 8); return [`${n} has ${a} ${th}. ${n2} gives ${n} ${b} more. How many ${th} does ${n} have now?`, a + b, 0, 30]; },
    () => { const a = rnd(9, 20), b = rnd(2, 8); return [`${n} had ${a} ${th} and gave ${b} to ${n2}. How many are left?`, a - b, 0, 30]; });
  if (level >= 3) T.push(() => { const a = rnd(2, 6), b = rnd(3, 9); return [`There are ${a} bags with ${b} ${th} in each bag. How many ${th} are there in all?`, a * b, 1, 80]; });
  if (level >= 4) T.push(() => { const a = rnd(3, 8), b = rnd(3, 9); return [`${a * b} ${th} are shared equally among ${a} friends. How many does each friend get?`, b, 1, 20]; },
    () => { const a = rnd(4, 9), b = rnd(3, 9); return [`A box holds ${a} ${th}. How many boxes are needed for ${a * b} ${th}?`, b, 1, 20]; },
    () => { const a = rnd(100, 400), b = rnd(20, 90); return [`A shop has ${a} ${th} and sells ${b}. How many are left?`, a - b, 0, 500]; });
  if (level >= 5) T.push(() => { const a = rnd(12, 25), b = rnd(4, 9); return [`${n} reads ${a} pages every day. How many pages does ${n} read in ${b} days?`, a * b, 1, 300]; },
    () => { const w = rnd(5, 12), h = rnd(3, 8); return [`A garden is ${w} m long and ${h} m wide. What is the distance all the way around it (perimeter) in metres?`, 2 * (w + h), 1, 60]; },
    () => { const k = rnd(2, 9) * 4; return [`A pack has ${k} ${th}. ${n} uses ¾ of them. How many does ${n} use?`, k * 3 / 4, 1, 60]; });
  const [t, ans, lo, hi] = pick(T)(); return EN(mc(t, "", ans, near(ans, lo, hi, 3).concat([ans + 10, ans + 1]), t));
}
function logicExtra(level, L) {
  const t = rnd(1, 4);
  if (t === 1) { const a = rnd(2, 9 + level * 3), b = rnd(2, 9), k = rnd(1, level >= 3 ? 4 : 3);
    const q = k === 1 ? [`I am ${b} more than ${a}.`, a + b] : k === 2 ? [`I am double ${a}.`, a * 2] : k === 3 ? [`I am ${a} less than ${a + b}.`, b] : [`I am half of ${a * 2}.`, a];
    return EN(mc("Number riddle: what number am I?", q[0], q[1], near(q[1], 0, 80, 3), q[0] + " What number am I?")); }
  if (t === 2) { const odd = level >= 3 ? rnd(0, 1) : 1, m = level >= 3 ? 5 : 2, base = rnd(1, 9) * m, nums = [0, 1, 2].map(i => base + (i + 1) * m * rnd(1, 3) * 2 / (m === 2 ? 1 : 1));
    const set = new Set(); while (set.size < 3) set.add(m * rnd(1, 15)); const rest = [...set], odd1 = level >= 3 ? rnd(1, 80) : 2 * rnd(0, 20) + 1; const bad = level >= 3 && odd1 % 5 === 0 ? odd1 + 1 : odd1;
    return mc(L.qOdd, level >= 3 ? "multiples of 5" : "even numbers", bad, rest, ""); }
  if (t === 3) { const st = rnd(2, 3 + level), a = rnd(1, 20), i = rnd(1, 3), seq = [0, 1, 2, 3, 4].map(k => a + k * st), ans = seq[i], shown = seq.map((v, k) => k === i ? "❓" : v).join(", ");
    return mc(L.qNext, shown, ans, near(ans, 0, 200, 3).concat([ans + st, ans - st]).filter(x => x !== ans)); }
  const e1 = pick(["🍎", "🍪", "🐟"]), e2 = pick(["🍌", "🎈", "⭐"]), x = rnd(2, 4 + level), y = rnd(1, 4 + level);
  return mc(L.qAdd, `${e1}+${e1} = ${2 * x}  ·  ${e1}+${e2} = ${x + y}  ·  ${e2} = ?`, y, near(y, 0, 20, 3).concat([x, x + y]).filter(v => v !== y));
}
const _m = GEN.math, _l = GEN.logic;
GEN.math = (level, L, lang) => level >= 2 && Math.random() < .3 ? wordProblem(level) : _m(level, L, lang);
GEN.logic = (level, L, lang) => level >= 1 && Math.random() < .4 ? logicExtra(level, L) : _l(level, L, lang);

// Remember recent questions so a child does not see the same one again until the bank is used up.
const SEEN_KEY = window.PIP_KEY ? window.PIP_KEY + "-seen" : "pip-seen";
const SEEN = (() => { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}"); } catch (e) { return {}; } })();
Object.keys(GEN).forEach(k => {
  const g = GEN[k];
  GEN[k] = (level, L, lang) => {
    const seen = SEEN[k] || (SEEN[k] = []); let q, key, tries = 0;
    do { q = g(level, L, lang); key = [q.text, q.big, q.passage || "", q.options[q.answer]].join("|"); } while (seen.includes(key) && ++tries < 40);
    if (seen.includes(key)) seen.length = 0;
    seen.push(key); if (seen.length > 150) seen.shift();
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(SEEN)); } catch (e) {}
    return q;
  };
});

// ---------- Memory match boards: returns [[faceA, faceB], ...] ----------
function memoryPairs(level, lang) {
  const si = lang === "si";
  if (level <= 1) return shuffle(["🐶","🐱","🐘","🐟","🐦","🍎","🍌","⭐","🌙","🚗","🏠","🌸"]).slice(0, 6).map(e => [e, e]);
  if (level === 2) return shuffle(WORDS).slice(0, 6).map(w => [w[0], si ? w[2] : w[1]]);
  if (level === 3) { const used = new Set(), out = []; while (out.length < 8) { const a = rnd(1, 9), b = rnd(1, 9), s = a + b; if (!used.has(s)) { used.add(s); out.push([`${a} + ${b}`, String(s)]); } } return out; }
  if (level === 4) { const used = new Set(), out = []; while (out.length < 8) { const a = rnd(2, 9), b = rnd(3, 9), p = a * b; if (!used.has(p)) { used.add(p); out.push([`${a} × ${b}`, String(p)]); } } return out; }
  return shuffle([["1/2","0.5"],["1/4","0.25"],["3/4","0.75"],["1/5","0.2"],["1/10","0.1"],["2/5","0.4"],["1/8","0.125"],["3/10","0.3"]]).slice(0, 8);
}


// ---------- Topic classifier (for progress tracking: which area is the weakest) ----------
function topicOf(k, q, L) {
  const t = q.text || "", b = String(q.big || "");
  if (k === "math") {
    if (q.lang === "en-US" && !b && t.length > 25) return "wordproblem";
    if (t === L.qTime) return "time"; if (t === L.qSides) return "shapes"; if (t === L.qCount) return "counting"; if (t === L.qHund || t === L.qRound) return "place"; if (t === L.qPeri) return "perimeter";
    if (/\d\/\d|½|¾/.test(b)) return "fractions"; if (/\d\.\d/.test(b)) return "decimals"; if (b.includes("÷")) return "division"; if (b.includes("×")) return "multiplication"; if (b.includes("−")) return "subtraction"; if (b.includes("+")) return "addition"; return "maths_other";
  }
  if (k === "reading") { if (q.passage) return "comprehension"; if (t === L.qFirst || t === L.qMissing) return "letters"; if (t === L.qOpp) return "opposites"; if (typeof L.qCat === "string" && t.startsWith(L.qCat)) return "categories"; return "words"; }
  if (k === "english") { if (q.passage) return "comprehension"; if (t === L.qGram) return "grammar"; if (t === L.qListen) return "listening"; if (t === L.qSpell) return "spelling"; return "vocabulary"; }
  if (k === "science") return "science"; if (k === "world") return "geography";
  if (k === "logic") { if (t === L.qNext) return "patterns"; if (t === L.qOdd) return "oddone"; if (t === L.qMore || t === L.qBigger) return "comparing"; if (t === L.qAna) return "analogies"; if (/riddle/i.test(t)) return "riddles"; return "balance"; }
  return k;
}
