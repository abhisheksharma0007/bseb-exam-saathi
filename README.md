# Bseb Exam Saathi

MASTER BUILD PROMPT — BIHAR BOARD AI EXAM PREPARATION PLATFORM



Act as a senior product architect, UI/UX designer, full-stack engineer, database architect, education technology specialist, and security engineer.



Build a complete, production-oriented educational platform exclusively for Bihar School Examination Board (BSEB) Class 10 (Matric) and Class 12 (Intermediate) students.



This must NOT be a generic education website. It must be a dedicated Bihar Board preparation ecosystem designed around BSEB students, syllabus, textbooks, examination patterns, Hindi-medium learning, English-medium learning, and board examination preparation.



Build the actual working application, not just a landing page or static UI prototype.



1. PRODUCT IDENTITY



Create a premium education brand.



Working product name: Bihar Board Master



Tagline: "Padho Smart. Practice Daily. Board Mein Score Karo."



Target audience:



- Bihar Board Class 10 students.

- Bihar Board Class 12 Science students.

- Bihar Board Class 12 Arts students.

- Bihar Board Class 12 Commerce students.

- Hindi-medium and English-medium students.



Primary language: Hindi.

Secondary language: English.



The entire interface must be mobile-first, responsive, lightweight, and easy for students using budget Android smartphones and slow internet connections.



Use a premium, modern educational design with:



- Clean white backgrounds.

- Deep navy and blue primary colors.

- Subtle saffron and green accents.

- Modern cards.

- Rounded corners.

- Professional typography.

- Smooth transitions.

- Clear progress indicators.

- Excellent mobile navigation.



Avoid generic AI-generated website layouts. Design a real education product.



2. TECH STACK AND ARCHITECTURE



Use:



- React + TypeScript.

- Tailwind CSS.

- shadcn/ui.

- Supabase Authentication.

- Supabase PostgreSQL.

- Supabase Storage.

- Supabase Edge Functions.

- Secure role-based access control.

- PWA support for installable mobile experience.



Architecture requirements:



- Keep frontend, backend, database, AI integrations, and admin operations separated.

- Use reusable components.

- Use proper database relationships.

- Add database migrations.

- Add loading, empty, success, and error states.

- Add form validation.

- Add pagination and search.

- Protect all private routes.

- Never expose secret keys in frontend code.

- Use environment variables and Supabase Edge Function secrets.

- Use Row Level Security (RLS) on all sensitive tables.

- Implement proper error handling and logging.



Do not use localStorage as the primary database.



3. STUDENT ONBOARDING



Create a complete student registration and onboarding flow.



Registration:



- Full name.

- Email.

- Mobile number (optional).

- Password.

- Class selection.

- Board selection (BSEB only).

- Medium: Hindi / English.

- Class 12 stream: Science / Arts / Commerce.

- Academic session.

- Profile photo (optional).



After registration, automatically redirect the student to their personalized dashboard.



Students should only see relevant content for their selected class, stream, and medium.



Allow students to change their preferences from profile settings, with appropriate access validation.



4. STUDENT DASHBOARD



Create a premium dashboard with:



- Welcome message.

- Student name.

- Class and stream.

- Academic session.

- Daily study goal.

- Overall preparation percentage.

- Subject-wise progress.

- Current study streak.

- Today's tasks.

- Recently studied chapters.

- Continue learning button.

- Upcoming mock tests.

- Daily challenge.

- Latest educational announcements.

- Weak chapters.

- Recommended next chapter.



Dashboard cards should be functional and connected to real database data.



Include a clear quick-access menu:



1. Study Material.

2. MCQ Practice.

3. Previous Year Questions.

4. VVI Questions.

5. Mock Tests.

6. AI Teacher.

7. Model Papers.

8. My Progress.



5. COMPLETE BIHAR BOARD ACADEMIC STRUCTURE



Create a dynamic academic content management system.



Hierarchy:



Academic Session

→ Board

→ Class

→ Stream

→ Medium

→ Subject

→ Chapter

→ Topic

→ Learning Material / Questions



CLASS 10 SUBJECTS:



