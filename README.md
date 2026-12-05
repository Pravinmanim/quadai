# ScamShield — Pause. Verify. Stay Safe.

**An AI-powered intervention assistant that spots digital arrest and authority impersonation scams and adapts your safest next steps before money or data is lost.**

---

## Chosen Vertical

- **Stage:** **Hook Stage** (when a scammer makes first contact by phone, video call, SMS, or WhatsApp and pushes the victim toward immediate compliance).
- **Focus:** Digital arrest and authority impersonation (fake CBI, police, ED, customs, RBI, TRAI, court warrants), bank KYC/OTP traps, courier penalties, and pressure/urgency/secrecy tactics.

---

## Persona

ScamShield is built for **elderly parents, first-time smartphone users, students, and job seekers**—people who are scared, rushed, and often told not to tell anyone. It is designed to give calm, plain-English **help in the moment** with large tap targets, read-aloud audio, and a one-tap family alert.

---

## Problem

Scammers win by keeping victims **rushed** and **alone**. In "digital arrest" and impersonation scams, callers threaten immediate arrest, freezing of bank accounts, or drug-parcel warrants while ordering the target to stay on a live video call and hide it from family. Under panic, victims struggle to distinguish genuine bank alerts from traps and end up sharing OTPs or transferring money before speaking to anyone they trust.

---

## Approach and Logic

ScamShield is **not a chatbot** and **not a black-box classifier**. It is a deterministic-first **intervention assistant**:

1. **Pause:** Three Yes/No **SafePause** questions (`onCallNow`, `sharedCredentials`, `sentMoney`) capture the user's real-time situation.
2. **Verify with Evidence:** Deterministic local pattern rules (`prescan.ts`) run first. Gemini (`@google/genai`) extracts structured evidence across text (including Hinglish, Tamil, Hindi, etc.) and up to 2 screenshots, returning plain-English explanations. AI text quotes are verified against the submitted text (`evidence.ts`); unverified quotes are dropped and screenshot quotes are tagged **"Seen in screenshot"**.
3. **Deterministic Authority:** `computeRisk` (`risk.ts`) makes the authoritative risk decision. AI can add verified signals but can **never** lower risk below the local pre-scan level (`prescanFloor`).
4. **People (Family Shield):** Generates a privacy-safe alert (never including OTPs, account numbers, or raw scam text) shared via WhatsApp (`wa.me`) only when the user taps Share.

---

## Decision Logic

| SafePause Answers | Signals & Category | Risk Level | First Action Step |
| --- | --- | --- | --- |
| `onCallNow = true` | `digital_arrest` or `authority_impersonation` + `stay_on_call` | **HIGH** | **1. Hang up now** |
| `sentMoney = true` | Any warning signal (`money_request`, `too_good_to_be_true`, etc.) | **HIGH** | **1. Call 1930 right now** (`tel:1930`) + call bank via card/passbook |
| `onCallNow = true`, `sentMoney = true` | Any warning signal | **HIGH** | **1. Hang up now** → **2. Call 1930 right now** |
| `sharedCredentials = true` | Any warning signal | **HIGH** | **1. Secure your accounts** (block card/UPI, change PIN/password) |
| All `false` | `credential_request`, OR `money_request` + (`threat`/`urgency`/`authority`/`secrecy`), OR `digital_arrest` | **HIGH** | **1. Do not pay, share OTP/PIN, or click links** |
| `onCallNow = true` or all `false` | >= 2 distinct signals, OR 1 of (`money_request`, `authority_impersonation`, `suspicious_link`, `threat`, `too_good_to_be_true`), OR `prompt_injection_attempt` | **MEDIUM** | **1. Hang up now** (if on call) or **Do not pay / share OTP / click links** |
| All `false` | No warning signs (including legitimate `"Your OTP is ... Do not share"` alerts) | **LOW** | **1. Verify independently** → **2. Pause and check with family** |

*`LOW` results never say "safe" — they state: `"No strong warning signs found. Still verify independently before acting."`*

---

## How It Works

```text
User (Input Card)
  ├─► SafePause (3 Yes/No) + Text (<= 5,000 chars) + Screenshots (<= 2, resized <= 1280px JPEG)
  └─► POST /api/analyze (Node.js runtime, maxDuration = 30s)
        ├─► 1. Method, 4 MB body size, JSON & Zod validation (400/405/413)
        ├─► 2. Image MIME + magic-byte check: JPEG/PNG/WebP (415)
        ├─► 3. Sliding-window rate limit: 10 req/min/IP (429)
        ├─► 4. SHA-256 LRU cache lookup (max 50 entries, 10m TTL) ──[HIT]──► Return cached AnalysisResult
        └─► 5. [MISS] prescan(text) ─► Gemini AI (singleton, thinkingBudget=0, 15s timeout, 1 retry on 429/503/network)
                ├─[OK]─► verifyEvidence + mergeSignals ─┐
                └─[ERR]─► quick_check fallback ─────────┴─► computeRisk(prescanFloor) ─► ActionPlan + VerifyAdvice + FamilyShield ─► Cache & Return
```

