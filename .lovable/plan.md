# BSEB Exam Saathi — Native Android launch plan

## Pehle zaroori seema
Lovable ka yeh project web application hai; yahan Expo/React Native app banana, Android par chalana, ya signed APK/AAB verify karna supported nahi hai. Native app ko alag Expo/EAS environment mein banana hoga. **WebView ya PWA wrapper ko native app bolkar deliver nahi karenge.**

Is plan ki approval se pehle website-side preparation aur external native-development handoff hoga; yahan native build ka vaada nahi hai. Google Play approval ya “zero rejection” ki guarantee nahi di ja sakti.

## Maujooda website se kya reuse hoga
- Student accounts, profiles, academic content, subscriptions aur progress isi Lovable Cloud par rahenge; doosra database nahi banega.
- MCQ checking, test scoring, XP, streaks, mastery aur readiness existing protected database functions se milenge. Correct answers client ko quiz se pehle expose nahi honge.
- AI Teacher ki server-side settings aur gateway reuse honge; private keys Android app mein nahi jayengi.
- Existing admin Support mein tickets aur question reports dikhte hain.
- Privacy, Terms aur Contact pages maujood hain. Profile mein account-deletion request hai, lekin error handling aur actual completion workflow verify karna baaki hai. Public `/delete-account` page abhi nahi hai.

## Phase 1 — Website aur shared services ki taiyari: yahan kiya ja sakta hai
### Legal aur account deletion
- Website footer aur login/about placement mein exact disclaimer rakhen:
  > Independent study app — not affiliated with or endorsed by Bihar School Examination Board (BSEB) or any government body.
- Public `/delete-account` page banayen: account aur linked data ke deletion ka raasta, verification, process, aur retained records ki saaf explanation. Signed-out visitor bhi request ka raasta dekh sake; request kisi doosre ka account delete nahi kar sake.
- Profile deletion mein confirmation, pending/error/success states aur request ka status dikhayen; write fail hone par success na dikhayen.
- Admin request processing se account, linked student data aur owned uploads delete hone ka workflow implement aur test karen; legitimate retention ki zaroorat alag document karen. Existing 30-day statement ko completed service workflow ke bina guaranteed na bolen.
- Privacy/Terms ko actual data flow ke hisaab se update karen: account details, progress, AI questions/photos, providers, retention, deletion aur children/student audience. Website analytics settings aur actual integrations inspect karke hi disclosures likhen.
- Contact par owner-confirmed working support email use karen; existing email verified nahi hai.

### Content aur AI safety
- Har AI answer par “Report answer”, Notes par report, aur existing MCQ report ka consistent flow.
- Report mein content reference, reason aur reporter save hon; student apni report bhej sake, doosre students ki reports na padh sake, staff review kar sake.
- Admin Support mein AI/Notes reports ka review aur resolution add karen; existing question reports preserve karen.
- Age-appropriate AI safeguards, unsafe prompts/outputs ka handling, report reasons aur moderation follow-up; sirf report button lagana safety compliance ka substitute nahi hai.

### Shared mobile access
- External native app ke liye authenticated AI access ka documented server endpoint tayyar karen. Published `/api/ai-teacher` ki site-auth/proxy behavior pehle verify karen; zaroorat par verified-bearer mobile endpoint add karen, website endpoint na toden.
- Mobile ke liye limit/error messages mein purchase CTA na bhejen; website ke payment behavior ko anavashyak na badlen.
- Shared data contracts aur test cases document karen: auth, academic filters, practice, timed tests, AI streaming, plans, reports, deletion.

## Phase 2 — Proper native app: external Expo environment mein
### App experience
Five native bottom tabs, deep blue + orange branding, approved book/sun logo aur cohesive illustrated icons:
- **Home:** real daily plan, streak, goal aur weak chapters; data kam ho to honest empty states.
- **Study:** Class 10 / 12 Science / Arts / Commerce, chapter Notes/PYQ/VVI aur Hindi/English selection; unverified content ko official na batayen.
- **Practice:** MCQ, timed mocks, server-checked score, authorized solution review aur weak-topic tracking.
- **AI Teacher:** streaming chat, retry/cancel, supported photo input aur har answer par report.
- **Profile:** class/stream/language, active plan status, Support, Privacy, Terms aur Delete Account.

