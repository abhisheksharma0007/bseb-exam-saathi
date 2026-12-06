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
product: the Supabase project URL, the bearer-verified mobile AI endpoint,
and the rule that scoring / mastery / readiness are server-side and
question answers must never be exposed client-side.

## What is in this scaffold

- Expo SDK 52, TypeScript, Expo Router
- Auth: login / register / onboarding (board picker BSEB / CBSE / others,
  class 10 / 12, stream, medium Hindi / English)
- Tabs: Home (dashboard), Study, Practice, Mentor, Profile
- Screens: AI Teacher, Mock Tests, PYQ, Mistakes, Support, Delete Account
- Supabase client with session tokens in `expo-secure-store`
  (see `src/lib/supabase.ts`)
- Mobile AI Teacher call in `src/lib/api.ts`:
  `POST https://bseb-exam-saathi.lovable.app/api/public/mobile/ai-teacher`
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
#   EXPO_PUBLIC_SUPABASE_URL=https://qfhxdijyvcmoxgumasbn.supabase.co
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

1. **Fix the website `.env` exposure first.** The website repo had a
   committed `.env` with no `.gitignore` entry. Remove it from git history
   and rotate any keys in it before publishing anything.
2. **Publish the website.** The mobile AI endpoint returned 404 on the
   published site before the website changes were published. Verify
   `POST /api/public/mobile/ai-teacher` works on the live URL before
   relying on it in the app.
3. **Expo / EAS account** — create it, then set the real EAS project ID in
   `app.json` (`extra.eas.projectId`). The scaffold has a placeholder.
4. **Google Play Console account** — $25 one-time fee, owner Gmail + ID
   verification. Only the owner can create and verify this.
5. **Verified support email** — the app currently shows
   `support@biharboardmaster.in`, which was unverified in the website
   review. Play Store requires a working, verified support email.
6. **Real app artwork** — `assets/icon.png`, `assets/adaptive-icon.png`,
   `assets/splash.png` and `assets/favicon.png` in this scaffold are
   simple placeholders. Replace them with real artwork: 512×512 app icon,
   adaptive icon, splash, and a 1024×500 feature graphic for the store
   listing.
7. **Store listing** — app name, short + full description (Hindi/English),
   Education category, 2–8 phone screenshots taken from the real app
   running on a device (website screenshots are not native screenshots).
8. **Privacy policy live URL** — the website has a privacy-policy page, but
   it must be live at a public URL and must cover the native app's device
   permissions and SDK disclosures before release.
9. **Data Safety + target-audience declarations** — this app is for
   Class 10/12 students, including minors. Complete Google Play's Data
   Safety form and target-audience / Designed for Families questions
   honestly, with the owner's legal advice if needed. No in-app external
   digital-content checkout or purchase links; use Play Billing if
   purchases are ever introduced.
10. **Signing** — use Play App Signing. Keep the upload key / service
    account key (`play-service-account.json`, referenced in `eas.json`)
    private and out of git. Never commit it.
11. **Real-device testing** — login, onboarding, authenticated reads,
    practice scoring, tests, AI/reporting, deletion, network loss /
    recovery, sign-out and identity changes, on a real Android device or
    emulator, before any store submission.

## What this scaffold does NOT do

- No APK / AAB is produced in this scaffold step.
- No Play Store upload is done here.
- No question answers, syllabus, notes, PYQ or mock-test content is
  invented in the app. Study / Practice / Mock / PYQ screens show
  empty / loading states until the server returns published,
  source-labelled content for the student's board / class / stream.
- No admin / service keys are in the code.
- The account-deletion screen sends a request for server-side processing;
  it does not delete data itself. Wire it to the website's
  delete-account flow and verify it end-to-end before release.
