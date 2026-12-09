// Ask Pip: an offline helper. Every answer is written by us and built into the app (no AI service, no network).
// Voice input is optional (parent switch) and uses the browser's speech recognition; tap-to-ask buttons always work.
const PIP = {};
// topic -> [English, Sinhala]
PIP.tips = {
  addition: ["Start with the bigger number and count up. You can use your fingers!", "විශාල අංකයෙන් පටන් අරන් ඉදිරියට ගණන් කරන්න. ඇඟිලි පාවිච්චි කරන්න පුළුවන්!"],
  subtraction: ["Count back, or ask: what do I add to the small number to reach the big one?", "පස්සට ගණන් කරන්න, නැත්නම් අහන්න: කුඩා අංකයට මොනවා එකතු කළොත් විශාල අංකය ලැබෙයිද?"],
  multiplication: ["Think of equal groups. Count in steps: for 4 × 3, count 4, 8, 12.", "සමාන කණ්ඩායම් ගැන හිතන්න. පියවර වලින් ගණන් කරන්න: 4 × 3 නම් 4, 8, 12."],
  division: ["Think of sharing equally. Ask: what times the small number makes the big number?", "සමානව බෙදීම ගැන හිතන්න. අහන්න: කුඩා අංකයෙන් කීයෙන් ගුණ කළොත් විශාල අංකය ලැබෙයිද?"],
  fractions: ["The bottom number tells how many equal parts. A bigger bottom number means smaller pieces.", "පහළ අංකයෙන් කියන්නේ සමාන කොටස් කීයද කියලා. පහළ අංකය විශාල වෙනකොට කොටස් කුඩා වෙනවා."],
  decimals: ["Line up the dots and add like normal numbers. 0.5 is the same as a half.", "තිත් එකට පේළියට තියලා සාමාන්‍ය අංක වගේ එකතු කරන්න. 0.5 කියන්නේ භාගයක්."],
  time: ["The short hand shows the hour. When the long hand points to 12 it is o'clock; to 6 it is half past.", "කෙටි කටුවෙන් පැය පෙන්වනවා. දිග කටුව 12 ට නම් හරියටම පැය; 6 ට නම් හාමාර."],
  shapes: ["Count the straight sides, or the corners. A triangle has 3, a square has 4.", "සරල පැති හෝ කොන් ගණන් කරන්න. ත්‍රිකෝණයට 3යි, සමචතුරස්‍රයට 4යි."],
  counting: ["Touch each one and count out loud. Don't count the same one twice!", "එකින් එක ඇඟිල්ලෙන් ඇල්ලුවා ගණන් කරන්න. එකම එක දෙපාරක් ගණන් කරන්න එපා!"],
  place: ["Digits live in places: ones, tens, hundreds. To round, look at the ones digit: 5 or more, round up.", "ඉලක්කම් වලට ස්ථාන තියෙනවා: ඒකක, දහස්, සිය. වටයද්දී ඒකක ඉලක්කම බලන්න: 5 හෝ ඊට වැඩි නම් ඉහළට."],
  perimeter: ["Perimeter is the distance all the way around. Add up every side.", "පරිමිතිය කියන්නේ වටේ ගිය දුර. හැම පැත්තක්ම එකතු කරන්න."],
  wordproblem: ["Read slowly. What do we know? What do we need to find? Is it adding, taking away, sharing or groups?", "හිමින් කියවන්න. අපි දන්නේ මොනවාද? සොයන්න ඕන මොකක්ද? එකතු කිරීමද, අඩු කිරීමද, බෙදීමද, කණ්ඩායම්ද?"],
  comprehension: ["Read the story again and find the sentence that answers the question.", "කතාව නැවත කියවලා ප්‍රශ්නයට උත්තර දෙන වාක්‍යය සොයන්න."],
  words: ["Say the name of the picture out loud and listen to the sounds.", "පින්තූරයේ නම හයියෙන් කියලා ශබ්ද අහන්න."],
  letters: ["Say the word slowly, one sound at a time.", "වචනය හිමින්, එක ශබ්දයක් බැගින් කියන්න."],
  opposites: ["Think of the word that means the very different thing, like hot and cold.", "මුළුමනින්ම වෙනස් දේ කියන වචනය හිතන්න, උණුසුම් සහ සීතල වගේ."],
  categories: ["Which group do they belong to: animals, food, or something else?", "ඒවා අයිති කණ්ඩායම මොකක්ද: සත්තුද, කෑමද, වෙන දෙයක්ද?"],
  grammar: ["Read the sentence out loud with each choice. Which one sounds right?", "හැම තේරීමක්ම දාලා වාක්‍යය හයියෙන් කියවන්න. හරි වගේ ඇසෙන්නේ කොයි එකද?"],
  listening: ["Press the speaker and listen again, very carefully.", "ස්පීකරය ඔබලා ආයෙත් හොඳට අහන්න."],
  spelling: ["Say the word slowly and think of each sound. Which one looks right?", "වචනය හිමින් කියලා හැම ශබ්දයක්ම හිතන්න. හරි වගේ පේන්නේ කොයි එකද?"],
  vocabulary: ["Think how you would use the word in a sentence.", "ඒ වචනය වාක්‍යයක පාවිච්චි කරන හැටි හිතන්න."],
  science: ["Think about what you have seen in real life, then pick the answer that makes the most sense.", "ඔබ ජීවිතයේ දැකපු දේවල් ගැන හිතලා වඩාත්ම අර්ථවත් උත්තරය තෝරන්න."],
  geography: ["Picture a map or a globe. Where is it?", "සිතියමක් හෝ ගෝලයක් මවාගන්න. ඒක තියෙන්නේ කොහෙද?"],
  patterns: ["Look at what repeats. Say the pattern out loud.", "නැවත නැවත එන දේ බලන්න. රටාව හයියෙන් කියන්න."],
  oddone: ["Which one is different from the others, and why?", "අනිත් ඒවායින් වෙනස් එක මොකක්ද? ඇයි?"],
  comparing: ["Count carefully. Which one has more?", "හොඳට ගණන් කරන්න. වැඩි ඇත්තේ කොයි එකේද?"],
  analogies: ["Find how the first two words are connected. Use the same link for the second pair.", "පළමු වචන දෙක සම්බන්ධ වෙන හැටි සොයන්න. දෙවැනි යුගලටත් ඒ සම්බන්ධයම යොදන්න."],
  riddles: ["Work backwards. Undo what the riddle says.", "පස්සට වැඩ කරන්න. ප්‍රහේලිකාව කියන දේ අහෝසි කරන්න."],
  balance: ["Start with the easiest clue, the one with only one picture.", "පහසුම ඉඟියෙන් පටන් ගන්න, පින්තූරයක් විතරක් තියෙන එකෙන්."],
  spell: ["Look at the glowing letter, it is the next one! Say the word slowly, one sound at a time.", "දිලිසෙන අකුර බලන්න, ඒක ඊළඟ අකුරයි! වචනය හිමින්, එක ශබ්දයක් බැගින් කියන්න."],
  memory: ["Look at each card carefully and try to remember where the pictures are.", "කාඩ්පත් හොඳින් බලලා පින්තූර තිබුණු තැන් මතක තියාගන්න."],
  trace: ["Start at the top and go slowly. Keep your finger on the shape.", "උඩින් පටන් අරන් හිමින් යන්න. ඇඟිල්ල හැඩය උඩ තබාගන්න."],
  _default: ["Take your time. Read it again and think about it step by step.", "ඉක්මන් වෙන්න එපා. ආයෙත් කියවලා පියවරෙන් පියවර හිතන්න."]
};
PIP.ex = {
  addition: ["Example: 7 + 3. Start at 7 and count up 3: 8, 9, 10!", "උදාහරණය: 7 + 3. 7 සිට 3ක් ඉදිරියට ගණන් කරන්න: 8, 9, 10!"],
  subtraction: ["Example: 9 − 4. Count back 4 from 9: 8, 7, 6, 5!", "උදාහරණය: 9 − 4. 9 සිට 4ක් පසුපසට: 8, 7, 6, 5!"],
  multiplication: ["Example: 3 × 4 means 3 groups of 4: 4 + 4 + 4 = 12!", "උදාහරණය: 3 × 4 කියන්නේ 4 බැගින් කණ්ඩායම් 3ක්: 4 + 4 + 4 = 12!"],
  division: ["Example: 12 ÷ 3. Share 12 sweets between 3 friends: 4 each!", "උදාහරණය: 12 ÷ 3. රසකැවිලි 12ක් යාළුවන් 3දෙනෙකුට බෙදන්න: එක් අයෙකුට 4යි!"],
  fractions: ["Example: ½ of 10 is 5, because 5 + 5 = 10!", "උදාහරණය: 10 න් ½ ක් 5යි, මොකද 5 + 5 = 10!"],
  time: ["Example: short hand on 3 and long hand on 12 means 3 o'clock!", "උදාහරණය: කෙටි කටුව 3 ටත් දිග කටුව 12 ටත් නම් පැය 3යි!"],
  place: ["Example: 4,238 has 2 in the hundreds place. 47 rounds up to 50!", "උදාහරණය: 4,238 හි සිය ස්ථානයේ ඇත්තේ 2යි. 47 ඉහළට වටයද්දී 50යි!"]
};
PIP.facts = [
  ["Octopuses have three hearts!", "ඔක්ටෝපස් කෙනෙකුට හදවත් තුනක් තියෙනවා!"],
  ["Honey can last for thousands of years without going bad!", "මී පැණි අවුරුදු දහස් ගණනක් නරක් නොවී තියෙන්න පුළුවන්!"],
  ["A day on Venus is longer than a year on Venus!", "සිකුරු ග්‍රහයාගේ එක දවසක් එහි අවුරුද්දකට වඩා දිගයි!"],
  ["Butterflies taste with their feet!", "සමනලුන් රස බලන්නේ කකුල්වලිනුයි!"],
  ["Dolphins sleep with half of their brain awake.", "ඩොල්ෆින් නිදාගන්නේ මොළයේ අඩක් නැගිටලා තියාගෙනයි."],
  ["A giraffe has the same number of neck bones as you: seven!", "ජිරාෆ් කෙනෙකුට ඔබේ වගේම ගෙල ඇට හතයි!"],
  ["Lightning is hotter than the surface of the Sun!", "අකුණු සැර ඉරේ පෘෂ්ඨයට වඩා උණුසුමයි!"],
  ["About 7 out of every 10 parts of Earth's surface are covered by water.", "පෘථිවි පෘෂ්ඨයෙන් කොටස් 10න් 7ක් පමණ වතුරෙන් වැහී තිබෙනවා."],
  ["Sri Lanka is an island famous for tea, elephants and beautiful beaches.", "ශ්‍රී ලංකාව තේ, අලි සහ ලස්සන වෙරළවලට ප්‍රසිද්ධ දූපතක්."],
  ["The Moon is slowly moving away from Earth, about as fast as your fingernails grow.", "සඳ පෘථිවියෙන් හෙමින් ඈත් වෙනවා, ඔබේ නියපොතු වැඩෙන වේගයෙන්ම."],
  ["A rainbow is really a full circle. From the ground we only see half of it.", "ඉන්ද්‍රධනුස සැබැවින්ම සම්පූර්ණ කවයක්. බිම සිට අපට පෙනෙන්නේ අඩක් පමණයි."],
  ["Ants can carry things much heavier than their own bodies!", "කුහුඹුවන්ට තමන්ගේ ශරීරයට වඩා බොහෝ බර දේවල් ඔසවන්න පුළුවන්!"],
  ["The number zero was first used as a real number in ancient India.", "බිංදුව සැබෑ සංඛ්‍යාවක් ලෙස මුලින්ම භාවිතා කළේ පුරාණ ඉන්දියාවේයි."],
  ["A snail has thousands of tiny teeth!", "ගොලුවෙකුට පුංචි දත් දහස් ගණනක් තියෙනවා!"],
  ["Sharks lived on Earth before trees did!", "ගස් ඇතිවෙන්න කලින් සිටම මෝරුන් පෘථිවියේ හිටියා!"]
];
PIP.jokes = [
  ["Why did the banana go to the doctor? Because it wasn't peeling well!", null],
  ["What do you call a sleeping dinosaur? A dino-snore!", null],
  ["Why was the math book sad? It had too many problems!", null],
  ["What has hands but can't clap? A clock!", "මට අත් තියෙනවා, නමුත් අත්පුඩි ගහන්න බෑ. මම කවුද? ඔරලෝසුව!"],
  ["Why did the cow go to space? To see the mooooon!", null],
  ["What do you call a bear with no teeth? A gummy bear!", null],
  ["Why can't a bicycle stand up by itself? It is two tired!", null],
  ["What has four legs but cannot walk? A table!", "මට පාද 4යි, නමුත් ඇවිදින්න බෑ. මම කවුද? මේසය!"],
  ["What is a cat's favourite colour? Purr-ple!", null],
  ["What has an eye but cannot see? A needle!", "මට ඇස් තියෙනවා, නමුත් බලන්න බෑ. මම කවුද? ඉඳිකටුව!"],
  ["I give light in the day, but I am not a lamp. What am I? The Sun!", "මම දවල් එළිය දෙනවා, නමුත් මම ලාම්පුවක් නෙවෙයි. මම කවුද? ඉර!"]
];
PIP.stories = [
  ["The Little Ant. A little ant wanted to carry a big leaf home. It tried and tried. At first it fell, but it did not give up. At last the ant got home. Keep trying and you will get there too!", "පුංචි කුහුඹුවා. පුංචි කුහුඹුවෙක් ලොකු කොළයක් ගෙදර අරන් යන්න ආසා කළා. ආයෙ ආයෙත් උත්සාහ කළා. මුලින් වැටුණත් අත්හැරියේ නෑ. අන්තිමේදී ගෙදර ගියා. උත්සාහ කරන්න, ඔබටත් පුළුවන්!"],
  ["The Brave Star. One night a small star felt very tiny next to the big Moon. Then a lost kitten looked up and followed the star's light home. Every little light matters!", "නිර්භීත තරුව. රෑක පුංචි තරුවකට ලොකු සඳ ළඟ තමන් ගොඩක් පුංචි කියලා හිතුණා. එතකොට අතරමං වූ පූස් පැටියෙක් තරුවේ එළියේ ගෙදර ගියා. හැම පුංචි එළියකටම වටිනාකමක් තියෙනවා!"],
  ["The Kind Elephant. An elephant saw a bird who could not reach the water. He gently lifted the bird with his trunk. The bird sang a happy song. Being kind makes everyone smile.", "කාරුණික අලියා. වතුර ළඟට යන්න බැරි කුරුල්ලෙක්ව අලියෙක් දැක්කා. ඌ හොඬවැලෙන් හෙමින් කුරුල්ලාව උස්සලා දුන්නා. කුරුල්ලා සතුටු ගීයක් ගායනා කළා. කරුණාව හැමෝටම සිනහ ගේනවා."],
  ["The Sharing Fox. A fox had two apples. He gave one to his friend. Later the friend shared some berries back. Sharing makes friendships grow.", "බෙදාගත් නරියා. නරියෙකුට ඇපල් දෙකක් තිබුණා. ඌ එකක් යාළුවාට දුන්නා. පස්සේ යාළුවා බෙරි ටිකක් බෙදා දුන්නා. බෙදාගැනීමෙන් මිත්‍රත්වය වැඩෙනවා."]
];
PIP.cheers = [
  ["Mistakes help your brain grow. You are doing great!", "වැරදි වලින් ඔබේ මොළය වැඩෙනවා. ඔබ ගොඩක් දක්ෂයි!"],
  ["Every expert was once a beginner. Keep going!", "හැම ප්‍රවීණයෙක්ම එක කාලයක ආධුනිකයෙක්. ඉදිරියට යන්න!"],
  ["Take a deep breath. You can do it, step by step.", "ගැඹුරින් හුස්ම ගන්න. පියවරෙන් පියවර ඔබට පුළුවන්."],
  ["I believe in you! Let's try again together.", "මම ඔබව විශ්වාස කරනවා! අපි එකට ආයෙත් උත්සාහ කරමු."],
  ["Hard things make you stronger. Want a hint?", "අමාරු දේවල් ඔබව ශක්තිමත් කරනවා. ඉඟියක් ඕනද?"],
  ["It's okay to feel stuck. Even Pip makes mistakes!", "හිරවුණා වගේ දැනෙන එක කමක් නෑ. පිප් වුණත් වැරදි කරනවා!"]
];
PIP.talk = {
  hello: ["Hi! I'm Pip. I can give hints, tell fun facts, jokes and stories, or help you practise. What would you like?", "හායි! මම පිප්. ඉඟි දෙන්න, විශේෂ කරුණු, විහිළු, කතන්දර කියන්න, පුහුණුවට උදව් කරන්න පුළුවන්. ඔබට මොකක්ද ඕන?"],
  thanks: ["You're welcome! 😊", "ඕනෑම වෙලාවක! 😊"],
  bye: ["Bye! See you soon!", "ආයුබෝවන්! ආයෙත් හමුවෙමු!"],
  fallback: ["I'm best at helping with learning, fun facts, jokes and stories. For other questions, please ask a grown-up! You can try one of these:", "මම ඉගෙනීම, විශේෂ කරුණු, විහිළු සහ කතන්දර ගැන උදව් කරන්න දක්ෂයි. වෙන ප්‍රශ්න සඳහා ලොකු කෙනෙකුගෙන් අහන්න! මේවායින් එකක් උත්සාහ කරන්න:"],
  safety: ["I'm sorry you feel that way. Please tell a trusted grown-up right now, like a parent, grandparent or teacher. They will want to help you. 💛", "ඔබට එහෙම දැනෙන එක ගැන මම කණගාටු වෙනවා. කරුණාකර දැන්ම විශ්වාසවන්ත ලොකු කෙනෙකුට, අම්මාට, තාත්තාට, සීයාට, ආච්චිට හෝ ගුරුවරයාට කියන්න. ඔවුන් ඔබට උදව් කරයි. 💛"],
  needQ: ["Start a question and I can give you a hint!", "ප්‍රශ්නයක් පටන් අරන් අහන්න, මම ඉඟියක් දෙන්නම්!"],
  removed: ["I took away one wrong answer for you!", "මම වැරදි පිළිතුරක් ඉවත් කළා!"],
  nomore: ["You can do it! Pick the answer you think is right.", "ඔබට පුළුවන්! හරි කියලා හිතෙන පිළිතුර තෝරන්න."],
  pickIsland: ["Pick any island and have fun! I'll be here if you need me.", "ඕනෑම දූපතක් තෝරලා විනෝද වෙන්න! ඕන වුණොත් මම මෙතන ඉන්නවා."]
};
const pt = a => a[S.lang === "si" && a[1] ? 1 : 0];
const pipIdx = {};
function pipNext(name, arr) { pipIdx[name] = pipIdx[name] === undefined ? rnd(0, arr.length - 1) : (pipIdx[name] + 1) % arr.length; return arr[pipIdx[name]]; }
let pipLog = [], pipRec = null;
const SAFE = /\b(hurt(s|ing)? me|hit(s|ting)? me|bully|bullied|scared|afraid|unsafe|alone|abuse|touch(es|ed)? me|kill|suicid\w*|run away|hate myself|hungry|crying)\b|බය|රිදවනවා|රිදෙනවා|තනියම|හිරිහැර|මරන්න|අඬනවා|බඩගිනි/i;
const SUBJ_WORDS = { spell: /spell|bee|අකුරු/, math: /math|number|ගණිත/, reading: /read|කියවී/, english: /english|ඉංග්‍රීසි/, science: /science|විද්‍යා/, world: /world|geograph|ලෝක/, logic: /puzz|logic|ප්‍රහේලි/, memory: /memory|මතක/, trace: /trace|draw|අඳින/ };
function pipIntent(raw) {
  const t = String(raw).toLowerCase().trim(); if (!t) return "fallback";
  if (SAFE.test(t)) return "safety";
  if (/\b(play|open|go to|start|let'?s|take me)\b|සෙල්ලම්|පටන්/.test(t)) for (const k in SUBJ_WORDS) if (SUBJ_WORDS[k].test(t)) return "nav:" + k;
  if (/\b(sad|give up|boring|bored|tired|hate)\b|වෙහෙසයි|එපා/.test(t)) return "cheer";
  if (/\bhint\b|\bhelp\b|\bstuck\b|\bclue\b|don'?t know|can'?t|උදව්|ඉඟි/.test(t)) return "hint";
  if (/explain|teach|how do (i|you)|how to|පැහැදිලි/.test(t)) return "explain";
  if (/\bagain\b|repeat|read (it|that)|say (it|that)|නැවත|ආයෙත්/.test(t)) return "reread";
  if (/\bfact\b|something interesting|කරුණ|විශේෂ/.test(t)) return "fact";
  if (/joke|funny|laugh|විහිළු|හාස්‍ය/.test(t)) return "joke";
  if (/story|tale|කතා/.test(t)) return "story";
  if (/practi[sc]e|weak|what should i|පුහුණු/.test(t)) return "practice";
  if (/how am i|my stars|progress|score|streak|තරු|ප්‍රගති/.test(t)) return "status";
  if (/^(hi|hello|hey|good (morning|evening|afternoon))\b|හායි|ආයුබෝවන්/.test(t)) return "hello";
  if (/thank/.test(t) || /ස්තූති/.test(t)) return "thanks";
  if (/\bbye\b|see you|ගිහින් එන්නම්/.test(t)) return "bye";
  return "fallback";
}
function pipInQuiz() { return !!(R && R.q && R.k !== "memory" && R.k !== "trace" && R.k !== "spell"); }
function pipHint() {
  if (R && R.k === "spell") { const e = spellHint(); return { text: e || pt(PIP.tips.spell) }; }
  if (R && (R.k === "memory" || R.k === "trace")) return { text: pt(PIP.tips[R.k]) };
  if (!pipInQuiz()) return { text: pt(PIP.talk.needQ) };
  const q = R.q; q.hintN = (q.hintN || 0) + 1;
  if (q.hintN === 1) return { text: pt(PIP.tips[q.topic] || PIP.tips._default) };
  const opts = [...document.querySelectorAll(".opt")].filter((b, i) => i !== q.answer && !b.classList.contains("bad") && b.style.pointerEvents !== "none");
  if (opts.length > 1 && !R.locked) { const b = pick(opts); b.classList.add("bad"); return { text: pt(PIP.talk.removed) }; }
  return { text: pt(PIP.talk.nomore) };
}
function pipReply(intent) {
  const L_ = L();
  if (intent.startsWith("nav:")) { const k = intent.slice(4); return { text: `${L_[k]}! 🚀`, act: { play: k } }; }
  switch (intent) {
    case "safety": return { text: pt(PIP.talk.safety) };
    case "hint": return pipHint();
    case "explain": { const tp = pipInQuiz() ? R.q.topic : (R && PIP.tips[R.k] ? R.k : null); if (!tp) return { text: pt(PIP.talk.needQ) }; return { text: pt(PIP.tips[tp]) + (PIP.ex[tp] ? " " + pt(PIP.ex[tp]) : "") }; }
    case "reread": if (pipInQuiz()) { const q = R.q; return { text: q.passage ? q.passage + " " + q.text : (q.say || q.text), speak: q.say || q.text, lang: q.lang }; } return { text: pt(PIP.talk.needQ) };
    case "fact": return { text: pt(pipNext("fact", PIP.facts)) };
    case "joke": return { text: pt(pipNext("joke", PIP.jokes.filter(x => S.lang !== "si" || x[1]))) };
    case "story": return { text: pt(pipNext("story", PIP.stories)) };
    case "cheer": return { text: pt(pipNext("cheer", PIP.cheers)) };
    case "practice": { const w = weakest()[0]; if (w) return { text: `${topicLabel(w.t)} 🎯 — ${S.lang === "si" ? "අපි එකට පුහුණු වෙමු!" : "let's practise it together!"}`, btn: { focus: w.k + "|" + w.t, label: `🎯 ${L_.practice}: ${topicLabel(w.t)}` } }; return { text: pt(PIP.talk.pickIsland) }; }
    case "status": { const rounds = ["math", "reading", "english", "science", "world", "logic", "memory", "spell", "trace"].reduce((n, k) => n + S.done[k], 0);
      return { text: S.lang === "si" ? `ඔබට තරු ${S.stars}ක්, දින ${S.streak}ක අඛණ්ඩ ක්‍රීඩාවක් සහ වට ${rounds}ක් ඇත. නියමයි!` : `You have ${S.stars} stars, a ${S.streak}-day streak and you have played ${rounds} rounds. Great work!` }; }
    case "hello": return { text: pt(PIP.talk.hello) };
    case "thanks": return { text: pt(PIP.talk.thanks) };
    case "bye": return { text: pt(PIP.talk.bye) };
    default: return { text: pt(PIP.talk.fallback), suggest: true };
  }
}
function pipChips() {
  const c = []; if (pipInQuiz()) c.push(["hint", L().chHint], ["reread", L().chReread], ["explain", L().chExplain]); else if (R && R.k === "spell") c.push(["hint", L().chHint]);
  c.push(["practice", L().chPractice], ["fact", L().chFact], ["joke", L().chJoke], ["story", L().chStory], ["status", L().chStatus], ["cheer", L().chCheer]); return c;
}
function pipPaint() {
  const lg = document.getElementById("piplog"); if (!lg) return;
  lg.innerHTML = pipLog.map(m => `<div class="pm ${m.who}">${esc(m.text)}${m.btn ? `<br><button class="btn" style="font-size:1rem;min-height:44px;padding:8px 14px;margin-top:6px" data-focus="${esc(m.btn.focus)}">${esc(m.btn.label)}</button>` : ""}</div>`).join("");
  if (pipLiveText) lg.innerHTML += `<div class="pm me live">${esc(pipLiveText)}</div>`;
  lg.scrollTop = lg.scrollHeight;
  const ch = document.getElementById("pipchips"); if (ch) ch.innerHTML = pipChips().map(([k, label]) => `<button class="chip" data-pipq="${k}">${label}</button>`).join("");
}
function pipSay(rep) {
  pipLog.push({ who: "pip", text: rep.text, btn: rep.btn }); if (pipLog.length > 30) pipLog.shift(); pipPaint();
  if (rep.suggest) pipLog.push({ who: "pip", text: "💡 " + pipChips().slice(-6).map(x => x[1]).join(" · ") });
  say(rep.speak || rep.text, rep.lang || undefined);
  if (rep.act && rep.act.play) setTimeout(() => { closeModal(); startRound(rep.act.play); }, 900);
}
const chatOn = () => !!(S.chat && window.PIP_CHAT_URL);
let pipHist = [], pipBusy = false;
async function pipAI(text) {
  if (pipBusy) return; pipBusy = true;
  pipHist.push({ role: "user", content: text }); pipHist = pipHist.slice(-6);
  pipLog.push({ who: "pip", text: "…" }); pipPaint();
  let reply = "";
  try {
    const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch(window.PIP_CHAT_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: pipHist, lang: S.lang }), signal: ctl.signal });
    clearTimeout(tm); const d = await r.json(); reply = r.ok && d.reply ? String(d.reply) : "";
  } catch (e) {}
  pipLog.pop(); pipBusy = false;
  if (!reply) { pipHist.pop(); return pipSay({ text: L().chatFail }); }
  pipHist.push({ role: "assistant", content: reply }); pipSay({ text: reply });
}
function pipHandle(text) {
  pipLog.push({ who: "me", text }); const it = pipIntent(text);
  if (it === "fallback" && chatOn()) { pipPaint(); return pipAI(text); }
  pipSay(pipReply(it));
}
function pipSend() { const i = document.getElementById("pipin"); if (!i) return; const t = i.value.trim(); if (!t) return; i.value = ""; pipHandle(t); }
function pipAsk(key) { pipSay(pipReply(key)); }
function pipOpen() {
  const hat = S.hat ? `<span class="hat" style="font-size:.9rem;top:-.55em">${S.hat}</span>` : "";
  const mic = S.mic && (window.SpeechRecognition || window.webkitSpeechRecognition) ? `<button class="icon-btn micbtn" data-act="pipmic" id="micbtn" aria-label="${L().micTip}">🎤</button>` : "";
  pipLog = [{ who: "pip", text: pt(PIP.talk.hello) }]; pipHist = []; pipBusy = false;
  const box = chatOn() ? `<div class="pipin"><input id="pipin" type="text" maxlength="200" autocomplete="off" placeholder="${L().typeHere}"><button class="btn" data-act="pipsend" aria-label="send" style="font-size:1.2rem;min-height:46px;min-width:52px;padding:6px 14px">➤</button></div><small class="pipnote">${L().chatNote}</small>` : "";
  modal(`<div class="pipchat"><div class="piphead"><div class="pipav">${hat}${S.avatar}</div><b>Pip</b><span style="flex:1"></span>${mic}<button class="icon-btn" data-act="pipclose" aria-label="${L().close}">✕</button></div><div class="piplog" id="piplog" aria-live="polite"></div><div class="pipchips" id="pipchips"></div>${box}</div>`);
  pipPaint(); say(pt(PIP.talk.hello));
}
// Voice: listen until she stops talking, show the words live, then answer ONCE with the whole sentence.
let pipLiveText = "";
const pipLive = t => { pipLiveText = t; pipPaint(); };
const pipMerge = (a, b) => !a ? b : b.startsWith(a) ? b : a.endsWith(b) ? a : a + " " + b; // some phones repeat/cumulate results
function pipMic() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, b = document.getElementById("micbtn"); if (!SR) return;
  if (pipRec && pipRec.__on) { try { pipRec.stop(); } catch (e) {} return; } // tap again = "I'm done"
  try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} // do not hear Pip's own voice
  const r = pipRec = new SR(); r.__on = true; r.lang = S.lang === "si" ? "si-LK" : "en-US"; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
  let fin = "", live = "", timer = null, answered = false;
  const quiet = ms => { clearTimeout(timer); timer = setTimeout(() => { try { r.stop(); } catch (e) {} }, ms); };
  const done = () => { if (answered) return; answered = true; r.__on = false; clearTimeout(timer); const t = (pipMerge(fin, live) || "").trim(); pipLive(""); const b2 = document.getElementById("micbtn"); if (b2) b2.textContent = "🎤";
    if (t) pipHandle(t); else { pipLog.push({ who: "pip", text: L().notHeard }); pipPaint(); } };
  if (b) b.textContent = "🎙️"; pipLive("🎙️ " + L().listening); quiet(7000);
  r.onresult = e => { let f = "", i = ""; for (let k = 0; k < e.results.length; k++) { const t = e.results[k][0].transcript; if (e.results[k].isFinal) f = pipMerge(f, t.trim()); else i += t; }
    fin = f; live = i.trim(); pipLive("🎙️ " + (pipMerge(fin, live) || L().listening)); quiet(1800); };
  r.onerror = () => { done(); };
  r.onend = done;
  try { r.start(); } catch (e) { done(); }
}