### Login, navigation aur network
- Same account system se email/password login/signup; email confirmation, password reset, session refresh aur sign-out handling.
- Secure device session storage; sign-out/account change par user-specific caches clear.
- Android back behavior, safe-area/keyboard handling, stable loading/empty/error states aur repeated taps se duplicate writes ki roktham.
- Offline mein clearly dated cached notes read ho sakte hain; offline scores/XP invent nahi honge. Answer submission/report/deletion ko confirmed server response ke bina complete na dikhayen.
- Android app mein external checkout, UPI, Razorpay, website-payment links ya upgrade CTAs nahi. Sirf backend-synced active plan; support/legal pages bhi payment funnel na banen.

## Technical architecture — external developer handoff
```text
Existing TanStack website + admin
                 |
          Shared Lovable Cloud
          /                 \
 Protected data/RPC       Server AI/report/deletion services
          \                 /
        Separate native Expo Android app
```
- Native source ka target `mobile/` ho sakta hai **external checkout/workspace mein**, independent dependencies aur release configuration ke saath; website imports/build mein React Native code nahi jodega.
- Native screens website HTML embed nahi karengi. React Native controls, navigation aur device capabilities use hongi.
- Browser-safe shared types/data contracts reuse ho sakte hain; web components/generated browser client ko native app mein blindly import nahi karenge.
- Database permissions har client par enforce hongi. Private/admin keys kabhi mobile bundle mein nahi jayengi.

## Phase 3 — Release aur real verification: external tools required
- Proposed package `com.bsebexamsaathi.app`, version `1.0.0`, versionCode `1`; package availability/ownership release se pehle check.
- 23 November 2026 ki Google requirement ke hisaab se new phone apps **Android 16 / target API 36 ya higher** target karengi; submit karte waqt dobara confirm. [1](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en)
- Compatible current Expo SDK, release R8/minification, required keep rules, mapping output aur native libraries ka 16 KB page-size support verify karen. Obfuscation enable karna saari Play warnings khatam hone ki guarantee nahi hai.
- Approved logo se custom splash, padded adaptive foreground/background aur 512×512 listing icon.
- EAS production AAB aur testing APK owner-controlled credentials se sign hon; upload key ko public repo/download bundle mein na rakhen. EAS access, signing aur Play App Signing setup external environment mein owner ke control mein honge.
- APK real Android device par install karke login → study → answer → test → AI → report → admin readback → deletion request ka end-to-end check.
- AAB ka package/version/target SDK, signature, manifest, mapping aur bundle validation; Play internal test se installation aur pre-launch report check. AAB sirf generate hona verification nahi hai.
- Real running native screens se **5 × 1080×2160 screenshots**, **1024×500 feature graphic**, **512×512 icon**. Website/mockup screenshots ko native app screenshots nahi kahenge.
- Play Console: Data safety, privacy URL, deletion URL, target audience/content rating, AI safety, ads declaration, reviewer access aur account-dependent testing/identity requirements. Student age audience ki accurate declaration owner ko karni hogi.

Account deletion ko in-app aur public-web dono raaston se available hona chahiye. [2](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) AI reporting ke saath harmful content prevention bhi zaroori hai. [5](https://support.google.com/googleplay/android-developer/answer/14094294?hl=en)

## Acceptance checks aur delivery boundaries
- Website ke existing login, navigation, questions, tests, AI aur admin par regression tests.
- New reporting/deletion permissions aur failure behavior par concrete automated tests; real student report admin ko dikhne ka signed-in browser check.
- Legal URLs publish hone ke baad signed-out access verify; preview URL ko final legal URL na batayen.
- **Yahan mil sakta hai:** website/shared-service changes, tested reporting/deletion flows, native architecture handoff aur release checklist.
- **External completion ke bina nahi milega:** working native Expo app, device-verified native screenshots, signed/verified APK-AAB aur Play submission.
- Abhi app behavior, database ya security policies nahi badle hain. Approval ke baad supported Phase 1 shuru hoga; native work alag environment mein rahega.