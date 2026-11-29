# Lifeline dual-mode interface

Lifeline now has two deliberately separate experiences. They do not share a
dashboard, a home screen or a navigation bar: the only thing they share is the
account, the saved contacts, the activity log and the emergency dispatch record.

| | Learning mode | Emergency mode |
| --- | --- | --- |
| Palette | black + metallic gold (`#F6B81E`) | black + emergency red (`#FF2E2E`) + white |
| Feel | premium, illustrated, rounded cards, glow | flat, high contrast, large targets, no decoration |
| Root | `/learn` | `/emergency` |
| Tabs | Home, Assistant, Field Guide, Practice, Account | SOS, Contacts, Location, Settings, First aid |

`/` is a mode chooser and has no navigation of its own.

## How the mode is chosen

There is no global "mode switch" state to get out of sync. The route decides:

- `/learn`, `/guide`, `/assistant`, `/practice`, `/account`, `/terms`,
  `/preparedness`, `/translate`, `/schedule` → Learning mode.
- `/emergency`, `/monitor`, `/contacts`, `/alerts`, `/settings` → Emergency
  mode.

`src/lib/mode.ts` maps the pathname with `modeForPath()` (unit-tested in
`mode.test.ts`), `src/components/Nav.tsx` sets `data-mode="learn"` or
`data-mode="emergency"` on `<html>` and renders `LearnChrome` or
`EmergencyChrome`. The mode tokens live on both the page (`.ll-learn`, `.ll-em`)
and the `<html>` data attribute, because the fixed tab bar and sticky header sit
outside `<main>`.

To add a route, add its prefix to `EMERGENCY_PREFIXES` in `src/lib/mode.ts` if it
belongs to the emergency experience; everything else is learning by default. The
care schedule (`/schedule`) is learning: it is opened from the account page and
the field guide, not from the emergency tabs.

Following a learning link from emergency mode (for example the "First aid" tab
to `/assistant`) switches the whole shell to learning mode. That is intentional:
the header and tab bar change with the mode, so the switch is visible rather
than silent.

## Design system

`src/styles/lifeline.css` holds `.ll-learn`, `.ll-em` and the shared `.ll-*`
classes. It is imported once from `src/styles.css` and is namespaced, so the
older feature screens keep their own styling.

The learning UI follows the supplied reference (`draft UI lifeline.pdf`):
pure-black canvas, thin gold hairlines, a glowing hero, three feature tiles, a
progress ring and 2×2 quick access. The emergency UI follows the emergency page
of the same reference: a red press-and-hold control, an honest status bar and
plain cards.

### Assets

The repository shipped no vector version of the Lifeline open-book +
graduation-cap mark, so it is the **unmodified crop from the supplied PDF**,
saved at `public/brand/lifeline-mark.png`. Do not redraw, recolour or replace
it (`src/components/brand/BrandMark.tsx` uses it unchanged).

The three illustrations are also crops from the reference PDF:
`learn-hero.png`, `learn-assistant.png`, `learn-guide.png`. No generated artwork
is used anywhere in the product.

## SOS flow (shared by both modes)

1. The person presses and holds the SOS control for 1.6 s. A tap does nothing.
2. `startSos()` stores an **absolute deadline** (`startedAt + countdownSeconds`)
   so a hidden tab, a route change or a slow timer cannot extend or reset the
   countdown.
3. The alarm sounds and vibrates according to the saved switches. "Silence
   alarm" stops the noise without cancelling the session or the call.
4. At the deadline the session moves to the call step. On Android with
   automatic calling enabled and consented, `ACTION_CALL` starts the call; in a
   browser the screen offers a large dial button and says plainly that a page
   cannot dial by itself.
5. Only a native `PHONE_STATE` callback may report "connected". A call the
   telephony stack accepted is called *dialling*, never *connected*.
6. Cancelling during the countdown stops the alarm, the countdown, the pending
   call and any further automatic alert escalation. The summary states "No call
   was placed." A message the provider already accepted cannot be recalled, and
   the screen says so rather than promising otherwise.

Public emergency numbers are never part of the automatic plan. The SOS screen
only ever calls a saved contact.

### Where the settings live

| Setting | Store field | Persisted key |
| --- | --- | --- |
| Countdown seconds | `countdownSeconds` | `lifeline:settings:v1` |
| Alarm sound | `alarmSound` | same |
| Vibration | `alarmVibration` | same |
| Primary contact | `primaryContactId` | same |
| Automatic calling consent | `autoCallConsent` | same |
| Automatic calling on | `autoCallEnabled` | same |
| Escalation delay | `escalationSeconds` | same |
| Test mode | `emergencyTestMode` | same |

`src/lib/settings.ts` validates every field with Zod. An unknown or invalid
stored value falls back to the default instead of crashing.

## Educational content is unchanged and still unreviewed

Learning mode is a new shell over the existing content. The practice curriculum
is still awaiting clinical review, the field guide is still the same
English-language catalogue, and Hindi is still a machine draft for the
catalogued surfaces. The new screens use English copy; the language picker's
audit is unchanged. **Never describe this build as fully localised.**
