# ScamShield — Pause. Verify. Stay Safe.

**An AI-powered intervention assistant that helps people spot digital arrest and authority impersonation scams before money or data is lost.**

---

## Chosen Vertical

- **Stage:** **Hook Stage** (when a scammer makes first contact by call, video call, SMS, or WhatsApp and pushes the victim toward immediate compliance).
- **Focus:** Digital arrest and authority impersonation (fake CBI/police/ED/customs/court/TRAI, bank KYC/OTP traps, courier penalties), plus pressure, urgency, and secrecy tactics.
- **Target Users:** Elderly parents, first-time smartphone users, students, and job seekers who are scared, rushed, and often told not to tell anyone.

---

## Problem

Scammers win by keeping victims **rushed** and **alone**. In "digital arrest" and impersonation scams, callers threaten immediate arrest, freezing of bank accounts, or drug-parcel warrants while ordering the target to stay on a live video call and hide the call from family. Under panic, victims cannot tell a genuine bank alert from a trap and end up sharing OTPs or transferring life savings before speaking to anyone they trust.

---

## Approach and Logic

ScamShield is **not a chatbot** and **not a black-box classifier**. It is a deterministic-first **intervention assistant** whose guidance adapts to the user's real-time situation:

1. **Pause:** Three simple Yes/No **SafePause** questions (`onCallNow`, `sharedCredentials`, `sentMoney`) capture what is happening right now.
2. **Verify with Evidence:** Deterministic local pattern rules (`prescan.ts`) run first. Gemini (`@google/genai`) extracts structured evidence across text (including Hinglish, Tamil, Hindi, etc.) and up to 2 screenshots, returning plain-English explanations. Every AI text quote is verified against the submitted text (`evidence.ts`); hallucinated quotes are dropped, and screenshot quotes are clearly tagged **"Seen in screenshot"**.
3. **Deterministic Authority:** Deterministic rules and `computeRisk` (`risk.ts`) make the final risk decision. AI can add verified signals, **never** lower risk below the local pre-scan level.
4. **Fail-Safe Resilience:** If Gemini is unavailable (missing key, timeout after 15 s, rate limit, invalid JSON, schema mismatch, or network error), `/api/analyze` smoothly falls back to `quick_check` mode using local rules and SafePause answers.
5. **People (Family Shield):** Generates a privacy-safe alert message (no OTPs, account numbers, or raw scam text) that the user can review and share via WhatsApp (`wa.me`) with one tap—never auto-sent.

---

## Decision Logic

| SafePause Answers | Signals & Category | Risk Level | First Action Step |
| --- | --- | --- | --- |
| `onCallNow = true` | `digital_arrest` or `authority_impersonation` + `stay_on_call` | **HIGH** | **1. Hang up now** (then Do not pay / Verify / Family Shield) |
| `sentMoney = true` | Any warning signal (e.g., `money_request`, `too_good_to_be_true`) | **HIGH** | **1. Call 1930 right now** (`tel:1930`) + call bank via card/passbook |
| `onCallNow = true`, `sentMoney = true` | Any warning signal | **HIGH** | **1. Hang up now** → **2. Call 1930 right now** |
| `sharedCredentials = true` | Any warning signal | **HIGH** | **1. Secure your accounts** (block card/UPI, change PIN/password) |
| All `false` | `credential_request`, OR `money_request` + (`threat`/`urgency`/`authority`/`secrecy`), OR `digital_arrest` | **HIGH** | **1. Do not pay, share OTP/PIN, or click links** |
| `onCallNow = true` or all `false` | >= 2 distinct signals, OR 1 of (`money_request`, `authority_impersonation`, `suspicious_link`, `threat`, `too_good_to_be_true`), OR `prompt_injection_attempt` | **MEDIUM** | **1. Hang up now** (if on call) or **Do not pay / share OTP / click links** |
| All `false` | No warning signs (including legitimate `"Your OTP is ... Do not share"` alerts) | **LOW** | **1. Verify independently** → **2. Pause and check with family** |

*Note: ScamShield never labels any message `"SAFE"`. Low-risk results state: `"No strong warning signs found. Still verify independently before acting."`*

---

## How It Works