- Mathematics.

- Science.

- Social Science.

- Hindi.

- English.

- Sanskrit.

- Other subjects when supported by the verified BSEB syllabus.



CLASS 12 SCIENCE:



- Physics.

- Chemistry.

- Mathematics.

- Biology.

- Hindi.

- English.

- Other applicable subjects.



CLASS 12 ARTS:



- History.

- Geography.

- Political Science.

- Economics.

- Sociology.

- Psychology.

- Hindi.

- English.

- Other applicable subjects.



CLASS 12 COMMERCE:



- Accountancy.

- Business Studies.

- Economics.

- Mathematics.

- Hindi.

- English.

- Other applicable subjects.



IMPORTANT:

Do not invent chapter names, syllabus details, exam marks, question distribution, or official examination rules.



Build the structure dynamically so administrators can add, edit, reorder, activate, deactivate, and remove subjects, chapters, and topics.



Every academic content item must support:



- Class.

- Stream.

- Subject.

- Chapter.

- Topic.

- Medium.

- Academic session.

- Source/reference.

- Verification status.

- Publication status.



6. CHAPTER-WISE LEARNING SYSTEM



Every chapter must have a dedicated learning page.



Include these tabs:



A. Overview



- Chapter introduction.

- Learning objectives.

- Important concepts.

- Estimated study time.



B. Notes



- Detailed notes.

- Short revision notes.

- Important definitions.

- Formulas.

- Key facts.

- Diagrams and illustrations.

- Downloadable PDFs where permitted.



C. Important Questions



- Very Important Questions (VVI).

- Short-answer questions.

- Long-answer questions.

- Objective questions.

- Board-style questions.



D. Practice



- Topic-wise MCQs.

- Interactive quizzes.

- Instant feedback.

- Detailed explanations.



E. Flashcards



- Question on front.

- Answer on back.

- Mark as difficult.

- Revision mode.



F. Chapter Test



- Timed test.

- Automatic scoring.

- Detailed result.

- Weak-topic analysis.



G. Ask AI



- Ask questions about the chapter.

- Explain difficult concepts.

- Generate summaries.

- Provide examples in simple Hindi.



All content must be editable through the admin panel.



7. ADVANCED MCQ PRACTICE ENGINE



Build a complete examination practice engine.



Features:



- Chapter-wise MCQ.

- Topic-wise MCQ.

- Subject-wise MCQ.

- Mixed practice.

- Random questions.

- Daily practice.

- Difficulty filters.

- Hindi and English versions.

- Bookmark questions.

- Report incorrect questions.

- Detailed solutions.

- Explanation after answering.

- Retry incorrect questions.

- Practice history.



Question data structure:



- Question text.

- Four options.

- Correct answer.

- Explanation.

- Class.

- Stream.

- Subject.

- Chapter.

- Topic.

- Difficulty.

- Medium.

- Source.

- Year.

- Verification status.



Admin must be able to add thousands of questions through CSV/Excel import and manual entry.



Validate imports and display errors before publishing.



Prevent duplicate questions where possible.



8. PREVIOUS YEAR QUESTION BANK (PYQ)



Create a dedicated Bihar Board Previous Year Questions section.



Features:



- Year-wise papers.

- Subject-wise papers.

- Chapter-wise PYQs.

- Objective questions.

- Subjective questions.

- Answer keys.

- Step-by-step solutions.

- Search by question.

- Filter by marks.

- Downloadable papers where permitted.



Allow admins to upload question papers and enter verified metadata.



Clearly distinguish:



- Official previous-year questions.

- Official model questions.

- Practice questions.

- AI-generated practice questions.



Never falsely label generated questions as official board questions.



9. VVI QUESTIONS AND SMART REVISION



Create a powerful VVI section.



Features:



- Chapter-wise VVI questions.

- Subject-wise important questions.

- Short-answer questions.

- Long-answer questions.

- Objective VVI questions.

- Last-minute revision.

- Important formulas.

- Important definitions.

- Frequently repeated questions.



Show the source and year whenever available.



Do not promise that any question is guaranteed to appear in the exam.



