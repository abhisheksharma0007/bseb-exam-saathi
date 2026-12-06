# Exam Saathi — Native Android App (Expo)

**Destination: `mobile-app/` in the SAME repo —
`github.com/abhisheksharma0007/bseb-exam-saathi` — not a separate repo.**

Drop the contents of this folder into `bseb-exam-saathi/mobile-app/` as-is.
No changes to the website root files are needed: this scaffold is fully
self-contained (`app.json`, `package.json`, `eas.json`, `app/`, `src/`,
`assets/` all live under `mobile-app/`). Do not push to GitHub from here —
the owner copies / commits it to `mobile-app/` themselves.

Fresh Expo (React Native) scaffold for **Exam Saathi** — Bihar Board / CBSE
Class 10 and 12 (Science / Arts / Commerce), Hindi-first.

This is a **new project built from scratch**. It is not a copy of the
website repo. It reuses only the public facts already known about the
product: the VPS Supabase gateway URL, the bearer-verified mobile AI endpoint,
and the rule that scoring / mastery / readiness are server-side and
question answers must never be exposed client-side.

## What is in this app (Dec 7, 2026 upgrade)

- Expo SDK 52, TypeScript, Expo Router
- Auth: login / register (password ≥ 8 chars, optional mobile) /
  forgot-password / onboarding (board, class 10 / 12, stream, medium,
  session — saves `onboarded: true`)
