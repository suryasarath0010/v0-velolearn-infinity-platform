# VeloLearn Onboarding Experience

**Status:** Product/UX specification — implementation not yet started  
**Target branch:** `feat/onboarding-experience`

## Product goals

- Help a new learner feel welcomed and understood.
- Personalise the initial workspace without creating a long registration form.
- Support school learners, university learners, professionals, self-learners and teachers.
- Keep sensitive or unnecessary profile information optional.
- Let people begin learning without completing every setup step.
- Make preferences editable later in Settings.

## Experience structure

Use a two-stage flow. Stage 1 is the short guided setup. Stage 2 contains optional workspace setup and a product tour. Show a clear progress indicator and distinguish required steps from optional ones.

### Stage 1 — Create your learning identity

1. **Welcome to VeloLearn**
   - Explain the promise: “Learn anything. Understand everything.”
   - Primary action: Get started.
   - Secondary action: Sign out / return to sign-in when applicable.

2. **What best describes you?**
   - Multi-select: School student, University learner, Professional, Self-learner, Teacher.
   - Allow multiple roles; do not infer a role from age or email.

3. **Where do you study or work?**
   - Optional organisation name and type: school, college, university, company, other.
   - Skip is always available. Do not require exact institution details.

4. **Your education system** (conditional and skippable)
   - Show education-specific fields when the user selected a learner role.
   - Country, education system/curriculum, board, grade/year/qualification and subjects should be progressive selections, not one enormous form.
   - Never assume the user is in a particular country or curriculum.
   - Teachers and professionals can skip or select a relevant alternative.

5. **Choose your appearance**
   - Display mode: Dark (recommended default), Light, System.
   - Accent: Cyan (default), Purple, Blue, Green, Pink, Orange.
   - Background: Subtle gradient (default), Solid, Wallpaper.
   - Show a live preview and a reset-to-default action.
   - Do not make customisation a paid feature.

6. **Your learning preferences**
   - Preferred language.
   - Subjects and interests (multi-select plus “Other”).
   - Preferences are optional and editable later.

7. **What would you like to achieve?**
   - Examples: Prepare for an exam, understand a subject, learn a skill, research a topic, teach a class, explore personal interests.
   - Allow multiple goals and free-form “Other” only when useful.

8. **Preview your VeloLearn workspace**
   - Show a dashboard preview reflecting selected role, subjects and appearance.
   - Explain that recommendations can be changed or dismissed.
   - Primary action: Finish setup; secondary action: Skip personalisation.

### Stage 2 — Optional workspace setup

9. **Explore topics** — optional deeper interest selection.
10. **Bring your materials** — optional upload/import entry point; no upload required to continue.
11. **Set up your planner** — optional study/work availability and reminder preferences. Ask for notification permission only when the user enables reminders, not during initial onboarding.
12. **Accessibility preferences** — optional text size, reduced motion and other supported accessibility controls. Respect system reduced-motion preference by default.
13. **Take a quick tour** — optional, dismissible tour of currently available workspaces. Clearly label prototype or unavailable features; never imply planned functionality is live.
14. **Enter your dashboard** — complete onboarding and open the personalised home workspace.

## Interaction rules

- Stage 1 should be completable quickly; optional steps must not block access.
- Every non-essential question has a visible Skip or “Not now” action.
- Back navigation preserves entered choices.
- Progress indicators must not imply that optional steps are mandatory.
- Support keyboard navigation, visible focus, screen readers, responsive mobile layouts and adequate colour contrast.
- Avoid motion that is essential to understanding; honour reduced-motion preferences.
- Do not use dark patterns, guilt language, countdowns or forced permissions.
- Provide “Change later in Settings” reassurance where appropriate.
- Save progress safely so an interrupted setup can resume.
- Do not show onboarding again on every login after completion; provide a deliberate “Restart setup” option in Settings if desired.

## Privacy and data handling