Provide an admin-controlled verification workflow before publishing VVI content.



10. FULL-LENGTH MOCK TEST SYSTEM



Build a professional examination simulator.



Features:



- Full-length tests.

- Subject tests.

- Chapter tests.

- Custom tests.

- Model paper tests.

- Previous-year paper tests.

- Configurable timer.

- Question navigation.

- Mark for review.

- Attempted/unattempted status.

- Auto-submit when time ends.

- Confirmation before final submission.

- Instant results when appropriate.



Result screen:



- Total score.

- Correct answers.

- Incorrect answers.

- Unattempted questions.

- Accuracy.

- Time taken.

- Subject-wise performance.

- Chapter-wise performance.

- Suggested revision topics.



Support different exam configurations controlled by admins.



Do not hardcode an unverified exam pattern.



11. AI TEACHER — MAIN DIFFERENTIATING FEATURE



Create an AI-powered Bihar Board study assistant called:



Bihar Board AI Teacher



It should be exclusively designed for Class 10 and Class 12 Bihar Board preparation.



Features:



- Hindi conversation.

- English conversation.

- Simple Hinglish explanations.

- Chapter-specific tutoring.

- Doubt solving.

- Formula explanations.

- Step-by-step mathematics solutions.

- Science explanations.

- Answer writing assistance.

- Short notes generation.

- Revision summaries.

- MCQ generation.

- Quiz generation.

- Practice recommendations.

- Exam preparation guidance.



Additional features:



- Ask by typing.

- Upload a question image.

- Extract question text using OCR.

- Solve handwritten or printed questions when readable.

- Explain solutions step by step.

- Text-to-speech responses.

- Speech-to-text input where supported.



AI configuration:



- Admin can configure provider.

- Admin can configure model.

- Admin can set API endpoint.

- Admin can configure system prompt.

- Admin can enable or disable providers.

- Admin can set usage limits.

- Admin can set daily student limits.

- Admin can monitor token usage and cost.



Keep all API credentials server-side.



Use a provider abstraction so models can be switched without rebuilding the frontend.



Do not hardcode a particular AI provider.



AI must prioritize verified Bihar Board content. If a syllabus fact or answer is uncertain, it must clearly say so instead of inventing an official answer.



12. HANDWRITTEN SUBJECTIVE ANSWER EVALUATION



Create an AI answer evaluation module.



Student workflow:



1. Select class.

2. Select subject.

3. Select question.

4. Upload handwritten answer photo or PDF.

5. AI extracts the response.

6. AI evaluates the answer.

7. Student receives feedback.



Evaluation:



- Concept correctness.

- Missing key points.

- Answer structure.

- Language clarity.

- Relevant formulas or diagrams.

- Suggested improvements.

- Indicative score.



Important:

Clearly label AI-generated scores as indicative, not official board marks.



Allow teachers/admins to review flagged evaluations.



13. PERSONALIZED STUDY PLANNER



Build an intelligent study planner.



Features:



- Daily study goals.

- Weekly study plans.

- Chapter completion tracking.

- Study reminders.

- Revision scheduling.

- Pomodoro timer.

- Daily streak.

- Completed tasks.

- Pending tasks.



Use student performance to recommend weak chapters.



Students must be able to create and edit their own study tasks.



14. LEADERBOARD AND DAILY CHALLENGE



Add optional gamification.



Features:



- Daily MCQ challenge.

- Weekly quiz.

- Class-wise leaderboard.

- Subject-wise leaderboard.

- XP points.

- Achievement badges.

- Study streak rewards.



Prevent leaderboard abuse through server-side scoring and validation.



Let students hide their public leaderboard profile.



Do not reveal private student information.



15. NOTIFICATIONS AND ANNOUNCEMENTS



Build an announcement system.



Admin can publish:



- New study material.

- New mock tests.

- New model papers.

- Content updates.

- Exam-related notifications.

- Platform announcements.



Support:



- In-app notifications.

- Read/unread status.

- Target by class.

- Target by stream.

- Target by medium.



Official exam announcements must include their source and publication date.



Never display unverified exam dates or result information as official.



