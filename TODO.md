# Spotter RN — build roadmap

Working in increments, reviewed in Expo Go between each. Typecheck with
`npx tsc --noEmit` after every increment (keep it clean — it has been so far).

## ✅ Done (as of 2026-06-11)

- **1–3. Foundation** — theme (Apple-glass tokens), components (GlassCard,
  Button, CoachCard, ScreenHeader, CoachDock, Bits), zustand stores
  (profile/program/session/settings, AsyncStorage-persisted), data
  (exercises, programs incl. Ronnie Coleman + CBum, coach lines, nutrition),
  logic (suitability w/ Epley e1RM, muscleGroups, orientation).
- **Auth + onboarding** (demo mode) — splash → login/signup/phone/forgot →
  6-step onboarding → tabs.
- **4. Train** — hub, Programs screen (difficulty badges, author lines,
  active-program banner, suitability Alert + anti-hopping Alert), muscle-group
  builder (**multi-group** select), custom exercise modal, exercise library
  (in-page search) + detail.
- **5. Core loop** — live workout (clock, set logging, rest bar, resume),
  complete screen (stats, streak, coach, PRs, share, **post-session "save
  this workout"** offer), history (all-time totals, 14-day bar chart,
  expandable session breakdowns).
- **6–8.** Progress tab, Nutrition tab (segmented, Ugandan food data),
  Profile + Referral + settings pages (Notifications prefs persisted,
  Privacy w/ working data wipe, Help FAQ + contact).
- **My Workouts feature set** — "Create new workout" wizard (name/description/
  groups → exercise picker) at top of Train; My workouts list at bottom
  (Start / How it works / Delete via native menu); **orientation page**
  (`app/train/orientation.tsx` + `src/logic/orientation.ts`) — per-exercise
  what-it-builds / how-the-body-reacts / recovery chip + Spotter principle.
  This is the differentiator vs Setgraph.
- **Chrome fixes** — visible labeled tab bar + CoachDock (daily coach line,
  streak, weekly progress bar; taps to Progress); custom ScreenHeader on all
  pushed screens (native iOS header back-taps were broken — never reintroduce
  native headers); Home programs rail under This Week; quick start →
  multi-group builder.
