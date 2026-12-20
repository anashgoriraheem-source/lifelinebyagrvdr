# Dual-mode and SOS — verification report

Date: 2026-11-25
Branch: `feature/dual-mode-android-sos`

This report separates what was actually run from what was not. Nothing below
was inferred from reading code alone unless it says so.

## Commands

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | pass, no output |
| `npx vitest run` | **21 files, 185 tests, all pass** (17 new SOS tests, 4 mode-routing tests) |
| `npm run build` | pass (Nitro/Cloudflare output; Netlify preset unchanged) |
| `npx vite dev` | starts; routes below were driven in Chromium |

The baseline before this branch was 164 tests. `src/lib/emergencySession.test.ts`
adds 17:

- countdown clamping (5–60 s, 15 s default), absolute-deadline countdown,
  progress 0→1, `mm:ss` formatting;
- call-candidate ordering (primary first), callable-only filtering, 5-contact
  cap, skipping attempted contacts;
- escalation only with observable call state, only after a finished call, never
  for `dialing`/`connected`, never without a next contact, never before the
  delay;
- readiness blockers (no contact, automatic calling without consent) and
  warnings (browser cannot dial, permission missing, test mode);
- honest descriptions (`dialling` is not "connected", simulated is "not
  placed", cancel says no call placed);
- log lines count *initiated* calls, never delivered ones.

`src/lib/mode.test.ts` adds 4 routing tests: `/` is the chooser, the five
emergency prefixes (and their sub-paths) are emergency, the learning routes
including `/schedule` are learning, and prefix matching stops at a path segment
(`/emergency-room` is learning, not emergency).

## Browser checks (Chromium via the in-app browser, dev server)

Pages loaded with **zero console errors** (apart from Chromium's own
"vibrate needs a user gesture" notice during the scripted test, which is a
browser rule, not an app fault):

| Path | Checked |
| --- | --- |
| `/` | mode chooser, logo renders, language step, both links |
| `/learn` | gold hero, three tiles, progress ring reads 0 / 100, quick access |
| `/emergency` | red status bar, press-and-hold SOS, readiness warning, tabs |
| `/guide` | 18 topics / 6 call-first (counted from data), search, popular grid |
| `/assistant` | gold hero + existing local search/library intact |
| `/settings` | countdown, alarm, consent, escalation, permissions, test mode |

No horizontal overflow at the preview width (`scrollWidth === clientWidth` on
`/learn` and `/emergency`).

### Phone and desktop sweep (Playwright, installed Edge)

A second pass drove `/`, `/learn`, `/guide`, `/assistant`, `/emergency`,
`/settings`, `/contacts` and `/monitor` at **390 × 844** and **1265 × 900**.
Every route reported `documentElement.scrollWidth === clientWidth`, the correct
`data-mode` (`learn` or `emergency`), and no console or page errors. `/monitor`
draws Leaflet tiles and globe SVG wider than the frame; they are clipped by their
own containers, and the document itself still does not scroll sideways.

One layout defect was found and fixed: the "Manage" link in a settings row
shrank until the word wrapped as "Mana/ge" at 390 px. `.ll-set-row .ll-em-btn`
now sets `flex: none` and `white-space: nowrap` (44 px tall, 105 px wide).

### SOS session, driven end to end (pointer, keyboard and test mode)

**Press-and-hold with a real pointer** (390 px, `/emergency`):

1. A quick click left the page unchanged (`0` session screens).
2. Holding the real pointer for 1.9 s changed the label to "Keep holding…",
   then opened the session screen.
3. The generic alarm dialog was **not** rendered alongside it (`0` elements with
   `aria-describedby="emergency-description"`), confirming `AlarmOverlay` stays
   suppressed while `store.sos` exists.
4. The countdown read `00:15` and then `00:14`, so it is counting down.
5. "Silence alarm" became "Unsilence alarm" and the session stayed open — the
   alarm is muted, not cancelled.
6. "Cancel SOS" produced **"SOS cancelled"** / **"SOS cancelled. No call was
   placed."**; "Close" unmounted the screen and restored `body` overflow.

**Keyboard hold:** focusing the control, pressing Space, holding 1.9 s and
releasing opened the session; a plain click still did nothing.

**Test mode** (390 px, `/settings`): the badge read `TEST SOS`, the note said
"No real call will be placed and no contact will be contacted", and the session
showed `00:05`. Cancel and close behaved the same way. No console errors.

### SOS session, driven end to end in test mode

1. Opened `/settings`, pressed "Run a 5-second test SOS".
2. Session screen appeared: badge `TEST SOS`, honest "No real call will be
   placed" note, countdown ring, "No trusted contact is saved" (the preview
   browser had none), silence and call buttons, focused cancel button.