- Tabs: होम (dashboard with XP / streak / today's goal / weak chapters),
  पढ़ाई (subjects → chapters → notes / flashcards / tests), अभ्यास
  (daily / random / bookmarks / wrong + smart adaptive), मेंटर
  (readiness + chapter mastery), प्रोफ़ाइल (edit, stats, legal links)
- Screens: AI Teacher (honest disabled state — see below), Voice Teacher
  (disabled), Answer Evaluation (disabled), Mock Tests + runner (timer,
  palette, auto-submit, AsyncStorage resume) + results, PYQ, VVI,
  Mistake Notebook, Revision, Leaderboard, Notifications, Search,
  Resource library, Study Planner + Pomodoro, Plans (read-only),
  Support tickets, Delete Account (real `request_account_deletion` RPC),
  Legal (Privacy / Terms / Disclaimer / About / Contact)
- Supabase client with session tokens in `expo-secure-store`
  (see `src/lib/supabase.ts`); Supabase URL defaults to the VPS gateway
  `https://examssaathi.com/supabase`
- Mobile AI Teacher call in `src/lib/api.ts`:
  `POST https://examssaathi.com/api/public/mobile/ai-teacher`
  with a bearer session token. No purchase CTAs.
- `app.json` — name **Exam Saathi**, slug `exam-saathi`, version `1.0.0`,
  Android package `com.examssaathi.app`
- `eas.json` — `production` builds an **AAB**, `development` / `preview`
  build an **APK**

## Android package name — read this first

`com.examssaathi.app` is set in `app.json` (`android.package`) and in
`eas.json` via the same app config. **It can only be changed before the
first Play Store upload.** After the first upload to a Play Console
account, the package name is fixed forever for that app listing. If the
owner wants a different package name, change it now, before any upload.

## Run locally

```bash
# After dropping this folder into the repo as mobile-app/:
cd bseb-exam-saathi/mobile-app
# (In this workspace the same folder is at ~/workspace/bseb-exam-saathi-mobile/)
cp .env.example .env
# Fill .env from the Supabase dashboard (Project Settings > API):
#   EXPO_PUBLIC_SUPABASE_URL=https://examssaathi.com/supabase
#   EXPO_PUBLIC_SUPABASE_ANON_KEY=<publishable / anon key ONLY>
npm install
npx expo start
```

Then scan the QR code with Expo Go, or press `a` for an Android emulator.

**Never put a `service_role` / secret key in `.env`, in code, or in git.**
Only the publishable (anon) key belongs in the app. `.env` is git-ignored.

## Type-check

```bash
npx tsc --noEmit
```

## EAS build (owner only — not done in this scaffold step)

```bash
npm install -g eas-cli
eas login
eas build -p android --profile production
```

This produces an **AAB** for Play Store upload. `eas.json` already sets
`production.android.buildType` to `aab` and submit track to `internal`
(draft). Do not submit to `production` track until the app has been tested
on a real device and the Play listing is complete.

No EAS build, no Play Store upload, and no account creation is done here.

## What is still BLOCKED — owner-only steps

These cannot be done by an agent. The owner must do them:

1. **AI Teacher provider key (BLOCKER).** The VPS has no AI provider key
   (`LOVABLE_API_KEY` does not exist and cannot be recreated there), so
   `/api/public/mobile/ai-teacher` fails for every mode — the website's AI
   is down too. The app shows an honest "AI Teacher अभी बंद है" state and
   never fakes answers. To enable it, Henry must supply a replacement
   provider + key (e.g. Google Gemini / OpenAI) and have the server
   pointed at it; then the app's "स्थिति जाँचें" probe will succeed and
   the chat input unlocks.
2. **Fix the website `.env` exposure first.** The website repo had a
   committed `.env` with no `.gitignore` entry. Remove it from git history
   and rotate any keys in it before publishing anything. (Done Dec 6 per
   memory: .env removed from HEAD + keys rotated — verify before release.)
3. **Publish the website.** Verify `POST /api/public/mobile/ai-teacher`
   works on the live URL once a provider key exists, before relying on it
   in the app.
4. **Expo / EAS account** — EAS project ID
   `6f5c1d35-0de7-4ada-8cd3-06eb71a41659` is already set in `app.json`.
   Do NOT use the dead ID `732a6190-95c7-4db2-aa5a-2675bd6`.
5. **Google Play Console account** — $25 one-time fee, owner Gmail + ID
   verification. Only the owner can create and verify this.
6. **Verified support email** — the app currently shows
   `support@biharboardmaster.in`, which was unverified in the website
   review. Play Store requires a working, verified support email.
7. **Real app artwork** — `assets/icon.png`, `assets/adaptive-icon.png`,
   `assets/splash.png` and `assets/favicon.png` in this scaffold are
   simple placeholders. Replace them with real artwork: 512×512 app icon,
   adaptive icon, splash, and a 1024×500 feature graphic for the store
   listing.
8. **Store listing** — app name, short + full description (Hindi/English),
   Education category, 2–8 phone screenshots taken from the real app
   running on a device (website screenshots are not native screenshots).
9. **Privacy policy live URL** — the website has a privacy-policy page, but
   it must be live at a public URL and must cover the native app's device
   permissions and SDK disclosures before release.
10. **Data Safety + target-audience declarations** — this app is for
   Class 10/12 students, including minors. Complete Google Play's Data
   Safety form and target-audience / Designed for Families questions
   honestly, with the owner's legal advice if needed. No in-app external
   digital-content checkout or purchase links; use Play Billing if
   purchases are ever introduced.
11. **Signing** — use Play App Signing. Keep the upload key / service
    account key (`play-service-account.json`, referenced in `eas.json`)
    private and out of git. Never commit it.
12. **Real-device testing** — login, onboarding, authenticated reads,
    practice scoring, tests, AI/reporting, deletion, network loss /
    recovery, sign-out and identity changes, on a real Android device or
    emulator, before any store submission.

## What this scaffold does NOT do

- No APK / AAB is produced in this step.
- No Play Store upload is done here.
- No question answers, syllabus, notes, PYQ or mock-test content is
  invented in the app. All content comes from the live Supabase backend,
  scoped to the student's board / class / stream, published-only; screens
  show honest empty states when the DB has no published content yet.
- No admin / service keys are in the code.
- The account-deletion screen calls the real `request_account_deletion`
  RPC; the server processes it. Verify end-to-end before release.
- AI Teacher / Voice Teacher / Answer Evaluation are honestly disabled
  until an AI provider key exists on the server — they never show fake
  or canned answers.