---

## Architecture

### File Map

- `src/app/page.tsx`, `layout.tsx`, `globals.css`, `error.tsx`, `not-found.tsx` — Single-page responsive UI, Inter typography, CSS design system, error boundary, 404 page
- `src/app/api/analyze/route.ts` — Main analysis API (`POST`, `405` on unsupported methods, `nodejs` runtime, `maxDuration = 30`)
- `src/app/api/health/route.ts` — `GET /api/health` (`{ ok: true, aiConfigured }`)
- `src/hooks/useAnalyze.ts` — Client fetch hook (`AbortController`, duplicate-submit guard, offline detection, non-JSON safety)
- `src/components/` — `Header`, `Hero`, `SampleScenarios`, `SafePause`, `ScamInput`, `ScreenshotUpload`, `ResultStates`, `AnalysisResult`, `RiskBadge`, `ActionPlan`, `RedFlagList`, `VerifyAdvice`, `FamilyShield`, `ReadAloud`, `EmergencyHelp`
- `src/lib/types.ts`, `schema.ts`, `errors.ts` — Strict TypeScript contracts, Zod v4 validation, plain-English error map
- `src/lib/prescanRules.ts`, `prescan.ts` — Deterministic scam rule patterns and category/authority inference
- `src/lib/evidence.ts`, `risk.ts`, `actionPlan.ts`, `verifyAdvice.ts`, `familyMessage.ts` — Evidence verification, monotonic risk scoring, SafePause action builder, static verification advice, WhatsApp alert builder
- `src/lib/cache.ts`, `rateLimit.ts`, `imageValidation.ts`, `imageResize.ts`, `analyzePipeline.ts`, `samples.ts`
- `src/lib/ai/gemini.ts`, `prompt.ts`, `schema.ts` — Singleton `@google/genai` client, prompt delimiters, structured schema
- `tests/` — 12 Vitest suites (`sanity`, `schema`, `imageValidation`, `prescan`, `risk`, `actionPlan`, `evidence`, `samples`, `cache`, `geminiRetry`, `health`, `route`)
- `next.config.ts` — Conditional dev/prod CSP and security headers

---

## Security

| Control | Implementation | File |
| --- | --- | --- |
| Server-only secrets | `GEMINI_API_KEY` and `GEMINI_MODEL` read server-side only; zero `NEXT_PUBLIC_` secrets | `src/lib/ai/gemini.ts`, `.env.example` |
| Health secret isolation | `/api/health` returns only `{ ok, aiConfigured }` boolean | `src/app/api/health/route.ts` |
| Input & payload limits | 4 MB body limit, 5,000-char text cap, required SafePause booleans | `src/app/api/analyze/route.ts`, `src/lib/schema.ts` |
| Image magic-byte check | Verifies JPEG (`FF D8 FF`), PNG (`89 50 4E 47`), WebP (`RIFF...WEBP`) + 1.5 MB cap | `src/lib/imageValidation.ts` |
| Prompt-injection defence | `<<<USER_CONTENT>>>` untrusted delimiters; `prescanFloor` prevents risk downgrade | `src/lib/ai/prompt.ts`, `src/lib/risk.ts` |
| Zero XSS surface | Plain React text nodes everywhere; zero `dangerouslySetInnerHTML` | `src/components/RedFlagList.tsx` |
| Safe logging & cache | Logs only `ErrorCode`; cache stores only `AnalysisResult` keyed by SHA-256 | `src/app/api/analyze/route.ts`, `src/lib/cache.ts` |
| Rate limiting | In-memory sliding window (10 requests/min/IP) returning `429` | `src/lib/rateLimit.ts` |
| Security & CSP headers | Strict CSP (`'unsafe-eval'` in dev only, excluded in prod), `X-Frame-Options: DENY`, `nosniff`, `Permissions-Policy` | `next.config.ts` |

---

## Efficiency

- **Measured latency (digital-arrest sample against local `next start`):**
  - **Before optimization:** `4,480 ms` (`analysisMode: "ai"`)
  - **After optimization (cold AI call):** `3,652 ms` (`analysisMode: "ai"`)
  - **After optimization (LRU cache hit):** `17 ms` (`analysisMode: "ai"`, skips Gemini)
- **Single Gemini call & low thinking budget:** Singleton `GoogleGenAI` client reused across invocations, `thinkingConfig: { thinkingBudget: 0 }`, `maxOutputTokens: 1024`, `temperature: 0.2`.
- **SHA-256 LRU cache:** Max `50` entries, `10-minute` TTL, keyed by normalised text + image SHA-256 hashes + SafePause answers.
- **Client optimization:** Client `<canvas>` resize (`<= 1280px` JPEG `0.8` quality), `next/dynamic` lazy-loading of `AnalysisResult`, and `useCallback`-memoized handlers.