- Collect only information needed to personalise the product.
- Institution name, education details, subjects, interests, goals and planner preferences are optional.
- Explain why a field is requested when the reason is not obvious.
- Do not request date of birth, government ID, precise location, phone number or sensitive personal information for ordinary personalisation.
- Do not silently use onboarding answers to infer sensitive traits.
- Learning DNA, behavioural profiling and adaptive personalisation require a separate transparent explanation and appropriate user controls; onboarding answers alone are not consent to hidden profiling.
- Keep appearance and basic preference settings separate from sensitive learning analytics.
- Define server-side persistence, access controls, retention and deletion before enabling account-synced profile storage. Do not rely on browser-provided role or plan values for authorization.
- No database migration or hosted Supabase change is authorised by this UX specification.

## Appearance defaults

- Default mode: Dark.
- Default accent: Cyan with restrained violet secondary highlights.
- Default background: Deep charcoal with a subtle gradient; avoid pure-black glare where possible.
- Offer Light and System modes with equivalent design quality.
- Offer Solid and Wallpaper backgrounds as alternatives.
- Offer Compact, Comfortable and Spacious density later in Appearance Settings; do not overload the initial appearance step.
- Keep appearance customisation available to every plan.

## Completion and routing

- Authenticated new users who have not completed onboarding should be routed to the onboarding flow after successful sign-in/sign-up.
- Existing users must not be forced through onboarding again.
- A safe, validated internal return destination may be remembered and resumed after onboarding; external redirect URLs must never be accepted.
- OAuth and email-confirmation flows must converge on the same post-auth onboarding decision.
- When auth is not configured in a preview deployment, the existing honest prototype experience should remain accessible.
- Define and test the completion state and profile persistence before changing auth callback or proxy routing.

## Delivery sequence

1. Build the accessible onboarding shell, progress indicator and step navigation.
2. Implement role selection and conditional education questions.
3. Implement appearance selection with live preview.
4. Implement learning preferences, goals and dashboard preview.
5. Add optional Stage 2 entry points and dismissible tour.
6. Implement secure, account-scoped persistence and resume behaviour after reviewing the existing auth/data model.
7. Integrate post-auth routing for email and OAuth paths.
8. Add automated component, accessibility, auth-flow and end-to-end tests.

## Honest product status

The onboarding is a planned product experience. It must not advertise AI, media creation, exam archives, integrations or other capabilities as available unless the corresponding feature is implemented and verified. The dashboard preview may show future workspace concepts only when they are clearly labelled as previews.


## Profile persistence and resume

- Authenticated users' onboarding selections are saved through the same-origin, server-side `/api/onboarding/profile` endpoint when they press **Save and continue** or finish/skip onboarding.
- The current implementation stores a versioned `velolearn_onboarding` preferences object in the signed-in user's Supabase Auth `user_metadata`. This is personal, user-editable profile data only; it must never be used for authorization, role checks, access control, billing, or entitlements.
- The endpoint requires a verified Supabase user, enforces same-origin writes, a bounded request body, strict Zod validation, and no-store responses. Invalid stored metadata is ignored safely.
- Incomplete profiles resume at the last saved step. A completed profile is not sent through onboarding again and is routed to the dashboard. Users can skip onboarding.
- This is an interim persistence choice to avoid an unreviewed hosted database migration. A dedicated `public.profiles` table with narrowly scoped RLS may replace it after the migration is generated, independently reviewed, and approved for a staging environment. No hosted schema or production database was changed by this work.
- Changes made on a screen are saved when the user presses **Save and continue**; navigating away before that action may leave the current screen's latest edits unsaved.


## Appearance and profile settings

- Authenticated users can revisit their saved appearance and learning profile from **Account → Profile and settings** without restarting onboarding.
- The settings screen edits theme mode (Dark, Light, System), accent colour, background style, country/region, education system, grade/qualification, optional organisation, preferred language and subjects.
- Saving uses the same validated, same-origin profile endpoint as onboarding and preserves the existing onboarding completion state.
- The root AppearanceProvider loads the saved profile and applies theme, design-token colours, accent, system preference changes and background treatment. Changes saved from onboarding or Account Settings are applied immediately in the current session.
- The current application still contains screens with hard-coded dark styling. Those screens need incremental migration to the shared design tokens before Light/System can be considered visually complete across the entire product.
- Appearance is a user preference, not an access-control or entitlement signal.

