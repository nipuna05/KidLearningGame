# Pip's Learning Adventure

A supportive learning app: it backs up what children learn at school and at home (it does not replace teaching or a curriculum). A browser game for children aged 4–10: Maths, Reading, English, Science, World, Puzzles, a Memory match game and finger Tracing, with adaptive difficulty, rewards and a friendly companion. UI in English and Sinhala.

**Play online:** https://nipuna05.github.io/KidLearningGame/
**Run locally:** open `index.html`, or `python -m http.server` and visit http://localhost:8000. No build step, no dependencies.

## Who it is for
- **International-school and Cambridge Primary-style students**: 5 levels per subject mapped to Foundation, Stage 1–2, 3–4, 5 and 6 topics (times tables, division, place value, rounding, fractions, perimeter, decimals; science strands; geography and capitals).
- **English learners (Young Learners style, Pre-A1 to A2) and general English students**: grammar, vocabulary, spelling, synonyms/antonyms, minimal-pair and time listening, short reading passages.
- **General learners**: the stage picker sets the starting level; the game then adapts per subject (80%+ first-try moves up, under 40% eases off).

| Level | Stage | English step |
|---|---|---|
| 1 | Foundation (4–5) | Pre-A1 |
| 2 | Stage 1–2 (6–7) | Starters |
| 3 | Stage 3–4 (7–8) | Movers |
| 4 | Stage 5 (9) | Flyers |
| 5 | Stage 6 (10) | A2+ |

This is an independent project. It follows commonly taught topics and is **not** an official or endorsed Cambridge product.

## Files
`js/i18n.js` text/translations · `js/content.js` question banks and generators · `js/app.js` game, rewards, storage · `docs/RESEARCH.md` research and design rationale.

Privacy: everything stays on the device (localStorage). No accounts, ads or tracking.

## Known limits
English-subject content is English only. Science and World questions have Sinhala translations (a few fall back to English). **The Sinhala translations were machine-written and need review by a native speaker or teacher before classroom use.** Sinhala text needs native-speaker review. Content should be checked by a teacher against your syllabus.

## Devices
Web version first: works in any modern desktop or mobile browser, with touch-friendly controls (large tap targets, no double-tap zoom, finger tracing, light vibration feedback where supported) and layouts for phones, tablets and landscape. It can be added to a phone's home screen as a web app. A packaged mobile app is planned for later.

## Progress report
The Parents corner has a printable progress report (print or save as PDF) and a "Share summary" button (uses the phone share sheet, or copies text). Nothing is sent anywhere automatically.