---

## Reliability

- **Fail-safe AI fallback:** Missing key, 15 s timeout, invalid JSON, schema fail, or upstream failure falls back cleanly to `quick_check` using local rules (`never` fails the request).
- **Bounded single retry:** Retries **at most once** with `800–1200 ms` jitter on transient `429`, `503`, or network errors only when total elapsed + retry stays under `20 s`. Never retries `4xx` validation errors.
- **Health endpoint:** `GET /api/health` verifies server liveness and `aiConfigured` without touching Gemini.
- **Error boundaries & offline resilience:** Custom `src/app/error.tsx` and `src/app/not-found.tsx` keep Emergency Help visible; client `useAnalyze` detects `navigator.onLine === false` (`"You seem to be offline..."`) and safely handles non-JSON/network errors.

---

## Accessibility

- **Typography & contrast:** Self-hosted `Inter` (`18px` base size, `1.6` line height) on WCAG AA high-contrast dark navy (`#0B1220` / `#111A2E` / `#F1F5F9`).
- **Large touch targets & landmarks:** `>= 48px` tap targets (`min-h-12`), `<header>`, `<main>`, `<aside>`, `<footer>`, skip link, `<fieldset>`/`<legend>` for SafePause, `aria-pressed` toggles, `2px` `#3B82F6` `:focus-visible` outlines, `aria-live` updates, and `prefers-reduced-motion` support.
- **Non-colour cues & Read Aloud:** Icons + text labels on every risk banner/signal card, plus browser `speechSynthesis` audio playback.

---

## Testing

```bash
npm test
```

Observed result: **12 test files passed, 55 tests passed** (`vitest run`):

- `tests/sanity.test.ts` (1): Vitest TypeScript setup
- `tests/schema.test.ts` (9): Valid payload, empty/whitespace, `< 10` chars, `> 5,000` chars, `> 2` images, image-only input, invalid SafePause, malformed JSON
- `tests/imageValidation.test.ts` (4): JPEG/PNG/WebP signatures, rejecting SVG/GIF/PDF/HEIC, spoofed magic bytes, `> 1.5 MB` rejection
- `tests/prescan.test.ts` (9): Digital arrest, fake police/CBI, OTP/KYC request, legitimate OTP delivery (`LOW`), courier/customs, fake job & investment, relative emergency, urgency+secrecy, prompt-injection resilience
- `tests/risk.test.ts` (7): `HIGH`/`MEDIUM`/`LOW` rules, `prescanFloor` lock, `"safe"` excluded from `LOW` text
- `tests/actionPlan.test.ts` (4): `onCallNow` puts `"Hang up"` first, `sentMoney` puts `1930` in top 2 steps, SafePause variations, max 7 steps
- `tests/evidence.test.ts` (3): Quote normalization + unverified quote drop, `"Seen in screenshot"` tagging, rule preservation
- `tests/samples.test.ts` (1): All 10 one-tap sample scenarios + safe Family Shield output
- `tests/cache.test.ts` (3): Normalised SHA-256 keys, 10-minute TTL expiry, 50-entry LRU eviction
- `tests/geminiRetry.test.ts` (3): Single retry on `429`, zero retry on `400`, bounded `503` fallback
- `tests/health.test.ts` (2): `/api/health` never leaks `GEMINI_API_KEY` and handles missing key
- `tests/route.test.ts` (9): `405` method check, `400` malformed JSON, `413` payload size, timeout/missing-key `quick_check` fallback, unverified quote drop + screenshot preservation + prompt injection, legit OTP `LOW` guard, `429` rate limit, cache hit skipping Gemini

---

## Setup & Environment Variables

```bash
npm install
cp .env.example .env.local
# Add GEMINI_API_KEY=... and GEMINI_MODEL=gemini-2.5-flash in .env.local (or Vercel Env Vars)
npm run dev
```

Verify quality gates:

```bash
npm run lint
npm test
npm run build
```

---

## Assumptions

- Emergency helpline (`1930`) and cybercrime portal (`https://cybercrime.gov.in/`) target users in India.
- Users have a modern mobile or desktop browser with JavaScript enabled.
- `GEMINI_API_KEY` is supplied server-side for AI-assisted extraction; without it, ScamShield operates deterministically in `quick_check` mode.

---

## Limitations

- **No deepfake voice or face detection:** ScamShield cannot tell whether a caller's voice or video feed is AI-generated.
- **AI can be wrong:** Gemini extraction can miss subtle manipulation or misread blurry screenshots.
- **No guarantee of detection or recovery:** Passing a check does not guarantee safety, and calling `1930` improves the chance of freezing funds without guaranteeing recovery.
- **Per-instance memory state:** Both the LRU result cache and the `10 req/min/IP` rate limiter run in-memory per serverless/node instance.
- **Free-tier Gemini data handling:** When using a free-tier Gemini API key, Google's API terms may permit review/training use—avoid pasting sensitive personal numbers when unnecessary.