3. The screen opened at scroll top (a focus-scroll bug was found and fixed with
   `focus({ preventScroll: true })` + explicit `scrollTo(0)`).
4. Pressed "Cancel SOS — I'm safe": title became **"SOS cancelled"**, status
   **"SOS cancelled. No call was placed."**.
5. Pressed "Close": the session screen unmounted and `body` scroll was restored.

No call was placed and no contact was messaged, as the copy states.

### Not driven in the browser

- A real contact set, so the "Calling <name>" and escalation paths with data
  were not shown. The maths is unit-tested.
- The alarm's audio output (headless Chromium has no audible output).
- Any signed-in flow; Supabase auth was not exercised in this pass.
- Automatic calling, because a browser cannot dial silently by design. The
  native path needs the Android build described in `docs/android-native.md`.
- The SOS → server-incident cancellation was not exercised against a live
  incident (it needs a signed-in account with automatic alerts saved and a
  provider). The effect is small and typechecked; the server `cancelIncident`
  path is the existing one already used by the alarm countdown.

## Follow-up pass (2026-11-26)

Two defects were found while reviewing the finished branch and fixed:

1. **`/schedule` rendered the emergency chrome.** `modeForPath()` listed
   `/schedule` among the emergency prefixes, so the care calendar — linked from
   `/account` and the field guide — opened black/red with emergency tabs. It is
   now a learning route, and the mapping moved to `src/lib/mode.ts` with
   `mode.test.ts` pinning it.
2. **Cancelling an SOS did not stop server-side escalation.** A deliberate SOS
   creates its incident immediately (no server countdown), so cancelling the
   on-screen countdown left any later automatic call escalation running. The
   session is now paired with the incident it created, and an "I'm safe" cancel
   calls `cancelDispatch` for that incident. Copy was corrected: cancelling
   stops further automatic calls/messages, while a message already accepted by
   the provider cannot be recalled.

Re-verified after the fixes: `npx tsc --noEmit` (clean), `npx vitest run`
(21 files / 185 tests), and a Playwright pass at 390 px in installed Edge —
`/schedule` reports `data-mode="learn"` with the learning tab bar and no
emergency tabs, `/emergency` and `/learn` are unchanged, `/` has no nav, and a
1.9 s pointer hold still opens the SOS screen whose hint now names the
already-sent-message limit; cancel shows "SOS cancelled. No call was placed."
with zero console errors. A desktop (1265 px) screenshot of `/schedule`
confirmed the gold/black shell and no horizontal overflow.

## What is implemented, partial, or unsupported

### Implemented (web)

- Two separate modes with independent dashboards and navigation.
- Gold learning dashboard matching the supplied reference, with the original
  PDF-extracted logo.
- Press-and-hold SOS (pointer + keyboard), absolute-deadline countdown, alarm
  with independent sound/vibration switches, silence without cancel, cancel,
  test mode, honest attempt log.
- Settings: countdown, primary contact, explicit consent, automatic calling
  toggle, escalation delay, location sharing, permissions, test mode.
- Contacts CRUD reused from the existing app; location status is real and never
  invented; no vitals or smartwatch claims are added.
- Web fallback for every native action with a typed, explained failure.

### Implemented (Android source, not compiled)

- Capacitor container, native plugin, foreground service, full-screen alarm
  notification, `ACTION_CALL`, `PHONE_STATE` receiver, escalation scheduler,
  runtime permission request.
- Manifest, resources and Gradle files for SDK 24–35.

### Partial

- **Escalation** runs only where the OS reports call state. On the web the next
  contact is a manual button, and the UI says so.
- **Location in an emergency message** uses the existing consent-based alert
  pipeline; the SOS screen shows the captured fix but never claims it was sent.
- **Background reliability** depends entirely on Android and the OEM. The
  foreground service is the best available mechanism, not a guarantee.

### Unsupported / not done

- No APK or AAB was produced: no JDK/Gradle/Android SDK here.
- No physical-device test: no real call, ringing, keypad, escalation timing,
  screen-lock behaviour, Doze, reboot or force-stop.
- No static SPA export for fully offline packaging (the app builds an SSR
  bundle). The documented Android path loads the deployed https app.
- No clinical review, no Hindi review, no new trait/coverage claims.
- No push notifications, no calendar sync, no wearable integration.

## Safety review notes

- The SOS screen never says a call connected unless a native phone-state event
  said so; `classifyProviderStatus` and the existing alert copy are untouched.
- Test mode cannot reach a contact on either platform; the service returns
  `simulated` before any `ACTION_CALL`.
- Public emergency numbers are shown for a manual `tel:` tap only.
- The generic sensor alarm overlay is suppressed while the SOS screen is open,
  so there is exactly one emergency screen at a time.