1. User optionally taps a sample scenario or answers the **3 SafePause questions**.
2. User pastes a suspicious message (any language) and/or uploads up to 2 screenshots (resized client-side to max `1280px` JPEG).
3. Client sends `POST /api/analyze`.
4. Server validates headers, JSON, schema, and image magic bytes, enforces rate limits, runs deterministic `runPrescan`, and calls Gemini with untrusted-data delimiters and a 15-second timeout.
5. Server verifies AI quotes (`verifyEvidence`), merges signals (`mergeSignals`), computes authoritative risk (`computeRisk`), builds a max-7-step action plan (`buildActionPlan`), attaches static authority verification advice (`getVerifyAdvice`), and builds a safe WhatsApp alert (`buildFamilyMessage`).
6. UI displays the Risk Badge, Read Aloud button, ordered action steps, verified signal cards, verification tips, Family Shield, and sticky Emergency Help (`1930` + `cybercrime.gov.in`).

---

## Architecture

```text
Browser UI (React / Next.js App Router)
  ├── Client resize (<canvas> <= 1280px JPEG) & useAnalyze (AbortController)
  └── POST /api/analyze (JSON, <= 4 MB)
        ├── 1. Method & content-length check (405 / 413)
        ├── 2. Zod validation + magic-byte image check (400 / 413 / 415)
        ├── 3. Sliding-window rate limit (10 req/min/IP -> 429)
        ├── 4. Deterministic prescan (src/lib/prescan.ts)
        ├── 5. Gemini AI extractor (src/lib/ai/gemini.ts, 15s timeout -> quick_check fallback)
        ├── 6. Evidence verification & merge (src/lib/evidence.ts)
        ├── 7. Authoritative risk engine (src/lib/risk.ts)
        └── 8. Action plan + verify advice + family shield -> AnalysisResult JSON
```

### File Map

- `src/app/page.tsx`, `layout.tsx`, `globals.css` — Single-page accessible UI shell and dark high-contrast theme
- `src/app/api/analyze/route.ts` — API handler (`POST`, plus `405` JSON responses for unsupported HTTP methods)
- `src/hooks/useAnalyze.ts` — Fetch lifecycle, `AbortController`, loading state, duplicate-submit guard
- `src/components/` — `Header`, `Hero`, `SampleScenarios`, `SafePause`, `ScamInput`, `ScreenshotUpload`, `AnalysisResult`, `RiskBadge`, `ActionPlan`, `RedFlagList`, `VerifyAdvice`, `FamilyShield`, `ReadAloud`, `EmergencyHelp`
- `src/lib/types.ts`, `schema.ts`, `errors.ts` — Strict TypeScript contracts, Zod v4 schemas, calm error mapping
- `src/lib/imageValidation.ts` — JPEG (`FF D8 FF`), PNG (`89 50 4E 47`), WebP (`RIFF...WEBP`) magic-byte + 1.5 MB decoded size checks
- `src/lib/prescan.ts`, `evidence.ts`, `risk.ts`, `actionPlan.ts`, `verifyAdvice.ts`, `familyMessage.ts`, `rateLimit.ts`, `samples.ts`
- `src/lib/ai/gemini.ts`, `prompt.ts` — Isolated `@google/genai` integration behind `AiAnalyzer`
- `tests/` — Vitest unit and route integration test suites

---

## Security

