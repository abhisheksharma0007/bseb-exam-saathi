# Android handoff — not a buildable native application

The live preview remains the TanStack Start website. This directory contains release handoff documentation only: no Expo/React Native application, package manifest, EAS project, signed APK/AAB, or native screenshots have been created. Native frameworks are unsupported in this Lovable workspace. Do not run EAS here or describe this folder as ready to build.

## Website capabilities prepared

- Public privacy policy: https://bseb-exam-saathi.lovable.app/privacy-policy
- Public terms: https://bseb-exam-saathi.lovable.app/terms
- Public account deletion: https://bseb-exam-saathi.lovable.app/delete-account
- Public contact information: https://bseb-exam-saathi.lovable.app/contact
- Signed-in support tickets: `/support`.
- AI answer, note and MCQ reporting with owner-scoped storage and staff review.
- Student deletion requests with staff processing, account suspension, file deletion, student-data purge and login deletion. Tested end to end using disposable accounts.
- Mobile AI entry point: `POST /api/public/mobile/ai-teacher`, sharing the website handler. It verifies a bearer session and suppresses purchase messaging for mobile.

**Deployment blocker:** these website changes have not been published. The published mobile AI endpoint returned HTTP 404 at verification; localhost rejected unauthenticated requests with HTTP 401. Publish the website changes before an external native app uses this endpoint or the new public deletion page.

## External native implementation requirements

Build a separate Expo React Native application in an environment that supports native development. Reuse existing accounts and the generated backend schema; do not create a separate authentication system or duplicate scoring logic. Configure public client credentials externally, never admin/service keys. Store native sessions securely, clear account-specific caches on sign-out, and enforce access through existing database policies.

Implement native login/onboarding, Home/Study/Mentor/AI/Profile tabs, chapter material, server-checked MCQs and tests, report controls, support tickets and account deletion. Use `Q_COLS` for question reads; correct answers, scoring, mastery and readiness remain server-controlled. Call the bearer-verified mobile AI endpoint instead of copying gateway keys into the application. Design offline states and an explicitly account-scoped cache/queue before claiming offline support.

Native OAuth needs its own verified deep-link and provider configuration. Website login configuration alone is not proof that native OAuth works. No in-app external digital-content checkout or purchase links should be included; use compliant Play billing if purchases are introduced.

## Release blockers and evidence

- Owner must supply a verified working public support email; the current Contact address is unverified.
- Expo app implementation and native dependency installation remain outstanding.
- EAS owner project, unique package name, signing credentials and Play Console account are owner-controlled and not configured.
- Confirm current target API requirements with Google at release time, plus audience, AI safety, Data Safety, privacy disclosures and deletion policy.
- Run on a real Android device/emulator: login, authenticated reads, practice scoring, tests, AI/reporting, deletion, network loss/recovery, sign-out and identity changes.
- Capture actual native screenshots only after the native app runs. Website verification screenshots are not native store screenshots.
- Produce an installable signed test APK and a signed release AAB; validate installation and Play upload. None exists yet.

Reusable store artwork is available in the project's Files collection. Artwork alone does not make an app Play Store ready.