- **Body page (muscle status grid)** — decided: pushed from Progress (entry
  card under This Week with rested/recovering summary), keeping the 5-tab
  shell intact. `app/body.tsx` + `src/logic/body.ts` (pure data layer —
  per-muscle lastTrainedAt from history via library tags, incl. display-tag
  expansion for custom exercises; recovery state from `orientation.ts`
  `muscleRecoveryHours`: red <50% of window → amber → green, w/ "trained 4h
  ago · ready in 44h"). Weight card on top (latest + delta + log input),
  coach suggestion line, tap rested tile → builder pre-filled via new
  `?group=` param on `train/build`. SVG anatomy upgrade later: swap the
  grid's presentation only — data layer stays identical.
- **Per-workout set log (Setgraph-style)** — every workout (custom or
  program) has its own page: `app/train/workout/[id].tsx` lists its
  exercises w/ last-logged day + Start / How it works / Delete; tap an
  exercise → `app/train/exercise-log/[id].tsx` — all sets ever logged for
  it grouped by day (Today / Yesterday / "Thu, 4 Jun 2026"), set rows w/
  time · reps · kg, and a latest-vs-previous comparison card (sets, reps,
  volume, kg/rep w/ ▲▼ %). Data layer: `src/logic/workoutLog.ts` (pure,
  reads session history). `SetLog.at` timestamp added (stamped in
  `logSet`; older sets show "—"). History cap raised 30 → 200 sessions.
  Entry points: My workouts cards (Train tab, replaced the old Alert
  menu), active-program banner on Programs.
- **Set editing + session pacing** — exercise-log page: tap a set → edit
  sheet (reps/kg, delete w/ confirm), floating green + adds a set (defaults
  from last set; appends to today's session or creates a "Logged sets"
  manual session). Store: `updateLoggedSet` / `deleteLoggedSet` /
  `addManualSet`; `workoutLog.ts` day logs now carry SetRefs
  (sessionId+setIndex). Live workout: rest timer now 2.5 min (150s) /
  3 min (180s) for compound (≥2 muscle groups via library); rest-over →
  local notification "Let's go, no time to waste. Olina amanyi ne sente 💪",
  then a follow-up nag 90s later if still idle: "Owumudde nyoo nawe, mpozi
  oyagala guyiike 👀" (both cancelled by next set / skip / finish / quit)
  via expo-notifications (`src/logic/restNotifications.ts`, try/catch'd —
  Expo Go Android lacks notifications; iOS Expo Go local notifs OK) +
  foreground haptic. Complete-workout under 20 min → coach pushback Alert
  "Jawo Omuzannyo nawe Tubadde twakatandika" w/ Continue / Quit (quit
  still saves logged sets via complete()).
- **Exercise order tracking + resume cursor + progression advice** —
  program store persists per-plan `exerciseOrder` (trained order), written
  on workout complete via `recordExerciseOrder`. Active workout reorders
  the prescription (this-session trained order → last saved order → plan
  order) and, when resuming an unfinished session, auto-scrolls to + badges
  ("Up next — pick up here") the first exercise with an incomplete set;
  next-card gets a cyan border. Workout detail page lists exercises in the
  saved trained order too. Set-details (exercise-log) page gains a "Coach's
  call" progression card (`src/logic/progression.ts`): goal-aware rep ranges
  (build_muscle 8–12, lose_weight 12–20, else 10–15), reads the latest top
  set vs previous day → add 2.5/5 kg (iso/compound), chase reps, or groove
  the load; bodyweight lifts progress by reps/difficulty. Sits above the
  existing compared-to-previous card.

- **MVP audit fixes (2026-06-12)** — rest-over/nag notifications now respect
  the **Coach messages** toggle (settings store); off → in-app countdown +
  haptic only, no permission prompt, no OS pings. Registered
  `expo-notifications` plugin in app.json (for the future EAS dev build).
  Removed dead `src/components/ComingSoon.tsx` (no tab is a stub). Audit
  verdict: frontend is demo-complete — all routes resolve, no stub screens,
  typecheck clean.

## 🔌 Backend integration — phased (backend live: https://spotterug-backend.onrender.com)

Backend = Fastify + MongoDB + Firebase-token auth (project `spotter-development-4316a`).
Client auths with Firebase → sends `Authorization: Bearer <idToken>` → backend
verifies via Admin SDK. `/auth/register` (full profile body) + `/auth/login`
(returns profile or 404). Gender enum is male|female|other (no prefer_not);
daysPerWeek ∈ 2..5 — onboarding must map to these.

- [x] **Phase 1 — Firebase client auth (login/signup/reset)** ✅ 2026-06-12.
  `firebase` JS SDK (v12, works in Expo Go — NOT @react-native-firebase).
  `src/lib/firebase.ts` (public web config + AsyncStorage-persisted
  `initializeAuth`), `src/lib/authErrors.ts` (friendly Luganda-tinted error
  map). Login = `signInWithEmailAndPassword`, signup =
  `createUserWithEmailAndPassword`, forgot = `sendPasswordResetEmail`; all
  with loading + inline error. Store: `setSignedIn`; `logout` now `signOut`s
  Firebase. Google/Phone still demo shortcuts (Phase 3). Returning-user login
  routes to onboarding if no local profile yet — Phase 2 fetches it.
  ⚠️ Admin service-account JSON sitting in the RN dir is a SERVER secret —
  gitignored now; should be DELETED from the app (backend already has it in
  Render env).
- [x] **Phase 2 — backend profile + bodyweight wiring** ✅ 2026-06-12.
  `src/lib/api.ts` (fetch client: fresh ID token per call, 30s timeout for
  Render cold starts, `NoSessionError` in demo mode → callers no-op).
  `src/lib/profileSync.ts`: enum mapping (prefer_not_to_say→other,
  daysPerWeek clamp 2–5, defaults for skipped fields), `fetchBackendProfile`
  (POST /auth/login, 404→null), `registerBackendProfile` (409→fetch
  existing; never throws), `pushProfilePatch` (PATCH /users/me, editable
  whitelist only), `pushBodyWeight`. Wiring: login → backend profile
  (found→tabs, 404→onboarding, unreachable→local fallback);
  onboarding-finish → background register, adopts canonical referralCode;
  `updateProfile` → PATCH; `logBodyWeight` → POST. Admin service-account
  JSON **deleted** from the app. Verified end-to-end against live Render:
  404→register(201)→login→PATCH→bodyweight, all ✓.
- [x] **Phase 2.5 — completed-workout mirror (write)** ✅ 2026-06-13.
  Solved the exercise-id mismatch by mapping local name → backend ObjectId:
  `src/lib/exerciseMap.ts` (GET /exercises — public; network-first +
  AsyncStorage cache; alias "Dumbbell Curl"→"Dumbbell Bicep Curl"). All 15
  backend exercises map; local-only/custom ones skip (sets stay local).
  `src/lib/sessionSync.ts` `mirrorCompletedSession` — on workout complete the
  store fires a background, never-throws mirror: POST /sessions (date only,
  no planId) → PATCH each set → POST /complete; backend re-runs
  PR/streak/coach server-side (response ignored — local already computed).
  No-op in demo (no Firebase user). Verified end-to-end on live Render:
  POST→PATCH×2→complete → newPRs 1, streak 1, /prs persisted ✓.
- [x] **Phase 2.6 — read-back / restore on fresh device** ✅ 2026-06-13.
  `src/lib/backendRestore.ts` `fetchBackendData` — parallel GET /sessions
  (limit 200) + /prs + /bodyweight + /dashboard, mapped to local types:
  sessions via exerciseMap reverse (backend ObjectId → name → local slug),
  PRs from populated exerciseId.name, bodyweight loggedAt→recordedAt, streak
  straight from /dashboard. `exerciseMap.ts` now exposes both nameToId +
  idToName (cache key bumped v2). Store gains `hydrateFromBackend` —
  **fills only empty fields, so on-device data always wins** (no dedupe
  needed, no clobber). Triggered from `postAuth.routeAfterSignIn` on the
  registered-user path, background + only when local is empty. Verified all
  four read shapes against live Render ✓. Backend data sync is now
  round-trip complete (write mirror + read restore).
- [x] **Phase 3 — auth closed** ✅ 2026-06-12. Google sign-in fully coded:
  `src/lib/googleAuth.ts` (expo-auth-session `useIdTokenAuthRequest` →
  Firebase `signInWithCredential`) + shared `src/lib/postAuth.ts`
  (`routeAfterSignIn`: backend profile → tabs / 404 → onboarding / offline →
  local) used by email AND Google on both screens. Demo shortcuts REMOVED
  (store `signIn` action deleted — no more fake sessions that desync from
  the backend). Phone auth REMOVED (button + `app/phone-auth.tsx`) — RN
  phone OTP needs native verification (dev build + console enablement +
  SMS billing); revisit post-dev-build if wanted.
  **Google activation checklist (no code changes needed):**
  1. [x] iOS OAuth client — from GoogleService-Info.plist (iOS app
     registered in Firebase): `iosClientId` in app.json
     `expo.extra.googleAuth` + reversed-client-id URL scheme added to
     `expo.scheme` (needed by the dev build for the OAuth redirect).
  2. [ ] Firebase Console → Authentication → Sign-in method → **enable
     Google** (re-verified 2026-06-13 via getProjectConfig: still NOT
     enabled — registering the iOS app is a different switch). Without it
     `signInWithCredential` fails with operation-not-allowed.
  3. [ ] Enabling it auto-creates a **Web client ID** — paste into
     app.json `webClientId` (and an Android OAuth client later for
     Android builds).
  4. [ ] EAS dev build — Google OAuth cannot run inside Expo Go; the
     button explains this until then (gated via executionEnvironment).
- [ ] **Phase 4 — push notifications** — FCM; needs EAS dev build. Prefs
  already collected + respected by rest alerts.

## 🛠️ Workflow & data improvements (requested 2026-06-13) — phased

Big interdependent batch; phased to avoid rework (schedule + taxonomy are
data-model changes that ripple).

- [x] **Phase A — workout execution** ✅ 2026-06-13.
  - #2 Incomplete sessions are never saved. Quitting under 20 min (or via the
    X) now DISCARDS via `abandon()` — previously the under-20 "Quit" called
    `doFinish()`/`complete()` and saved it. Nothing reaches history/progress/
    backend until `complete()`. Copy: "Quit & delete".
  - #5 Dynamic sets live: per-row remove (–) + "Add set" per exercise. New
    store action `setExerciseSets` (replace an exercise's sets wholesale,
    preserves per-set `at` by index) makes the live screen authoritative, so
    add/remove/uncheck stay consistent with what's saved. Replaced the old
    append-only `logSet` flow on the active screen.
