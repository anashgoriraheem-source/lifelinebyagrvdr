> **RC1 review build (2026-11-02): not approved for public/commercial release.** Read [RELEASE_CANDIDATE.md](./RELEASE_CANDIDATE.md) for implementation, evidence and go-live gates. Use the npm lockfile for this candidate; older setup/roadmap statements below are historical. No app was deployed during this review.

# Lifeline

Emergency-support and medical-literacy web app: SOS actions, consent-based
emergency contact workflows, phone motion monitoring while the page is open,
location sharing when chosen, and offline first-aid guidance. Lifeline does not
measure physiological readings or connect to smartwatches. Calls and messages
are subject to the user's settings and platform/provider availability; delivery
is never guaranteed. Sensor capabilities and limits are documented in
[docs/device-support.md](./docs/device-support.md).

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://lifelinebyagrvdr.lovable.app

## Two modes

Lifeline now opens on a mode chooser:

- **Learning mode** (`/learn`) — a black-and-gold study space: the assistant,
  the first-aid field guide and the practice curriculum.
- **Emergency mode** (`/emergency`) — a high-contrast red SOS screen with a
  press-and-hold alarm, your trusted contacts, location status and settings.

The SOS countdown is 15 seconds by default and can be silenced without
cancelling. In a browser the countdown ends on a large dial button; in the
Android app (source in `android/`) a foreground service can place the call with
`ACTION_CALL` after explicit consent. A call is only reported as connected when
Android says so. Public emergency numbers are never dialled automatically.

Read [docs/dual-mode.md](./docs/dual-mode.md) and
[docs/android-native.md](./docs/android-native.md) first; the latter explains
why no APK is built in this workspace and what Android can still stop.

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/2183ada4-af48-4ee5-b473-dfcfb53c612f).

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
