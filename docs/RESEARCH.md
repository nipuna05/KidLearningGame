# Research: designing a learning game for children under 10 (international audience)

Method: two web searches plus established child-UX practice. I did not read every source's full text; claims marked *(unverified)* are common practice that I did not confirm in a source.

## Evidence found
| Finding | Source |
|---|---|
| Game-based learning in early childhood shows moderate-to-large effects on cognitive, social, emotional, motivation and engagement outcomes (2024 review). | [PMC11018941](https://pmc.ncbi.nlm.nih.gov/articles/PMC11018941/) |
| Engaging commercial-game traits can be embedded in educational tools (study of 120 children aged 9–10). | [Smart Learning Environments, 2019](https://link.springer.com/doi/10.1186/s40561-019-0085-2) |
| Intrinsic motivation + a framing narrative work for ages 6–10 (Beanstalk, 64 children). | [CMU ENGAGE](https://www.cs.cmu.edu/~spdow/files/ENGAGE-Beanstalk-IGIC13.pdf) |
| Children disengage when games ignore their preferences/needs/limits; study them before designing. | [UGA thesis](https://openscholar.uga.edu/record/21438) |
| Touch targets for young children ≥ 2 cm × 2 cm; favour tap, swipe, drag; avoid pinch/multi-finger. | [NN/g](https://www.nngroup.com/articles/children-ux-physical-development/), [Google](https://developers.google.com/building-for-kids/designing-engaging-apps) |
| Rule of thumb: ≥ 75 px tap targets, 18–19 px+ text. | [Smashing Magazine](https://www.smashingmagazine.com/2024/02/practical-guide-design-children/) |
| COPPA (US, under 13) needs verifiable parental consent before collecting personal data; GDPR-K applies in the EU. | [MIT paper](https://people.csail.mit.edu/ilaria/papers/LiccardiPST14.pdf), [BIK checklist](https://better-internet-for-kids.europa.eu/sites/default/files/POC%20checklists/POCC_checklist_2022.pdf) |

**Gap:** I found no study of long-term retention for under-10s. Treat retention mechanics as hypotheses to test with real children.

## Design principles and how the game applies them
| Principle | In the game |
|---|---|
| Short sessions (young attention spans) *(unverified)* | 5-question rounds, ~2 minutes; a stretch-break prompt after 15 min of play. |
| No failure state | A wrong answer fades out and the child retries; after two misses the answer is shown kindly. No lives, no timers, no loss of stars. |
| Competence (feeling clever) | Adaptive difficulty per subject: ≥80% first-try accuracy levels up, <40% eases off. Keeps the challenge near the child's ability. |
| Immediate, varied feedback | Sound, confetti, rotating praise, combo counter at 3+ in a row. |
| Narrative and character | Pip the companion (choose a friend, dress them with hats). Learning is "exploring islands". |
| Collection and goals | Sticker book (24), hat shop paid with stars, ranks (Seedling → Explorer → Champion). |
| Gentle habit loop | Daily gift and a day-streak counter; streak only counts up, nothing punishes a missed day. |
| Variety fights boredom | 4 subjects, several question types each, randomly generated so rounds differ. |
| Motor-friendly UI | Large buttons (≥ 96 px), tap only, no drag/pinch needed, reduced-motion respected. |
| Pre-readers | Every question is read aloud (browser speech synthesis) with a 🔊 replay; emoji-based visuals. |
| International | All text in `js/i18n.js`; English + Sinhala included, built to add more. Digits and emoji are language-neutral. |
| Safety and privacy | No accounts, ads, analytics or network calls. Progress stays in localStorage. Parent corner behind a multiplication gate. |

## Known limits / next steps
- Sinhala strings and voice need review by a native speaker/teacher. Speech depends on the device having an `si-LK` voice; otherwise the game is silent but still playable.
- Sinhala reading uses picture-word and category tasks only; letter-level Sinhala tasks need proper akshara data.
- Test with real children aged 4–9 (see the age bands in NN/g: 3–5, 6–8, 9–12), then tune level thresholds.
- Ideas: more languages (Hindi, Arabic with RTL, Spanish), more mini-games (drag-and-drop, memory match), curriculum alignment, a parent weekly summary, PWA icons/manifest.
- Compliance: because nothing is collected, COPPA/GDPR-K exposure is minimal, but confirm with a legal review before adding any analytics or accounts.

## Update: curriculum alignment (v2)
- Added Cambridge Primary-style progression (Foundation, Stage 1–6) and Young Learners English steps (Starters = Pre-A1, Movers = A1, Flyers = A2) as a 5-level ladder across all subjects, plus a stage picker so a child starts at the right level.
- New islands: **English** (grammar, vocabulary, spelling, synonyms/antonyms, listening, comprehension) for ESL and general-English learners, and **World** (geography, capitals, global awareness) for international-school learners.
- Question content is written from common primary-curriculum topics, not copied from any exam material. It has not been reviewed by a teacher or checked against an official syllabus: do that before using it for assessment. *(unverified alignment)*

## Content review (build 12)
All question banks (about 160 science, 130 world, 120+ grammar, plus spelling, synonyms, vocabulary and passages) were audited by independent AI reviewers for wrong or ambiguous answers, level mismatches and unclear emoji. No wrongly marked answers were found; about 18 minor issues (ambiguous wording, borderline options, emoji clarity, one capital city that may change) were fixed. This is an AI review, not a teacher's or subject expert's sign-off: a teacher should still spot-check before classroom use. Reworded questions lost their Sinhala translation (they show in English until retranslated). UK spelling is used in English content.