16. COMPLETE SUPER ADMIN PANEL



This is a critical requirement.



Create a separate protected admin dashboard at:



/admin



Only authorized admin accounts can access it.



Create these sections:



A. ADMIN OVERVIEW



- Total registered students.

- Active students.

- New registrations.

- Class 10 students.

- Class 12 students.

- Stream-wise distribution.

- Total questions.

- Total chapters.

- Published notes.

- Mock tests created.

- AI requests.

- AI usage cost.

- Subscription revenue.

- Recent activity.



B. STUDENT MANAGEMENT



- View students.

- Search students.

- Filter by class.

- Filter by stream.

- Filter by medium.

- View student progress.

- View test history.

- Suspend accounts.

- Reactivate accounts.

- Manage subscriptions.

- Export student data with appropriate authorization.



C. CLASS AND SUBJECT MANAGEMENT



- Create class.

- Edit class.

- Create stream.

- Create subject.

- Edit subject.

- Add chapter.

- Add topics.

- Reorder chapters.

- Set academic session.

- Manage medium availability.

- Publish/unpublish content.



D. NOTES MANAGEMENT



- Create notes.

- Edit notes.

- Rich text editor.

- Upload PDF.

- Upload images.

- Add formulas.

- Add diagrams.

- Add Hindi and English versions.

- Preview.

- Save draft.

- Publish.

- Schedule publication.



E. QUESTION BANK MANAGEMENT



- Add MCQ.

- Add subjective questions.

- Add VVI questions.

- Add PYQs.

- Add explanations.

- Bulk CSV/Excel import.

- Bulk edit.

- Duplicate detection.

- Verify answers.

- Preview questions.

- Publish/unpublish.



F. MOCK TEST BUILDER



- Create test.

- Select class.

- Select subject.

- Select chapters.

- Add questions.

- Configure duration.

- Configure marks.

- Configure negative marking if applicable.

- Configure attempt limits.

- Schedule test.

- Publish test.

- View results.



G. AI CONTROL CENTER



- Select AI provider.

- Select model.

- Set API endpoint.

- Configure system prompt.

- Enable/disable AI features.

- Configure OCR provider.

- Configure speech provider.

- Configure daily usage limits.

- Configure rate limits.

- Set maximum image size.

- View token consumption.

- View estimated API costs.

- View errors.

- Test AI configuration securely.



H. SUBSCRIPTION MANAGEMENT



- Create free plan.

- Create premium plans.

- Configure pricing.

- Configure monthly/yearly validity.

- Set feature limits.

- Manage student subscriptions.

- View payment history.

- Manage refunds and cancellations where supported.

- Configure payment gateway securely.



I. ADVERTISEMENT MANAGEMENT



- Enable/disable ads.

- Configure ad placement.

- Configure banner placements.

- Configure rewarded-ad opportunities if supported.

- Set class-wise targeting.

- Never show disruptive ads during active tests or AI conversations.



J. ANNOUNCEMENT MANAGEMENT



- Create announcement.

- Upload attachment.

- Select target class.

- Select stream.

- Select medium.

- Publish immediately.

- Schedule publication.



K. CONTENT VERIFICATION



- Draft.

- Under review.

- Verified.

- Published.

- Rejected.

- Archived.



Every important educational content item must have a clear verification status.



L. SUPPORT MANAGEMENT



- Student complaints.

- Content correction requests.

- Incorrect answer reports.

- AI answer feedback.

- Support tickets.

- Resolve/reopen tickets.



M. PLATFORM SETTINGS



- App name.

- Logo.

- Favicon.

- Colors.

- Contact email.

- Support links.

- Privacy policy.

- Terms and conditions.

- About page.

- Academic session.

- Maintenance mode.



N. ADMIN SECURITY



- Role-based permissions.

- Super Admin.

- Content Admin.

- Question Editor.

- Support Admin.

- Audit logs.

- Login history.

- Secure admin authentication.

- Admin action history.



Do not rely on frontend-only checks for admin permissions. Enforce authorization through the backend and database policies.



17. DATABASE DESIGN



Create a normalized database with suitable relationships.