- **Server-only secrets:** `GEMINI_API_KEY` and `GEMINI_MODEL` are never prefixed with `NEXT_PUBLIC_` and never sent to the browser.
- **No content logging:** Request text and screenshots are never logged on the server; only error codes are logged.
- **Strict input & file validation:** 5,000-char text cap, 4 MB body limit, max 2 images, 1.5 MB decoded image cap, MIME + magic-byte verification (rejects SVG, GIF, PDF, EXE, HEIC).
- **Prompt-injection defence:** Untrusted input is wrapped in `<<<USER_CONTENT>>>` markers, injection attempts are flagged as `prompt_injection_attempt`, and `prescanFloor` ensures AI output can never downgrade deterministic risk.
- **XSS prevention:** All user text and quotes are rendered as React text nodes (never `dangerouslySetInnerHTML`).
- **HTTP security headers (`next.config.ts`):** `Content-Security-Policy` (`default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.

---

## Accessibility

- **18px base font size** (`html { font-size: 18px; }`) with comfortable `1.6` line height and WCAG AA+ dark navy/slate contrast.
- **Minimum 48px tap targets** across all buttons, toggles, and emergency links.
- **Semantic HTML & ARIA:** `<header>`, `<main>`, `<aside>`, `<fieldset>`/`<legend>` for SafePause, explicit `<label htmlFor>` bindings, skip link, keyboard focus rings (`:focus-visible`), `aria-live="polite"` for loading/results (`aria-live="assertive"` for `HIGH` risk), and `prefers-reduced-motion` support.
- **Non-colour cues:** Risk badges and signal cards pair colour with icons and clear labels.
- **Read Aloud:** Built-in browser `speechSynthesis` reader for risk summary and action steps.

---

## Efficiency

- **Client-side canvas compression:** Resizes uploaded screenshots to max `1280px` JPEG (`0.8` quality) before upload to minimize bandwidth and mobile data usage.
- **Zero-dependency deterministic rules:** Instant local pre-scan runs in under a millisecond with zero external calls.
- **Bounded AI latency:** 15-second `AbortController` + `Promise.race` timeout with immediate `quick_check` fallback.
- **Stateless runtime:** No database, auth overhead, or persistent storage required.

---

## Testing

Run the full test suite:

```bash
npm test
```

Verified output: **9 test files passed, 46 tests passed** (`vitest run`).

- `tests/sanity.test.ts` (1): Test runner environment verification
- `tests/schema.test.ts` (9): Valid requests, empty input, whitespace-only, `< 10` chars, `> 5,000` chars, `> 2` images, image-only requests, missing/invalid SafePause, malformed JSON objects
- `tests/imageValidation.test.ts` (4): Valid JPEG/PNG/WebP magic bytes, rejecting SVG/GIF/PDF/HEIC MIME types, spoofed magic bytes, `> 1.5 MB` decoded image rejection
- `tests/prescan.test.ts` (9): Digital arrest, fake police/CBI, OTP/KYC request, legitimate OTP delivery (`LOW`, not flagged as `credential_request`), courier/customs, fake job & investment scams, relative emergency, urgency + secrecy, prompt-injection resilience
- `tests/risk.test.ts` (7): All `HIGH`, `MEDIUM`, and `LOW` rules, `prescanFloor` enforcement, `"safe"` excluded from `LOW` guidance
- `tests/actionPlan.test.ts` (4): `onCallNow` puts `"Hang up"` first, `sentMoney` puts `1930` in first two steps, each SafePause toggle alters output, max 7 steps & calm `LOW` steps
- `tests/evidence.test.ts` (3): Quote normalization + unverified AI quote dropping, `"Seen in screenshot"` tagging, signal deduplication preserving rule matches
- `tests/route.test.ts` (8): `405` method handling, `400` malformed JSON, `413` payload size, AI timeout fallback, missing API key fallback, unverified quote filtering + screenshot preservation + prompt injection, legitimate OTP `LOW` guard, `429` rate limit enforcement
- `tests/samples.test.ts` (1): End-to-end verification of all 10 sample scenarios and privacy-safe Family Shield alerts

---

## Setup & Environment Variables

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example`:

   ```bash
   cp .env.example .env.local
   ```

3. Set server-only environment variables (in `.env.local` locally, or in Vercel Project Settings -> Environment Variables):

   - `GEMINI_API_KEY`: Your Google Gemini API key
   - `GEMINI_MODEL`: Optional model name (defaults to `gemini-2.5-flash` if unset)

4. Run locally:

   ```bash
   npm run dev
   ```

5. Run verification checks:

   ```bash
   npm test
   npm run lint
   npm run build
   ```

---

## Assumptions

- Target emergency helpline numbers and reporting portal (`1930` and `https://cybercrime.gov.in/`) are tailored for users in India.
- Users can paste text or upload screenshots in a modern mobile or desktop browser with JavaScript enabled.
- `GEMINI_API_KEY` is provided in server-side environment variables when AI-assisted extraction is desired; otherwise the app runs in `quick_check` mode.

---

## Limitations

- **No deepfake voice or face detection:** ScamShield cannot detect whether a caller's voice or video feed is AI-generated.
- **AI can make mistakes:** Gemini extraction can miss subtle social engineering or misread blurry screenshots; deterministic rules and independent verification remain essential.
- **No guarantee of detection or money recovery:** Passing a check never guarantees a message is legitimate, and calling `1930` improves the chance of freezing funds but does not guarantee recovery.
- **Gemini free-tier data handling:** If you use a free-tier Gemini API key, Google's free-tier API terms may allow submitted text/images to be reviewed or used to improve Google products—users should avoid uploading unnecessary sensitive documents and check their Google AI API plan terms.
- **Per-instance rate limiting:** The `10 requests/minute/IP` sliding-window limiter is stored in memory per serverless/node instance, so distributed instances maintain separate counters.
