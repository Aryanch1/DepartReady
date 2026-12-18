# DepartReady

Leave on time, every time. DepartReady works backwards from when you must arrive and gives you one exact leave by time, a calm countdown status, a station by station timeline, a packing checklist for your transport, saved trips, and a plain words AI coach.

Built by Aryanmouli Cherupalli.

- Live web app: coming soon
- Figma design: https://www.figma.com/design/E73BLx5sTI95ytZ1xwnGN6

## Who it helps

Commuters, students, travellers and anyone who has ever sprinted for a train. If you know where you are going, when you must be there, and roughly how long the journey takes, DepartReady turns that into a single calm decision: leave by this time.

## Features

- Exact leave by time: arrival minus travel minus buffer, with a get ready time sized to your transport (walk, bus, train, drive, bike).
- Countdown status that updates live: Relaxed, Get ready, Leave now, Running late.
- Vertical transit timeline with station dots: get ready, leave by, travel, buffer window, arrive.
- Packing checklist per transport mode, with tick off progress.
- Saved trips for regular journeys, plus a history of plans and coach drafts with one tap reuse and a clear history control.
- Plain words AI coach: a simple plan, a running late message you can send as is, and a packing summary. The coach runs through a Python serverless backend calling Google Gemini server side; without a key it uses a clearly labelled on-device DEMO engine, and every other feature works fully either way.
- Accounts: welcome gate with Continue with Google, create account, log in with forgot password, or continue without an account (guest mode lasts for the visit only). Signed in users stay signed in, can edit their display name and profile picture, see their sign in method, request a password reset, and sign out. Plan selections start fresh every visit while saved trips and history persist.
- Premium transit map design: cream paper, deep green and coral, Outfit display type, bottom dock with a raised Depart button, spring press states, a train dot refresh motif, and responsive layouts from small phones to desktop.

DepartReady plans from the times you enter. It does not read live traffic, transit delays or weather, so check your route before you leave.

## Tech stack

- React Native + Expo (SDK 58) + TypeScript, one codebase for Android, iOS and web (expo-router).
- Python backend: `api/coach.py`, a Vercel serverless function calling Gemini `gemini-3.5-flash-lite` through the Google AI Studio OpenAI compatible endpoint. The `GEMINI_API_KEY` environment variable is read server side only and never ships in app code. Without it, the endpoint and the app both fall back to the labelled demo coach.
- Firebase Authentication + Firestore wiring (platform split `lib/firebase.ts` / `lib/firebase.native.ts`, owner only rules in `firestore.rules`). No Firebase project is configured yet: `firebaseConfigured` is false and the config holds TODO-DEPARTREADY placeholders, so the app runs in full local and guest mode. To enable accounts, create the project, enable Email/Password and Google sign-in (email link off), add the web domain to authorized domains, paste the web config into both firebase files, and set `firebaseConfigured` to true in `lib/config.ts`.
- react-native-reanimated, react-native-gesture-handler, expo-blur, expo-haptics, expo-linear-gradient, react-native-svg.

## Run it

```bash
npm install
npm run web        # web
npm run android    # Android (Expo Go or a dev build)
npm run ios        # iOS (Expo Go)
npm run typecheck  # TypeScript, zero errors expected
npm run lint
npx expo export --platform web
python3 -m unittest discover tests   # Python coach tests
```

Android preview APK: `eas.json` carries a preview profile, and `.github/workflows/build-apk.yml` builds a release APK and publishes it to a GitHub Release stamped from the `package.json` version. iOS runs through Expo Go or the web app from the same codebase.

Web deploy (Vercel): framework Other, build `npx expo export --platform web`, output `dist`, install `npm install`, with `GEMINI_API_KEY` set as a server side environment variable for the live coach. `vercel.json` ships `cleanUrls` so deep links like `/settings` reload cleanly.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See [LICENSE](LICENSE).
