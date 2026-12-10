// "What's new" page. Add the newest entry at the TOP when you release (b = BUILD number as a number).
// Shown once to players who already used an older version (not on a first install). Same code runs in the web and the app-store version.
const WHATSNEW = [
  { b: 52, en: ["🧾 Forgot a PIN? Use your recovery code", "💾 Back up and restore everything from the grown-ups menu (More tab)"], si: ["🧾 PIN අමතකද? ප්‍රතිසාධන කේතය භාවිතා කරන්න", "💾 ලොකු අයගේ මෙනුවෙන් (තවත් ටැබය) සියල්ල උපස්ථ කර ප්‍රතිසාධනය කරන්න"] },
  { b: 43, en: ["🎨 Brighter, bouncier buttons everywhere, and a clearer first screen"], si: ["🎨 සෑම තැනම වඩා දීප්තිමත් බොත්තම්, සහ පැහැදිලි පළමු තිරයක්"] },
  { b: 42, en: ["🧭 A tidier grown-ups panel with tabs: Progress, Settings, Sound & Pip, More"], si: ["🧭 ටැබ සහිත වඩා පිළිවෙළ ලොකු අයගේ පැනලය: ප්‍රගතිය, සැකසුම්, ශබ්ද සහ පිප්, තවත්"] },
  { b: 41, en: ["👪 Create a parent account: it keeps the kids together and its PIN opens the grown-ups panel"], si: ["👪 දෙමාපිය ගිණුමක් සාදන්න: ළමයින් එකට තබයි, එහි PIN එකෙන් ලොකු අයගේ පැනලය විවෘත වේ"] },
  { b: 38, en: ["🎈 Play as a guest (progress not saved), and 🔒 an optional 4-digit PIN for each player"], si: ["🎈 අමුත්තෙකු ලෙස සෙල්ලම් කරන්න (ප්‍රගතිය සුරැකෙන්නේ නැත), සහ 🔒 එක් එක් ක්‍රීඩකයාට විකල්ප PIN එකක්"] },
  { b: 37, en: ["🗣️ Choose Pip's voice: female, male or any voice on your device (grown-ups panel)"], si: ["🗣️ පිප්ගේ හඬ තෝරන්න: ගැහැණු, පිරිමි හෝ උපාංගයේ ඇති ඕනෑම හඬක් (ලොකු අයගේ පැනලය)"] },
  { b: 36, en: ["✏️ Grown-ups can now make their own quizzes (grown-ups panel → My quizzes). They show up on the home screen"], si: ["✏️ ලොකු අයට දැන් තමන්ගේම ප්‍රශ්නාවලි සෑදිය හැක (ලොකු අයගේ පැනලය → මගේ ප්‍රශ්නාවලි). ඒවා මුල් තිරයේ පෙනේ"] },
  { b: 27, en: ["🐝 New game: Spelling Bee! Listen to the word, then tap the letters to spell it"], si: ["🐝 නව ක්‍රීඩාව: වචන අකුරු! වචනය අහලා අකුරු ඔබලා හදන්න"] },
  { b: 23, en: ["📤 Share Pip with friends from the grown-ups panel (WhatsApp, Facebook, X, Telegram, email or any app)"], si: ["📤 ලොකු අයගේ පැනලයෙන් පිප් යාළුවන් සමඟ බෙදාගන්න (WhatsApp, Facebook, X, Telegram, ඊමේල් හෝ ඕනෑම යෙදුමක්)"] },
  { b: 20, en: ["🎵 New sound styles: Classic, Bubbles, Bells, Game and Birds", "🐱 Animal sounds when you answer an animal question, and a cheer after a great round"], si: ["🎵 නව ශබ්ද විලාස: සාමාන්‍ය, බුබුළු, සීනු, ක්‍රීඩා සහ කුරුල්ලන්", "🐱 සත්ව ප්‍රශ්නයකට පිළිතුරු දුන් විට සත්ව ශබ්ද සහ හොඳ වටයකට පසු ජයගී"] },
  { b: 19, en: ["👪 A tidier grown-ups panel with a close button at the top"], si: ["👪 වඩා පිළිවෙළ ලොකු අයගේ පැනලය, උඩින් වසන්න බොත්තමක් සමඟ"] },
  { b: 18, en: ["💬 Pip can now chat about anything. A grown-up switches it on in the grown-ups panel"], si: ["💬 පිප්ට දැන් ඕනෑම දෙයක් ගැන කතා කළ හැක. ලොකු කෙනෙකු ලොකු අයගේ පැනලයේ එය සක්‍රිය කළ යුතුයි"] },
  { b: 14, en: ["👥 Players: several kids can share one device, each with their own stars and levels", "💡 Ask Pip: hints, fun facts, jokes and stories (tap the 💬 button)"], si: ["👥 ක්‍රීඩකයින්: එකම උපාංගයේ ළමයින් කිහිප දෙනෙකුට තමන්ගේම තරු සහ මට්ටම් සමඟ සෙල්ලම් කළ හැක", "💡 පිප්ගෙන් අහන්න: ඉඟි, විශේෂ කරුණු, විහිළු සහ කතන්දර (💬 බොත්තම ඔබන්න)"] }
];