- [x] **Phase B — creation flexibility** ✅ 2026-06-13.
  - #1 Custom sets: per-exercise sets/reps confirmed (was already adjustable;
    now lives in the editable "Your workout" list). Default 3/10, change per
    exercise.
  - #7 Edit before saving: new ordered-picks model `src/logic/usePicks.ts`
    (Pick[] not a map → order = workout order) + `WorkoutPicks` component
    (reorder ↑/↓, remove ×, sets/reps steppers). Both builders (build.tsx
    Quick Workout + new-workout.tsx) refactored: library list is now pure
    add/remove toggles; the editable summary holds ordering + volumes. Plans
    build from the ordered picks, so exercise order is preserved into the
    workout.
- [x] **Phase C — schedule model** (#3, #4, #6) ✅ 2026-06-13.
  Program store gains `schedule: Record<weekday 0–6 getDay, planId>` +
  `assignToDay`/`clearDay` (deleteCustomPlan also strips the plan from any
  scheduled days). `src/logic/schedule.ts` (WEEKDAYS, Monday-first
  WEEK_ORDER, `todayWeekday`, `resolvePlan` across custom+catalogue).
  - #3 Home "Today's workout" now reads `schedule[todayWeekday]` — the plan
    assigned to today's weekday, recurring weekly (NOT todayPlan/random/
    recent). Empty → "Rest day, tap to plan" → create-for-today.
  - #6 New `app/train/schedule.tsx` weekly planner (Mon-first, today
    highlighted). Empty day → `new-workout?day=N` (create flow assigns on
    save). Quick-access "Schedule" tile added to Train tab.
  - #4 Filled day → Alert: Start / Edit workout / Delete & create new /
    Cancel. Edit → `new-workout?editId=&day=`; Delete & create → clearDay +
    create-for-day.
  - new-workout.tsx now takes `day` (assign on save) + `editId` (prefill from
    existing plan via derived groups + picks, overwrite in place). Save label/
    header adapt ("Save to Tuesday", "Edit workout").
  NOTE: assigning an ALREADY-created standalone workout to a day isn't wired
  (spec's #6 = create-new for empty days, which is done).
- [x] **Fix — Train "Today's workout" unified with schedule** ✅ 2026-06-13.
  The Train tab card previously read `todayPlan` (a persisted/last-loaded
  plan), so it showed a stale workout even when nothing was scheduled. Now it
  reads `schedule[todayWeekday]` exactly like Home: shows today's scheduled
  workout or "Rest day — tap to plan one"; the card + primary button start
  today's plan (setting todayPlan first) or route to create-for-today. No
  more blind `push('/workout/active')` (which could seed active.tsx's default
  4-exercise fallback). Home + Train are now consistent.
- [ ] **Phase D — muscle taxonomy + recommendations** (#8, #9) — replace broad
  groups (Chest/Back/Legs/Shoulders/Arms/Core) with fine-grained: lats, mid
  back, upper/lower traps, rear/front/side delts, upper/lower chest, quads,
  hamstrings, glutes, calves, biceps, triceps, forearms, abs. Ripples:
  exercises data tags, `muscleGroups.ts`, builders, `orientation.ts` science
  map + `body.ts` recovery grid, recommendations. #9: muscle-group recos show
  ALL workouts (system + custom) for the group, filterable by difficulty /
  type / experience. Biggest phase — done last so creation flow is settled.

- [x] **Bugfix — per-account data isolation** ✅ 2026-06-13. Home "This week"
  (and history/PRs/streak) showed leftover dev/demo data on a brand-new
  account because nothing cleared the session store when a different account
  signed in. Added `lastUid` to the profile store + `syncAccountData()` in
  postAuth: on every auth-establishing path (login, Google, email signup) it
  resets the session store when the Firebase uid differs from `lastUid`, then
  restore re-hydrates the correct account; same-user re-login keeps data.
  Existing stale data clears via Profile → Privacy → Clear on-device data, or
  automatically on the next sign-in.

- [x] **Comprehensive exercise catalogue + seed** ✅ 2026-06-13. Expanded
  from 22 → **71 exercises** across all groups/equipment, authored in BOTH
  `src/data/exercises.ts` (local — what the builder lists) and
  `Spotter_Backend/scripts/seed.ts` (names matched for sync). Ran the seed
  against production Atlas → live `/exercises` now returns 71 (verified).
  Build page reads the local catalogue, so it now shows a rich list per
  muscle group (note: you still pick a muscle-group chip first to filter).
  Extended `muscleGroups.ts` filters (Back←lats/traps, Core←abs/obliques)
  and `body.ts` tag expansion (lats/traps→back, obliques→core) for the new
  tags. NOTE: user-created custom exercises remain local-only (not seeded).
- [x] **Learn → Muscle anatomy guide** ✅ 2026-06-13. `src/data/anatomy.ts`
  (18 trainable muscles: upper/lower chest, lats, traps, rhomboids, lower
  back, front/side/rear delts, biceps/triceps/forearms, quads/hams/glutes/
  calves, abs/obliques — each with what-it-is / what-it-does / how-to-train
  (catalogue exercises) / recovery). `app/learn/anatomy.tsx` — region filter
  chips + expandable cards. Entry point: "Muscle anatomy guide" card on the
  Train hub.

- [x] **Drag-to-reorder exercises on the workout page** ✅ 2026-06-13.
  Added the gesture/animation stack (Expo SDK 54): react-native-gesture-handler,
  react-native-reanimated 4 + react-native-worklets, react-native-draggable-
  flatlist. New `babel.config.js` (babel-preset-expo auto-adds the worklets
  plugin); root wrapped in `GestureHandlerRootView` (`app/_layout.tsx`).
  `app/train/workout/[id].tsx` rewritten with DraggableFlatList: CUSTOM
  workouts show a ≡ handle (grab to drag a row up/down); order persists to the
  plan via `saveCustomPlan`. Catalogue programs are read-only (no handle).
  Tap-to-open-set-log preserved (separate Pressable from the handle).
  Consequence: removed the old `exerciseOrder` auto-sort — the active screen
  now uses plan order (+ resume order), so the user's drag order is honored on
  a fresh start. `exerciseOrder` store field is now unused (left, harmless).
  ⚠️ NEEDS `npx expo start -c` (babel/reanimated) + on-device gesture test —
  couldn't verify drag here. draggable-flatlist@4 reanimated-4 API compat
  confirmed by source inspection.

- [x] **Resume-workout (same-day) + progress graph** ✅ 2026-06-13.
  - Active screen X now branches: nothing logged → discard; <20 min unfinished
    → "Quit & delete"; **≥20 min with sets → "Done for now?" → Keep training /
    Finish & save / Resume later**. "Resume later" (`pauseAndLeave`) leaves
    without complete/abandon, so the session persists.
  - Home + Train "Today's workout" detect a today session with logged sets and
    show **"Resume workout"** → reopen active (todayPlan untouched so the
    prescription matches); active restores sets/kg/checkmarks (already did).
  - Same-day only: session store `start()` resumes only if startedAt is today
    (else fresh), + `pruneStaleSession()` called on Home/Train mount drops a
    previous-day session → back to "Start workout".
  - Progress graph (#3): exercise-log page now has a volume-per-session bar
    chart (last 8 days, latest highlighted) above the compare-to-previous card.
  Note: `exerciseOrder` store field now fully unused (left harmless).

- [x] **PRs: earn-on-completion + delete-with-workout** ✅ 2026-06-13.
  - PRs now only awarded when the workout is finished with EVERY exercise
    wrapped (all set rows checked). `complete(awardPRs)` skips the PR check
    when `awardPRs` is false; active screen computes `allComplete` and passes
    it. Closing an incomplete workout still saves it (streak/history) but earns
    no records — no reward for bailing early.
  - Deleting a custom workout offers to clear its linked PRs:
    `src/logic/deleteWorkout.ts` `confirmDeleteWorkout` — 3-way Alert (Cancel /
    Keep records / Delete records too) shown only when the workout has PRs for
    exercises NOT used by any other custom workout (shared-exercise PRs are
    never lost). Store: `deletePRs(exerciseIds)`. Wired into workout-detail +
    Programs delete.

### Other
- [ ] **Device pass** — full Expo Go run-through on iPhone. Verify: resume
  auto-scroll timing on long workouts; Android Expo Go has no local
  notifications (iOS only); keyboard avoidance on edit-set/weight sheets;
  real Firebase login/signup/reset against the live project.

## Known placeholders

- Help page: support@spotter.app + WhatsApp 256700000000 are stand-ins.
- Referral stats are "—" until backend.
- Exercise detail images: placeholder (Cloudinary URLs come with backend).
