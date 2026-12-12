# Second Look / Segunda Mirada — Requirements & Design (v0.1)

*Working name. "Take a second look before you click, pay, or reply."*

## 1. Problem
Non-technical people receive scam texts, emails and messages every week. The free
checkers that exist are mostly funnels into paid security products, send your
message to a company's servers, and treat Spanish as a translation.

## 2. Users
- Primary: non-technical adults in the US, including older adults and
  Spanish-speaking families.
- Secondary: a trusted helper (adult child, friend) who sends them the link.

## 3. Scope — v0.1
| In | Out (later releases) |
|---|---|
| Paste a message or link, get a verdict | Screenshot / photo reading (OCR) |
| English + Spanish, one-tap switch, auto-detect | AI-based analysis |
| Plain-language red flags with explanations | "I've been hacked" recovery guide |
| Tailored "what to do now" steps | Security checkup, family helper |
| Works on any phone/computer, installable to home screen, works offline | Accounts, history, sync |

## 4. Functional requirements
- FR1 User pastes text (message, email, link) and taps **Check it**.
- FR2 The app detects red flags in the message text and in any links.
- FR3 The app returns one of three verdicts:
  - **High risk** – "This looks like a scam."
  - **Caution** – "Some warning signs. Double-check before you act."
  - **Low risk** – "No common warning signs found. That does not mean it is safe."
- FR4 Each red flag found is listed with a one-sentence plain explanation.
- FR5 The app shows next steps tailored to the type of scam detected, plus
  "If you already clicked, replied, or paid" steps.
- FR6 Interface language follows the device language, can be switched any time,
  and verdicts work on messages in either language regardless of interface language.
- FR7 "Try an example" buttons let people see how it works safely.

## 5. Non-functional requirements
- **Privacy:** all analysis runs on the device. No server, no analytics, no
  cookies, no storage of pasted text. This is stated on screen.
- **Never says "safe."** Low-risk wording always tells the user to verify.
- **Accessibility:** base text 18px+, high contrast, works with screen readers
  (result announced via live region), large tap targets (48px+), no jargon.
- **Cost:** $0 to run (static hosting).
- **Performance:** verdict in under 100 ms; page under 100 KB.

## 6. Architecture
```
index.html  (UI shell)
src/i18n.js   – all user-facing text, EN + ES
src/rules.js  – red-flag rules: patterns (EN+ES), weight, category, explanation
src/engine.js – analyze(text) → { score, level, flags[], categories[], links[] }
src/app.js    – UI wiring
scripts/build.js – inlines everything into dist/index.html (single file)
tests/        – node:test suite of real-world-style scam and legit messages
```
Engine has no dependencies and runs in both browser and Node, so it is unit-tested.

### Scoring
Each rule has a weight (1 = weak, 2 = moderate, 3 = strong). A rule counts once.
- Score ≥ 5, or any "critical" rule (gift cards/crypto payment, asking for a
  verification code, family emergency + money) → **High risk**
- Score 2–4 → **Caution**
- Score 0–1 → **Low risk**

## 7. Testing
- Automated: ≥ 15 scam samples and ≥ 8 legitimate samples across EN/ES.
  Pass criteria: every scam sample ≥ Caution, ≥ 90% of scam samples High;
  no legitimate sample rated High.
- Manual: phone-width layout, language switch, screen reader announcement.

## 8. Release plan
- v0.1 rules-based checker
- v0.2 reported-scam-site list (public feeds, rebuilt every 6 hours, checked on the device) 
- v0.3 screenshot upload, read on the device in English and Spanish (this release)
- v0.2 screenshot reading on-device, more scam patterns from user feedback
- v0.3 "I've been hacked" guide
- v0.4 optional AI second opinion (funded, rate-limited)
