# Android app (Capacitor) — source, build steps and limits

The web app runs unchanged in a browser. The native Android wrapper adds the
one thing a web page cannot do: start a phone call after a countdown without
another tap, and keep that countdown alive while the app is in the background.

> **Status: source-complete, not compiled here.**
> This workspace has no JDK, no Gradle distribution and no Android SDK. The
> APK has **not** been built or run. Everything below describes what the code
> is intended to do; only the parts listed under "What was verified" have been
> checked.

## What the native layer adds

| Capability | Web | Android app |
| --- | --- | --- |
| Countdown survives leaving the app | No (page timer) | Foreground service, persistent notification |
| Start a call without a tap | No | `ACTION_CALL` with `CALL_PHONE` |
| Know whether the call connected | No | `PHONE_STATE` with `READ_PHONE_STATE` |
| Full-screen alarm when locked | No | Full-screen intent, if the OS grants it |
| Escalate to the next contact | Manual only | Service schedules it after the call ends |
| Test mode never calls | Yes | Yes (service refuses) |

## Files

```
capacitor.config.json                       appId, webDir, scheme
android/settings.gradle                     includes :app and Capacitor
android/build.gradle + variables.gradle     AGP 8.7.2, SDK 24–35
android/app/build.gradle                    Java 21, no committed keys
android/app/src/main/AndroidManifest.xml    permissions + service
android/app/src/main/java/com/lifeline/safety/
    MainActivity.java                       registers the plugin
    LifelineNativePlugin.java               bridge: capabilities, permissions, calls
    EmergencySessionService.java            foreground service + countdown + alarm
    CallStateReceiver.java                  real PHONE_STATE → service + JS
                                             (registered at runtime by the service)
android/app/src/main/res/...                channels, icon, splash, backup rules
```

The JS side is `src/lib/native.ts`. It talks to the plugin only through
`window.Capacitor`; in a browser it returns conservative, typed failures instead
of pretending.

## Permissions

| Permission | Why | When |
| --- | --- | --- |
| `CALL_PHONE` | place the call after the countdown | requested in Settings, runtime |
| `READ_PHONE_STATE` | report ringing/off-hook/idle honestly and escalate | runtime |
| `POST_NOTIFICATIONS` | session notification (Android 13+) | runtime |
| `USE_FULL_SCREEN_INTENT` | alarm over the lock screen | install; OS may deny |
| `FOREGROUND_SERVICE` + `FOREGROUND_SERVICE_SPECIAL_USE` | keep the countdown alive | normal |
| `VIBRATE`, `WAKE_LOCK` | alarm and timing | normal |
| `ACCESS_COARSE_LOCATION` / `ACCESS_FINE_LOCATION` | attach a fix only when sharing is on | runtime, optional |

The service uses `foregroundServiceType="specialUse"` with the subtype
`emergency_countdown_and_alarm`. It is **not** declared as `phoneCall`: that
type is reserved for dialer apps and would be rejected for a non-dialer.

No `RECEIVE_BOOT_COMPLETED` and no auto-start: Lifeline never resumes a session
after a reboot. A restarted sticky service with no data stops itself.

## Building the APK

You need Android Studio (or the command-line SDK), JDK 21 and Node 22.

```bash
# 1. Install the Capacitor packages (not committed to package.json so the web
#    build stays dependency-light):
npm i @capacitor/core@7 @capacitor/cli@7 @capacitor/android@7

# 2. Build the web assets and copy them into the Android project.
npm run build
npx cap add android            # first time only; this repo already has android/
npx cap sync android

# 3. Build.
cd android
./gradlew assembleDebug        # debug APK
./gradlew bundleRelease        # Play Store AAB (needs your signing config)
```

`npx cap add android` refuses to overwrite an existing `android/` directory, so
keep the checked-in project and only run `npx cap sync android` on later builds.

### The web assets

`npm run build` produces an SSR bundle (`.output/`), not a static SPA. The
Capacitor config points `webDir` at `.output/public`, but there is no
`index.html` there because the shell is rendered by the server.

Two honest options:

1. **Remote URL (recommended).** Deploy the web app (Netlify/Vercel are already
   supported) and add to `capacitor.config.json`:
   ```json
   "server": { "url": "https://your-deployment.example", "androidScheme": "https" }
   ```
   The WebView loads the hosted app, so auth, Supabase and SSR keep working, and
   Capacitor still injects the native bridge. The app then requires a network
   connection for pages that need the server; the plugin and the emergency
   session do not.
2. **Bundled static export.** Add a static/prerender Nitro build, then point
   `webDir` at it. This is **not** configured or tested in this branch.

Do not ship option 1 with a URL you have not verified, and do not claim the APK
works offline.

### Signing

No keystore is committed. Create one outside the repository and configure
`signingConfigs` in `android/app/build.gradle` (or use Android Studio's
"Generate Signed Bundle"). Never commit `.jks`/`.keystore` files or passwords.

## What was verified in this workspace

- `npx tsc --noEmit` passes, so `src/lib/native.ts` and the SOS screen agree on
  types with the plugin's declared methods and payloads.
- The web build (`npm run build`) passes with the native module present; in a
  browser it reports `native: false`, `directCall: false`,
  `backgroundService: false`.
- The web SOS flow was driven in Chromium: press-and-hold, countdown, silence,
  cancel, test mode, no call, no console exception (only Chromium's own
  "vibrate needs a user gesture" notice).
- The XML/Gradle/Java sources are present and internally consistent, but **not
  compiled**.

## What was NOT verified

- Compiling the Gradle project, resolving the Capacitor 7 dependency, or
  producing an APK/AAB.
- `ACTION_CALL` on a real device, the CALL_PHONE prompt, or a real call.
- The foreground service across screen lock, Doze, battery optimisation,
  manufacturer "app killer" policies, force-stop and reboot.
- Full-screen notifications (`canUseFullScreenIntent()`).
- `PHONE_STATE` delivery and therefore automatic escalation timing.
- Vibration and the alarm tone on hardware.
- Play Store policy review (declaring CALL_PHONE and USE_FULL_SCREEN_INTENT is
  scrutinised; expect a policy review).

## Hard limits that no code can remove

- A **force-stopped** app (Settings → Force stop, or some OEM task killers)
  cannot restart itself, receive broadcasts or keep a service running.
- After a **reboot** the app is not running unless the person opens it.
- **Battery optimisation** and OEM policies can kill a foreground service.
- **Airplane mode** or no signal means no call leaves the phone.
- The phone must be **unlocked/awake enough** for the telephony stack to place a
  call; `ACTION_CALL` on a locked device normally shows the in-call screen.
- Lifeline cannot end a call it did not create without the dialer role.
- A call that the telephony stack accepted may still fail (no credit, no
  network, blocked number). Lifeline only reports what the OS reports.

Because of these, Lifeline is a supplement to — never a replacement for —
calling the local emergency number yourself.
