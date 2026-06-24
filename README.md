# Spotter — React Native (Expo)

The iPhone-first clone of the Spotter Flutter app, styled after Apple Fitness:
true-black canvas, frosted-glass cards, floating blurred tab bar, native
alerts and haptics. Runs in **Expo Go** — no Mac or Xcode needed.

## Run it

```bash
npm install
npx expo start
```

Scan the QR code with the iPhone camera → it opens in Expo Go.

**If Expo Go complains about an SDK version mismatch** (the App Store version
of Expo Go only supports the latest SDK), upgrade the project to match:

```bash
npx expo install expo@latest
npm run fix-versions   # aligns every expo-* package to the SDK
npx expo start -c
```

## Status — building in increments

| # | Increment | Status |
|---|-----------|--------|
| 1 | Foundation: theme, glass components, stores, data, logic | ✅ |
| 2 | Auth + onboarding flow (demo mode) | ✅ |
| 3 | Tab shell + **Home screen** | ✅ |
| 4 | Train: programs (suitability + anti-hopping), muscle-group builder, library | ✅ |
| 5 | Live workout + workout complete (PRs, streak, coach) + history | ✅ |
| 6 | Progress: week dots, streak share, PRs, body weight | ✅ |
| 7 | Nutrition (Ugandan food guide, segmented) | ✅ |
| 8 | Profile polish + referral | ✅ |
| 9 | Real Firebase auth + backend API wiring | ⏳ after UI approval |

**Demo mode:** like the Flutter app before `flutterfire configure`, everything
runs on-device — login is simulated, data persists via AsyncStorage. The
stores are shaped so the Firebase JS SDK and the Fastify backend drop into
`src/stores/*` later without touching screens.

## Layout

```
app/                 file-based routes (expo-router)
  index.tsx          animated splash → login / home
  login, signup, phone-auth, forgot-password
  onboarding/        name → body → goal → schedule → experience → first-workout
  (tabs)/            Home · Train · Progress · Nutrition · Profile
src/
  theme.ts           colors, type scale, spacing (Apple-glass tokens)
  components/        GlassCard, Button, CoachCard, Bits (chips/fields/steppers)…
  stores/            zustand + AsyncStorage: profile, program, session
  data/              exercise catalogue, program catalogue, coach lines, nutrition
  logic/             program suitability (Epley e1RM), muscle-group filters
```

The backend (`../Spotter_Backend`) is client-agnostic — both this app and the
Flutter app will talk to the same API.