- Deleting device-local data clears the SOS session with the rest of the store.

## Comprehensive audit and hardening pass (2026-12-20)

- **SOS call-state honesty.** `src/lib/emergencySession.ts` adds a `ringing`
  call status and `callStateUpdate()`. Only an explicit native `connected`
  callback sets a call to `connected`; Android `offhook` stays `dialing` with
  detail saying the network has not confirmed an answer, and `ringing` stays
  unconfirmed. Escalation is paused for `ringing` as well as `dialing` and
  `connected`. `SosSessionScreen.tsx` shows "connection not confirmed" copy,
  and if the call cannot start it shows "No call was placed", the underlying
  error, and a direct `tel:` action to the configured public emergency number.
  Unit tests cover these mappings and the escalation pause.
- **Active SOS keeps location updates alive.** `RuntimeNotices.tsx` no longer
  calls `stopTracking()` or shows the paused notice while an SOS session is in
  `countdown` or `calling`. For ordinary background views the notice copy now
  names both monitoring and location updates as paused and still says no
  background alerts are guaranteed.
- **Contacts modal accessibility.** The add/edit dialog in
  `src/routes/contacts.tsx` now receives initial focus, closes on Escape, traps
  Tab/Shift+Tab inside the dialog, locks body scroll while open, restores focus
  to the opener on close, and links the email error with `aria-describedby`.
- **PWA/offline versioning.** `public/manifest.webmanifest` now starts at `/`
  and describes both emergency support and medical literacy. The offline cache
  is `lifeline-public-offline-v2026.12.20` in `public/sw.js`,
  `scripts/build-offline.ts`, `scripts/check-emergency-offline.mjs` and
  `scripts/release-check.cjs`; the allowlist is still exactly
  `["/favicon.svg", "/manifest.webmanifest", "/offline.html"]`.
- **Separate Academy learning tutor.** See `docs/academy.md` ("Academy learning
  tutor (2026-12-20)") and `docs/voice-assistant.md`. It is deterministic,
  sourced from lesson/glossary/profile data, never writes progress/XP, has no
  `/assistant` link, and takes an emergency-only path for acute/personal
  emergency wording.

### Verified in this pass

- `npx tsc --noEmit` clean.
- `npm test` 36 files / 477 tests pass (including 8 new tutor tests and the
  updated SOS call-state tests).
- `npm run build` succeeds, regenerating `public/offline.html` with 20 guides
  and 8 preparedness topics and cache `lifeline-public-offline-v2026.12.20`.
- `node scripts/check-emergency-offline.mjs` (exit 0): four emergency hub
  groups at 1265/390 px, `tel:112`, SOS control, contacts primary/delete
  behaviour, cache allowlist, local contact rendered from storage but absent
  from cached HTML, 28 offline details, offline reload and navigation fallback,
  Devanagari Hindi title, no page/CSP errors, zero overflow; Academy SOS link
  visible at both widths. Evidence:
  `release-evidence/emergency-offline-latest.json`.
- `node scripts/check-academy.mjs` (exit 0) at 1265 px and 390 px: 7 levels,
  29 modules, 34 lessons, 45 path rows (26 published), 14-part lessons, Hindi
  switch, search escalation, glossary, anatomy, achievements, revision,
  reminders, locked/unlocked exam and 20-question exam run, plus the new tutor
  journey (learn from lessons, open a cited lesson, emergency-only answer with
  `/emergency` + `tel:112`, educational notice for "what is a heart attack",
  XP unchanged 60->60, no `/assistant` link, zero overflow/console errors).
  Emergency mode still has SOS present, no Academy shell/links. Evidence:
  `release-evidence/academy-check-latest.json` and
  `release-evidence/academy2-tutor-mobile.png`.
- `node scripts/release-check.cjs` with local Chrome (exit 0): 10 journeys
  passed (including the new 390 px Academy tutor journey and offline reload),
  64 route x width x locale matrix rows, 0 horizontal overflow, 0 axe violation
  cases, 0 page errors. Evidence: `release-evidence/browser-checks.json`.

### Not verified in this pass

- No clinical or fluent-Hindi review exists for any guide, lesson, tutor
  string or safety copy.
- No signed-in Supabase session, database migration, RLS or server regrade was
  exercised (no local Supabase/Docker session in this workspace).
- No Twilio/SMS/voice credentials, AI/STT/translation provider keys,
  microphone, device voices, physical sensors/GPS, or Android JDK/Gradle build
  exist here; real calls, SMS delivery, native call-state callbacks, background
  service, and real speech/model answers were not exercised.
- Production service-worker registration/cache behaviour was not exercised in
  DEV; the offline page, cache allowlist, direct reload/search and navigation
  fallback were tested against the local server.
- The live deployment URL was not remotely verified.