## Personalised dashboard

- The authenticated dashboard reads the validated, versioned onboarding profile from the signed-in user's Auth metadata on the server and passes only the validated profile into the client view.
- The learner profile section can show selected learner roles, subjects, learning goals, grade/qualification, education system and country. Empty fields are omitted and users can edit the profile from the Account settings link.
- The dashboard does not invent mastery, streaks, study time, recommendations, exam readiness or progress metrics. Existing browser-local chat and PDF counts are explicitly labelled as local prototype activity.
- Personalisation currently changes the profile summary and appearance. It does not yet change the underlying feature catalogue, AI routing, content recommendations or learning plan because those systems are not connected.


## Explainable dashboard recommendations

- The first recommendation layer is deterministic and rule-based. It uses only explicitly selected learner roles, subjects and goals plus counts of saved PDF previews and prototype chat conversations already held in the current browser.
- Suggestions explain why they appear and link only to currently available workflows: PDF text reading, the browser-local Learning Library, the prototype chat workspace, or profile editing.
- No PDF preview text, filenames, chat messages, inferred ability, mastery, exam readiness, or streaks are used. No recommendation data is sent to an AI provider or added to server-side tracking.
- Browser-local counts are unavailable until hydration completes; the recommendation section waits until then to avoid displaying misleading initial counts.
- This is a transparent first version, not a trained recommender or adaptive learning engine. Future recommendations require reliable, consented learning events and evaluation before being described as personalised intelligence.


## Privacy-first learning activity history

- The first activity log is browser-local and account-key scoped. It stores only an allowlisted event type and timestamp, retains at most 100 events from the previous 365 days, and ignores malformed, unknown or future-dated entries.
- Current events: saving a PDF text preview, opening a saved PDF preview, and opening the prototype chat workspace. No filenames, document text, prompts, messages, attachment names, inferred ability or assessment results are stored in the activity log.
- The dashboard displays a short recent-event list and clearly labels it as browser-local activity history, not mastery or progress measurement. Browser storage may be cleared by the user or browser and is not synced across devices.
- This first implementation does not claim that opening a source means it was read or understood. A genuine reading-session completion signal requires a future reader experience with explicit start/finish semantics and user controls.
- No activity is sent to the server or an AI provider. A future cross-device activity service would require a separate consent, retention, export and deletion design review before implementation.


## Explicit reading sessions

- Each saved PDF text preview can start one local reading session. The learner explicitly starts, pauses, resumes, finishes or discards the session.
- The timer measures elapsed wall-clock time while the session is running; paused time is excluded. Switching to another preview does not create a second concurrent session. The user must return to the original preview to finish or discard it.
- Only a completed session event is added to browser-local activity history, with its completion timestamp and a bounded duration in seconds (1 second to 8 hours). The session itself is held in component memory; refreshing or closing the page discards an unfinished session. No reading position, document text or content is recorded.
- A completed session is a self-reported time signal, not proof that the learner read, understood or mastered the material. The interface labels it as a reading session, not a study score.


## Page-aware local reading workspace

- Newly processed PDFs include original one-based page text previews for the Learning Library. Blank pages retain their original page numbers.
- Page text is bounded to 4,000 characters per page and 100,000 characters total per saved item, with at most 300 pages. The UI explicitly marks shortened page text; it does not claim to be a full-fidelity PDF viewer.
- The library remembers the current page locally. Previous/Next controls and a progress indicator use original PDF page numbering.
- Learners can add or edit a note attached to the current page. Notes, page text and reading position stay in browser-local library storage; they are not sent to the server or AI provider and do not sync across devices.
- Older saved items without page-level extraction continue to show their existing text preview and are labelled as lacking page navigation.
- Page notes are capped at 4,000 characters each and are stored only for pages within the source's page count. Users can remove the library item to remove its local page text and notes.
