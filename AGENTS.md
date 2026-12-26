This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## This project (Tickly)

Acoustic timegrapher + watch collection app. UI language: Korean. Owner tests the **web build on iPhone Chrome** (GitHub Pages) first; the native iOS build (EAS → TestFlight) comes later.

- Deploy: every push to `main` runs `.github/workflows/deploy-web.yml` (DSP tests → typecheck → `expo export -p web` → GitHub Pages at `https://hyuhnhokimphdcourse.github.io/tickly/`). Web `baseUrl` is `/tickly` in app.json.
- Before pushing, run: `npm run test:dsp`, `npx tsc --noEmit`, `npx expo lint`. Do not push if the DSP tests fail.
- `src/dsp/timegrapher.ts` is the measurement core. Definitions follow vacaboja/tg: amplitude = LA / (2·sin(π·τ/T)), beat error = |T/2 − tic_to_toc|, rate = 86400·(P_nom/P_meas − 1). Any change there needs a new or updated case in `scripts/test-dsp.ts`.
- Native mic: local Expo module `modules/tick-mic` (Swift, AVAudioEngine, `.measurement` mode). Web mic: `src/audio/mic.web.ts` (getUserMedia; `primeAudio()` must run synchronously inside the tap for iOS WebKit).
- Data lives on-device (AsyncStorage / localStorage on web) and, on web, syncs to the user's own Google Drive (`src/lib/cloud/`): GIS token model + Drive REST, scope `drive.file`, one JSON file `Tickly/tickly-data.json`. OAuth web client ID is in `src/lib/cloud/config.ts` (public; authorized origin `https://hyuhnhokimphdcourse.github.io`). Merge rules in `src/lib/cloud/merge.ts` (tombstones for deletions, `updatedAt` wins); run `npm run test:merge` after changing them. Native build: Drive is stubbed; plan is iCloud first.
- Web photos are stored as downscaled JPEG data URLs (`src/lib/photo.web.ts`) so they survive reloads and travel in the sync file.
- Diagnosis thresholds in `src/lib/diagnose.ts` cite their sources; keep app-defined rules labelled as such in the UI.
- Installable web app (PWA): `public/index.html` (template: iOS home-screen meta, boot splash), `public/manifest.webmanifest`, `public/icons/`, `public/sw.js` (offline cache). After `expo export -p web`, `node scripts/pwa-postexport.mjs dist` fills the service worker's precache list/version and writes `404.html` + `.nojekyll` (the CI does this). Registration and the install prompt live in `src/lib/pwa(.web).ts`; `src/components/install-card.tsx` shows install instructions until the app runs standalone.
- Design system: palette from a watch movement (rhodium greys, blued-steel `accent`, ruby `ruby`, brass `brass`) in `src/theme.ts`; numerals use Barlow Condensed (`F.num*`, loaded per weight in `src/app/_layout.tsx`); custom line icons in `src/components/icons.tsx` (no emoji or unicode arrows in UI). The timing diagram is a paper strip (`scope*` tokens); the rate scale is a regulator index (`src/components/regulator.tsx`). Prefer `Group`/`ListRow` for lists, `Header` for screen titles; no English eyebrow labels.
- Brand assets: `assets/brand/*.svg` are the sources (blued sunburst dial, brass balance wheel, hairspring, ruby jewel); PNGs are rendered with `rsvg-convert` (icon flattened to RGB, no alpha, for App Store).
- Features added for release: first-run onboarding (`src/components/onboarding.tsx`, `settings.onboarded`), service history per watch (`Watch.services`, `src/components/service-section.tsx`, next overhaul from `spec.serviceYears`), to-do list and 7-day report on the 기록 tab (`src/lib/insights.ts`, app-defined rules), backup file save/restore (restore merges via `mergeData`), CSV exports (`src/lib/export.ts`), root `ErrorBoundary`.
- Native release docs: `docs/RELEASE.md`, `docs/store-listing.md`; privacy policy page `public/privacy.html` (served at /tickly/privacy.html).


## Photo search (on-device)
- `src/lib/catalog-data.ts`: caliber specs (one place, with sources) + product lines/references. Unconfirmed spec = null. Never guess.
- `src/lib/vision/`: `ocr.ts` (PP-OCRv4 text reading, platform-free), `match.ts` (dial words + colour → top 3), `learn.ts` (photos the user confirmed, device only), `scan.web.ts` (onnxruntime-web) / `scan.ts` (native stub, not wired).
- Models come from npm (`@gutenye/ocr-models`, `onnxruntime-web`); `scripts/ocr-assets.mjs dist` copies them after export. ~30 MB, lazy-loaded, excluded from the service worker precache, kept in cache `ocr-tickly-1` (bump the name when the models change).
- For `expo start --web`, run `node scripts/ocr-assets.mjs` first (writes the git-ignored `public/ocr`).
- `npm run test:vision` uses drawn dials, not real product photos.