Include tables for:



- profiles

- user_roles

- academic_sessions

- classes

- streams

- subjects

- chapters

- topics

- notes

- learning_resources

- questions

- question_options

- question_sources

- question_reports

- tests

- test_questions

- test_attempts

- test_answers

- bookmarks

- study_plans

- study_tasks

- student_progress

- study_streaks

- ai_providers

- ai_usage_logs

- ai_conversations

- ai_messages

- subscriptions

- payments

- announcements

- notifications

- support_tickets

- content_reviews

- admin_audit_logs

- app_settings



Add:



- Foreign keys.

- Proper indexes.

- Timestamps.

- Status fields.

- Unique constraints.

- Secure RLS policies.

- Soft deletion where appropriate.



Never store plaintext passwords or payment credentials.



18. FREE AND PREMIUM PLANS



Create configurable monetization.



FREE PLAN:



- Basic notes.

- Limited MCQ practice.

- Limited mock tests.

- Daily AI question allowance.

- Basic progress tracking.



PREMIUM PLAN:



- Unlimited or configurable MCQ practice.

- Full question bank access.

- Advanced mock tests.

- More AI usage.

- Handwritten answer evaluation.

- Advanced performance analytics.

- Smart revision tools.



Admin can modify prices, validity, usage limits, and feature access without code changes.



Do not hardcode prices in multiple components.



Use a payment gateway abstraction. Implement a gateway only after valid credentials are supplied.



Never claim a payment succeeded until the server verifies the payment gateway response.



19. MOBILE-FIRST EXPERIENCE AND PWA



The platform must work excellently on:



- Android phones.

- Tablets.

- Desktop browsers.



Include:



- Installable PWA.

- Responsive navigation.

- Fast loading.

- Optimized images.

- Lazy loading.

- Accessible buttons.

- Good contrast.

- Keyboard support.

- Offline access for permitted cached learning materials.

- Network failure handling.



Keep the student experience simple enough for first-time smartphone users.



20. IMPORTANT LEGAL AND TRUST REQUIREMENTS



The platform is an independent educational product.



Do not use Bihar Board or Government logos in a way that suggests official affiliation.



Add a clear disclaimer:



"This is an independent educational platform for Bihar Board examination preparation. It is not affiliated with, endorsed by, or officially connected with the Bihar School Examination Board or Government of Bihar."



Create:



- Privacy Policy.

- Terms and Conditions.

- Disclaimer.

- Contact Us.

- Copyright policy.

- Account deletion request workflow.

- Data deletion process.



Respect copyright. Only publish content that is original, properly licensed, publicly permitted, or supplied with permission.



Provide clear sources for official information.



21. CONTENT IMPORT AND SEEDING SYSTEM



Build an admin-friendly content import system.



Admin must be able to upload:



- CSV question banks.

- Excel question banks.

- Notes documents.

- PDFs.

- Images.

- Model papers.



Create import templates with downloadable examples.



Before importing:



- Validate class.

- Validate subject.

- Validate chapter.

- Validate question format.

- Validate correct answers.

- Detect duplicates.

- Show import preview.

- Show errors.

- Allow correction before final import.



Do not fabricate thousands of questions to make the platform appear complete.



Create a small, clearly labelled demonstration dataset only.



Keep demo data separate from verified published content.



22. REQUIRED USER EXPERIENCE PAGES



Create all of these routes:



PUBLIC:



- /

- /about

- /features

- /pricing

- /contact

- /privacy-policy

- /terms

- /disclaimer

- /login

- /register

- /forgot-password



STUDENT:



- /dashboard

- /study

- /subjects

- /subjects/:id

- /chapters/:id

- /practice

- /practice/:id

- /pyq

- /vvi

- /mock-tests

- /mock-tests/:id

- /results/:id

- /ai-teacher

- /answer-evaluation

- /study-planner

- /leaderboard

- /notifications

- /profile

- /subscription

- /support



ADMIN:



- /admin

- /admin/students

- /admin/academic

- /

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://bseb-exam-saathi.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ca7e515c-4fba-46dd-b0d7-02d3f2305ef6).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