## Testing
Open `tests/e2e.html` in a browser (from the repo folder, or serve it with `python -m http.server` and visit /tests/e2e.html). It plays the real game with simulated clicks and touches across every island, in English and Sinhala, and prints PASS/FAIL for about 100 checks (rounds, wrong answers, rewards, shop, parents' corner, language switch, reset, layout overflow, touch-target size, scrolling). It uses its own storage key, so it does not touch real progress. Takes about a minute. Question generators were also checked separately over ~24,000 sampled questions.

## Ask Pip (build 13)
A 💬 button in the top bar opens an **offline** helper: tap-to-ask chips (hint, say it again, explain, practise, fun fact, joke, story, my stars, cheer me up) plus optional voice. Hints never reveal the answer; a second/third hint removes wrong options. Practise starts a round on the weakest topic. All replies are written in the app (English + Sinhala) — no AI service, nothing leaves the device. Voice is **off by default** (parent switch in the grown-ups panel) because browser speech recognition may send audio to its provider. Words about being hurt/scared get a "tell a trusted grown-up" reply. Open-ended chat about anything is deliberately not offered: it needs a server-hosted AI with child-safety filters and parent consent (a later phase).

## Players (build 14)
Up to 6 kids can share one device. Home → 👥 Players switches or adds a player; each has their own name, stars, level, stickers and report. A grown-up can remove a player in the grown-ups panel. Everything stays in this browser's local storage.

## Android app (Capacitor)
The same web game is packaged as an Android app with Capacitor. The `android/` and `www/` folders are generated, not committed. Icon and splash come from `assets/` (generated into the app by `@capacitor/assets`).
- **Get an APK without installing anything:** GitHub → Actions → "Android build" → Run workflow, then download the `pips-adventure-android` artifact (debug APK for testing; unsigned release APK/AAB too).
- **Signed release for Play Store testing:** create a keystore once (`keytool -genkeypair -v -keystore release.jks -alias pip -keyalg RSA -keysize 2048 -validity 10000`), keep it somewhere safe and backed up (losing it means you can never update the app), then add repo secrets `ANDROID_KEYSTORE_B64` (`base64 release.jks`), `ANDROID_KEYSTORE_PASSWORD` and `ANDROID_KEY_ALIAS`. The workflow then also outputs `pips-release.apk` and `pips-release.aab` (the signing step is untested until a keystore exists).
- **Locally:** needs Node, JDK 17+ and the Android SDK: `npm install`, `npm run android:add`, then open `android/` in Android Studio.
- Inside the app, read-aloud works; the microphone button stays hidden because Android WebView has no speech recognition.
- **Before the Play Store:** privacy policy is at `privacy.html` (draft, needs review), plus the Play "Designed for Families" declaration, data-safety form, screenshots and a store description.

## Open chat with Pip (build 17, optional)
Kids can type or say any question to Pip. It uses an AI model through a small Cloudflare Worker in `worker/` (free Cloudflare AI by default, no API key needed; no key ever goes in the app). It is **hidden until you deploy the Worker and set `PIP_CHAT_URL` in `js/config.js`**, and then **off by default**: a grown-up must switch it on in the grown-ups panel. Built-in answers (hints, jokes...) and safety words are always handled on the device first. See `worker/README.md` for deployment, safety rules and limits.

## Sounds (build 20)
Grown-ups panel → Sound style: Classic, Bubbles, Bells, Game or Birds (tap / right / wrong / win sounds). "Animal sounds and cheers" plays a short synthesised animal noise after a correct answer about a cat, dog, cow, sheep, duck, bird, frog, lion, elephant, horse, mouse, monkey or pig, and a crowd cheer after a good round. All sounds are generated in the browser (no audio files, no downloads). They are simple synth approximations and have only been tested for errors, not by ear on a phone.

## "What's new" page (build 21)
After an update, returning players see a one-time "What's new" page (up to the 3 newest entries since the version they last used; nothing on a first install). Grown-ups can reopen it from the panel. **When you release: bump `BUILD` in `js/app.js`, the `?v=` numbers and the cache name in `sw.js`, and add an entry at the top of `js/whatsnew.js`** (English + Sinhala). The same code runs in the web and Android/app-store versions; for the Play Store also write the "what's new" text in the store listing.

## Spelling Bee (build 27)
New island: Pip says a word and shows a picture; the child taps letters to spell it (each tapped letter is spoken, a phonics aid). 5 levels from 3-letter words (cat, sun) to 8-9 letter words (elephant, umbrella); extra "distractor" letters appear from level 2. Three tries, then the word is spelled out loud. Stars, levels, weak-area tracking and Pip's hint (a glowing next letter) work like the other games. Word lists are in `js/spell.js`. Words are English; spoken with the device's English voice.

## My quizzes (build 36)
Grown-ups panel → ✏️ My quizzes: write your own multiple-choice quizzes (name, picture, questions with 1–3 wrong answers; or paste many lines as `question | correct | wrong | wrong`). Limits: 4 quizzes, 40 questions each, short texts. Each quiz with 3+ questions appears as an island on the home screen for every player on the device; rounds use the normal stars, stickers and weak-area report (grouped under the quiz name). Stored only on this device (`<key>-quizzes` in localStorage), no upload. Code in `js/custom.js`.
