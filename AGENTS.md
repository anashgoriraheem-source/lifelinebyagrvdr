<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

## Running this repo in the Base44 sandbox

`docker compose -f docker-compose.base44.yml up -d --build` starts the Vite dev
server on host port 3000 plus a local Supabase stand-in (Postgres, GoTrue auth,
PostgREST behind nginx) on host port 8000 at `/auth/v1` and `/rest/v1`. The app
expects `SUPABASE_URL` (server, internal), `VITE_SUPABASE_URL` (browser, public)
and the publishable/service keys; all of them are supplied by compose.

- `.env.base44-defaults` holds generated development-only credentials for that
  local stack. `/run/base44/app.env` (dashboard secrets) is listed last on the
  web service so real values override the defaults. The defaults are local
  values, not credentials for a hosted project.
- `supabase/local/init/00-roles.sh` creates the Supabase roles and `auth` schema
  on a fresh database volume. `auth.uid()`/`auth.role()` come from GoTrue's own
  migrations (they need to own them), so PostgREST runs with
  `PGRST_DB_USE_LEGACY_GUCS=true`, which those functions read.
- The one-shot `migrate` service re-applies `supabase/migrations/*.sql` on every
  start and then reloads the PostgREST schema cache. It runs as the database
  superuser because the migrations create triggers on `auth.users`.
- The published PostgREST image is shell-less, so compose copies its binary onto
  `node:22` to give the healthcheck a probe.
- On a fresh database volume the `db` log shows one
  `ERROR: relation "schema_migrations" does not exist` at startup. That is
  GoTrue's own migrator probing for `auth.schema_migrations` before it creates
  it (the same second logs `GoTrue migrations applied successfully`). It is
  harmless and does not recur; do not pre-create that table.
- `vite.config.ts` changes defaults only when `BASE44_PREVIEW_MODE=1` (the
  sandbox flag): port 3000 and the preview hostname in `allowedHosts`. Unset or
  any other value keeps the original port-8080 defaults.
- No SMTP is configured: sign-up auto-confirms, but password-recovery emails are
  not delivered.
- Reset local data with `docker compose -f docker-compose.base44.yml down -v`.
- End-to-end check: sign up on `/account`, add a contact on `/contacts`, press
  "Save contacts to account", then sign out and back in — the contact reloads
  from Postgres. Tests:
  `docker compose -f docker-compose.base44.yml exec -T web npm test`.

## Deploy targets (Netlify / Vercel)

- `netlify.toml` sets the build command, `publish = "dist"` and `NODE_VERSION=22`
  (the offline-page step in `npm run build` needs Node >= 22.6 for
  `--experimental-strip-types`, and Vite 8 needs ^20.19 || >= 22.12).
- `vite.config.ts` builds Nitro's `netlify` preset only when Netlify runs the
  build (`NETLIFY=true`, set by Netlify itself). That output is `dist/` plus the
  handler in `.netlify/functions-internal/server`; the default Cloudflare Worker
  output has no `dist/`, which is why every Netlify deploy preview used to fail.
  With the flag unset (local, sandbox, Vercel) the Cloudflare default is kept.
- Reproduce a Netlify build locally with `NETLIFY=true npm run build`, then check
  `dist/index.html` exists and `.netlify/functions-internal/server/main.mjs`
  renders, e.g. `node -e "import('/app/.netlify/functions-internal/server/main.mjs').then(async m=>{const r=await m.default(new Request('http://localhost/'),{});console.log(r.status,(await r.text()).length)})"`.
  Both directories are git-ignored build output.

## Application architecture

- Keep TanStack file routes and the existing device store; uploaded source must be adapted rather than replacing live Bluetooth or Cloud boundaries.
- Use the global semantic theme and shared Button for feature controls so safety states and touch targets remain consistent.
- Keep multilingual matching local and phrase-backed; unsupported input remains unchanged and medical guidance language is explicitly shown.
- Validate persisted device-local settings with the shared schema and write only when settings change to avoid high-frequency storage work.
- Decode standard Bluetooth packets strictly and reject absent or malformed values rather than supplying defaults.

## Localization, voice and medical safety

- `src/i18n/messages/en.ts` is the reference catalog; `src/i18n/messages/packs.ts`
  holds the Hindi pack. It is complete for the catalogued surfaces but
  machine-drafted: no fluent speaker or clinician has reviewed it, and the
  picker says so. Adding an English key increases the denominator, so the
  language picker and the audit immediately report it as missing in every pack.
- Contacts (`messages/contacts.ts`) and the account page (`messages/account.ts`)
  keep their English and Hindi strings side by side; the Hindi object is typed
  against the English one, so a key without a Hindi counterpart fails the
  build. Data rendered from fixtures, the server or storage (relationship and
  country names, vital labels, provider policy steps, Supabase errors) is not
  in the catalog and is shown as received.
- Surfaces outside the catalog (home copy, the monitor readings detail and the
  emergency overlay) are still English-only. Never describe the app as fully
  localized in Hindi; run `auditLocale("hi")`.
- `src/i18n/coverage.ts` is the only source of truth for "is this language
  complete". Never label a locale complete from `locales.ts` alone; run
  `auditLocale()`/`describeLocale()`. `coverage.test.ts` fails if a required
  surface string is absent from English.
- `src/i18n/worldLanguages.ts` only labels translate-only languages. Actual
  support comes from the provider: `translationLanguages` calls LibreTranslate
  `/languages`; a model adapter returns `unverified` because it publishes no
  catalogue. Do not turn the world list into a promise.
- Interface direction comes from `locales.ts` and is applied to `<html dir>` by
  `I18nProvider`; use logical CSS properties (`ms-`/`me-`) so RTL mirrors.
- Voice support is reported per language from `speechSynthesis.getVoices()` in
  `VoiceSupport.tsx`. A headless browser legitimately reports zero voices; that
  is a device limitation to state, not a bug to hide.
- Medication guidance (`src/lib/medications.ts`) is disabled by default. It
  requires `MEDICATION_GUIDANCE_ENABLED=1` AND every entry marked
  `clinically-reviewed`; the env flag alone is not enough. Emergency symptoms,
  overdose and poisoning are evaluated before the gate and always win. The
  app never states a dose, brand, prescription choice or substitution. Run
  `medications.test.ts` after touching the reference or the factor checks.
- Assistant knowledge is versioned in `src/data/health-sources.ts`
  (`KNOWLEDGE_BASE`). A model answer is optional and off by default: it requires
  `LIFELINE_AI_ENABLED=1` plus a complete server-only provider configuration
  (`docs/ai-assistant.md`). Without it the assistant answers from the curated
  library. When enabled, output passes an emergency-first prompt and a
  conservative diagnosis/dose filter; a rejected or failed answer falls back to
  the library. No provider is configured in this workspace, so generative
  answers are not tested here.
- Translation provider: `TRANSLATE_API_URL` (+ optional `TRANSLATE_API_KEY`)
  configures a LibreTranslate-compatible service; without it
  `translationConfigured()` is false and `/translate` shows the explicit
  unavailable state. No provider is configured in this sandbox, so translation
  is NOT working — never describe it as live, and never mock a translation.

## Home hero and guided pairing

- `src/components/RisingTileHero.tsx` is the full-width home hero. `three` is a
  runtime dependency imported lazily inside the effect, so the home route must
  still render when WebGL is unavailable: the canvas is then hidden and the
  static `.rising-grid` floor in `styles.css` stays visible. Reduced motion
  stops the automatic tile cycle. Verify by loading `/` and confirming the
  `#rt-title`, the `/monitor` call to action and the status line render.
- The floating "First aid" launcher (`src/components/Assistant.tsx`) is fixed
  above the bottom bar on phones and covers whatever scrolls beneath it. On
  `/monitor` (marked `monitor-page`) it is hidden below 640px because it sat on
  the pairing status and its buttons; first aid stays one tap away in the
  Assistant tab. Keep new full-width forms in mind when adding it to a page.
- `src/components/DevicePairing.tsx` owns the guided Bluetooth flow on
  `/monitor`. It derives its state from `connectionPhase()` in
  `src/core/ble/support.ts` (never from GATT alone), translates device and
  browser errors into plain-language next steps, announces state through a
  `role="status"` region, and keeps "Continue without a device". The monitor's
  own status line calls the same `connectionPhase()`, so a quiet or stale
  connection can never read as "receiving" on one surface and not the other.
  SOS and first-aid stay outside it. Web Bluetooth cannot run in the headless
  preview browser: pairing, cancellation, denied permission and connection loss
  are manually verified only.

## Device readings and the readings dashboard

- The app is **Lifeline**. User-visible strings, page titles, the manifest and
  the offline page use that name. Internal identifiers deliberately keep their
  old `lifeline` prefix (`lifeline:settings:v1`, `lifeline:reading-days:v1`,
  `lifeline:locale`) so existing device-local data is not orphaned.
- `src/core/ble/connect.ts` has two discovery modes: `standard` filters the
  browser chooser by the four health services; `any` uses `acceptAllDevices` so
  a watch with only vendor services can still be selected, and is then reported
  as `unsupported-services` instead of a false "connected". Do not add vendor
  UUIDs speculatively — see `docs/device-support.md` for what a web page cannot
  read (HealthKit, Health Connect, vendor clouds).
- A dropped link is retried by the adapter while the page stays open: at most
  `MAX_RECOVERY_ATTEMPTS` (3) attempts at `RECOVERY_BACKOFF_MS` (1.5 s, 4 s,
  9 s), one attempt in flight, no retry while `pairing`, and `device.status`
  goes `reconnecting` with `device.recoveryAttempt`. `disconnectWearable()` is
  the stop signal: it cancels the timer, resets the count and sets
  `stoppedByUser`, so a person's disconnect is never undone by a timer. After
  the last attempt the status returns to `disconnected` with
  `device.error = "recovery-stopped"` and the card offers a manual reconnect.
  Coming back to the tab (`visibilitychange`) resets the counter and tries
  once, because a phone browser usually drops GATT while the tab is hidden.
  The browser may still refuse a grant-less `connect()`; that is what the
  manual button is for. Do not add a fourth silent attempt.
- `subscribe()` reports why a service did not start instead of swallowing it:
  `device.issues` holds `{ key, reason }` for `notifications-failed` (the
  service and characteristic exist but `startNotifications()` failed with no
  read fallback) and `characteristic-missing` (the service is there, the
  measurement is not). A missing service is *not* an issue — that is the
  ordinary "this device does not measure that" case, carried by `device.missing`.
  Notification clean-up removes the listener **and** calls `stopNotifications()`.
- Notifications are preferred, plus one read of the current value at connection
  when the device allows reads (`characteristic.properties.read`), so a stored
  measurement shows without waiting for the next push. A readable-only
  characteristic is polled every 5 s (`READ_POLL_MS`). Pulse oximeters may
  expose the continuous (`0x2A5F`) or spot-check (`0x2A5E`) characteristic;
  each vital is subscribed once, through the first one that works. One malformed
  or implausible packet clears that vital's reading and sets `device.error`; it
  is never replaced by a previous value.
- `src/core/ble/support.ts` is the single place that decides plausibility bounds,
  freshness, the connection phase and missing services. `DeviceState` carries
  `connectedAt`, `lastReadingAt`, `readingCount`, `servicesFound`, `missing`,
  `mode` and `lastInvalidAt`; keep them updated rather than recomputing in the UI.
- Demo readings have `quality: "good"`; Bluetooth readings are `uncertain` and
  are excluded from automatic alarms. Freshness windows in `detection.ts`
  (`MAX_AGE_MS`) are display rules that cover slow device update intervals, not
  clinical validity.
- `src/components/ReadingsDashboard.tsx` (home) renders only real aggregates:
  `src/lib/readingsOverview.ts` builds 12 month buckets from `readingDays`, which
  stores _which vitals were seen on a day_ and no values. `KEEP_DAYS` is 400 so
  the 12-month timeline has data; keep it value-free if you extend it.
- `src/components/ReadingMonthsChart.tsx` (on `/monitor`) is the isometric
  oval-disc "reading days by month" chart. Its shape is fixed (five tilted discs
  on a dashed 100% ring) and it must stay that shape. Values come from
  `src/lib/readingMonths.ts` over the same `readingDays` record — coverage of the
  month's _elapsed_ days, disc width relative to the dataset maximum, average
  across the five months. Colours are mixed from the theme tokens; no Google
  Fonts or third-party chart library. An empty record shows zeros, never a sample,
  and the caption says so; demo mode is labelled because the simulator writes to
  `readingDays` too.
- `supabase/migrations/20261101151559_contact_channels_and_preferences.sql` adds
  the contact channel columns and `safety_preferences` that the account code
  already read. `src/integrations/supabase/types.ts` is hand-maintained to match
  the migrations — update both together, then run `tsc --noEmit`.
- Verified here: `npm test` (159 tests), `tsc --noEmit`, `npm run build`, and the
  home/monitor screens in the preview at desktop and mobile widths, including the
  disc chart's empty state and its phone layout, and the session board at both
  widths. Not verified: any physical device, Web Bluetooth in a real browser,
  the disc chart rendered from a populated reading record in the browser (its
  maths is unit-tested; `readingDays` in the preview browser is re-seeded on
  every load), iOS/Safari, screen-reader output. `npm run lint` already fails
  repo-wide on older unformatted files; only new files were formatted.

## Location map and the location globe

- `src/lib/places.ts` is the only record of location the UI draws from: the
  fixes this tab received, newest first, at most five, in **memory only**. It is
  deliberately not persisted (the card promises a fix stays in this open tab),
  and `recordPlace` returns the same array for an unchanged leading fix so a
  once-a-second GPS watch does not re-render the page. `deleteDeviceLocalData`
  clears it with the rest of the session state.
- `src/components/LocationMap.tsx` is a real Leaflet map over OpenStreetMap
  tiles, with the OSM attribution kept visible. Marker = the fix; circle =
  the accuracy the browser reported. It shows loading, denied, unsupported,
  no-fix, current, stale ("Not current"), offline and tile-provider-error
  states. `fixIsStale` (re-exported there) is the one place "current" is decided
  together with `STALE_FIX_MS` in `sos.ts`. Provider choice, terms and the steps
  to swap it are in `docs/maps.md`.
- The map's starting zoom comes from `zoomForAccuracy()` in `src/lib/mapView.ts`
  (the accuracy circle spans about half the map), not a fixed street zoom: a
  1 km network fix used to open at zoom 16 with the circle far off screen. After
  the first fix the map pans and keeps the zoom the person chose, zooming out
  only if they are tighter than the accuracy supports; dragging turns follow
  off; recentring restores the accuracy-aware zoom. Zoom is the app's own 40 px
  buttons (Leaflet's control is not added), and a fix worse than 150 m
  (`accuracyIsCoarse`) gets a sentence naming the uncertainty.
- `src/components/LocationGlobe.tsx` + `src/styles/location-globe.css` are the
  adapted "Map Infographic 3" board: a canvas sphere drawn from the
  `MI3_LAND_RLE` land grid (copy it byte for byte; the engine verifies 16200
  cells / 5392 land), pins from `places`, and a legend that is one control with
  the pins. Do not flatten `.lg-stage` (empty spacer) out of the canvas layer,
  do not merge the three pin layers, and do not remove the header/legend scrims.
  Copy is English + Hindi inline, like `LocationCard`, so the i18n catalog
  denominator is unchanged.
- `/monitor` puts the location card and the globe side by side at `lg` and
  stacked below it; the location card is no longer inside the "more details"
  disclosure.
- `src/components/SessionMapInfographic.tsx` + `src/styles/session-map-infographic.css`
  are the adapted "Map Infographic" board under that row: the original card
  shape, 920 × 518 geometry, entrance sequence, count-up and pulsing pins are
  untouched; the content is the app's own. Pins come from `sessionPins()`
  (`src/lib/sessionMap.ts`) over `places` — at world scale fixes within
  `PIN_MERGE_M` (800 km) share one pin that says how many it stands for, and no
  pin is ever nudged off its coordinate. The two tickers are
  `device.readingCount` and the newest fix's accuracy. All copy is English +
  Hindi inline. The dot map is drawn from `src/lib/landGrid.ts`, the same
  verified 2° land grid the globe uses (the original artwork was decorative and
  did not follow a projection, so real coordinates could not be plotted on it);
  the shimmer keeps its dither and motion, tinted with the theme's primary.
  `worldDots.test.ts` is the projection test: known cities must be on land and
  known oceans on sea.
- `LocationMap.tsx` MUST import `leaflet/dist/leaflet.css` before
  `styles/location-map.css`. Leaflet positions every tile and pane from that
  stylesheet; without it the tiles keep `position: static` and the map paints as
  broken quadrants in the corner of its frame (the overlays still look fine, so
  check `.leaflet-tile` computed `position` rather than trusting the frame).
  `location-map.css` only restyles that DOM; it does not replace it.
- Verified in the preview at desktop (1265 px) and mobile (375 px): the map
  frame and OSM attribution render, the denied-permission path works from the
  real button, the globe draws its continents and its empty state, and there is
  no sideways scroll. A later audit found the tiles were laid out unpositioned
  (missing Leaflet CSS, now imported); after that fix `tsc --noEmit`,
  `npm run build` and `npm test` pass and the built CSS carries Leaflet's
  `position: absolute` rules, but the rendered tile grid was not re-captured in
  the same session — re-check it on the next `/monitor` pass. NOT verified: any
  granted location fix (the preview browser denies geolocation), so
  marker/accuracy/follow/copy/share and the globe's pins were not driven end to
  end; their maths is unit-tested.

## Automatic emergency alerts (SMS + automated calls)

- Provider: Twilio REST (`src/lib/alertProvider.server.ts`). Credentials are
  server-only secrets from `/run/base44/app.env`: `TWILIO_ACCOUNT_SID`,
  `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` (voice sender; also SMS sender when
  no messaging service), optional `TWILIO_MESSAGING_SERVICE_SID`,
  `ALERT_PUBLIC_BASE_URL` (public https base for callbacks), `ALERT_TEST_PHONE`
  (the only number test mode may contact) and `ALERT_TICK_SECRET`. Nothing here
  may read the service key in client code or print a secret value.
- Data: `alert_settings` (explicit opt-in, triggers, countdown, include
  location, escalation delay/rounds, `test_mode`), `contacts.automation_consent`
  (+`consent_at`,`consent_note`), `alert_events` (one durable incident per alarm,
  unique `(user_id, idempotency_key)`, status/cancel deadline/location snapshot/
  settings snapshot/escalation cursor), `alert_attempts` (one row per contact and
  channel with provider sid and raw provider status) and `alert_incident_events`
  (append-only timeline). Browsers may read their rows; they cannot UPDATE them.
  The dispatcher writes with the service role.
- State truth: an SMS is `provider-accepted` until a delivery callback says
  `delivered`; a call is `ringing`/`answered`; only the keypad digit 1 stores
  `acknowledged`. `classifyProviderStatus` is the single mapping and
  `alertMessage.test.ts` pins it. Never present accepted as delivered, answered
  as acknowledged, or a failure as success.
- Flow: the browser creates the incident through `dispatchEmergency` (auth
  required). A countdown exists only for sensor alarms and its deadline is stored
  server-side; SOS dispatches immediately. `pumpIncident` claims state with
  conditional updates so replays and concurrent ticks cannot double-send. Calls
  go out one at a time in contact order and escalate after
  `escalate_after_seconds`, up to `max_rounds`.
- Durability: progression is driven by the starting request, the open page's
  polling, a server-side timer, and `POST /api/alerts/tick` with
  `x-alert-tick-secret`. A scheduled job calling that route is REQUIRED for
  escalation with no browser open; without it, the app says monitoring is not
  background.
- Callbacks: `POST /api/alerts/twilio/status` and `/api/alerts/twilio/ack`
  verify `X-Twilio-Signature` (`verifyTwilioSignature`) against
  `ALERT_PUBLIC_BASE_URL` and the form body before changing anything. Without
  credentials they return 503 rather than accepting unsigned reports.
- Test mode cannot reach real contacts: it contacts only `ALERT_TEST_PHONE`;
  with no such number every attempt is stored `simulated`/`test-sandbox` and the
  incident is `blocked` with a stated reason. Live mode is refused by
  `saveAlertSettings` while the provider is unconfigured.
- Public emergency numbers are never dialled by this workflow; the manual
  emergency actions on `/monitor` stay separate.
- `AlertRecorder` is mounted once in `src/routes/__root.tsx`. It is the only
  bridge from a raised alarm to a durable incident; deleting that mount silently
  disables the whole feature (that was the state before this work). The overlay
  reads `store.dispatch` for its status line, so its copy must never say "no call
  or message has been sent" while a dispatch exists.
- Verified in the preview with a throwaway account: consent recorded, settings
  saved, a test alert produced one incident + one SMS and one call attempt
  recorded as `Test only — not sent`, blocked reason shown, timeline present, no
  horizontal overflow at 375 px; a real SOS press created one non-demo incident
  with both channels stored as simulated/blocked (nothing sent, honest reason);
  the overlay showed the incident status; anon reads of `alert_events` are
  denied; `/api/alerts/tick` and the Twilio callback return 503 without
  credentials; the test account and its rows were deleted afterwards.
  NOT verified (no credentials/telephony): real SMS acceptance or delivery, call
  ringing/answered, keypad acknowledgement, escalation and retry timing, the
  countdown-then-auto-send path with a live provider, signature acceptance of a
  genuine Twilio callback, TRAI template/sender approval. Do not report those as
  working until a provider is configured and a real test destination is called.
- No Twilio credentials are set in this workspace (the owner skipped the secrets
  card). The app boots and every other page works; `/alerts` reports the
  messaging provider as not configured, `saveAlertSettings` refuses live mode and
  test mode records the attempt instead of sending. Never describe automatic
  SMS or calls as working here until the values in `.base44/environment.json`
  are supplied and a real test destination is called.

## Care schedule calendar (`/schedule`)

- `src/components/CareCalendar.tsx`, `src/components/CareEventDialog.tsx` and
  `src/styles/care-calendar.css` are the adapted "Full Grid Calendar" design.
  Keep its load-bearing shape: seven equal Monday-first columns with a day's
  events at the TOP and its date pinned BOTTOM-LEFT, the separate day-name band
  where only today's column is filled with `--primary`, the first event of a day
  as a title-over-time card and every later one as a slim one-line card, the "+"
  hidden until the day is hovered or focused (faintly visible on touch), and the
  native `<dialog>` opened with `showModal()` so it lives in the top layer
  instead of being clipped by the card. Under 860px (`@container cc-root`) the
  grid becomes a day list with the date on TOP, empty days exactly 56px, and the
  card capped at 800px with inner scroll. Do not put `overflow: hidden` on the
  dialog or its form: the open time list hangs past the dialog's bottom edge.
- Data is real and private: `public.care_events` (one row per block, owner-only
  RLS, `ends_at > starts_at`, at most 12 hours) through
  `src/lib/schedule.functions.ts`. `src/lib/schedule.ts` holds every minute and
  grid calculation (`schedule.test.ts`); the pickers, the Save button and the
  server overlap check all use it, so a taken time is neither offered nor
  written. There is no customer/booking/slot model and no seeded demo events.
- Access: the route is private. A signed-out visitor sees only the sign-in gate;
  the calendar, the "+" and the dialog exist only for the owner, and the table
  policy limits reads and writes to `auth.uid()`. The page is reached from
  `/account`, deliberately not from the main nav. "Delete my data" and account
  deletion remove the rows via `clear_my_safety_data()`; the export includes
  them.
- Reminders are honest: "Next up" is shown only while the page is open and says
  so. No push notification, SMS reminder or external calendar sync is wired —
  never claim one.
- Verified in the preview with a throwaway account (deleted afterwards, along
  with its rows): the visitor gate, 7 header cells / 42 day cells, create at
  9 AM (single card tall, chosen colour), rename via the edit dialog, a second
  event (first stacked, later one inline), delete through the confirm footer,
  persistence across a full page reload (cross-checked directly in
  `care_events`), the phone day list with the date on top and no sideways
  scroll, and the time list capped at 172px. `npm test` (189) and
  `tsc --noEmit` pass. NOT re-verified in this session: the delete-confirmation
  copy assertion and the taken-time exclusion read from the add dialog (the
  delete itself worked and the rule is unit-tested and enforced server-side),
  keyboard/screen-reader traversal, and any second person's view — there is none.

## Field guide shelf (`/guide`)

- `src/components/FieldGuideMegaMenu.tsx`, `GuideShelf.tsx`, `GuideHandbook.tsx`
  and `src/styles/field-guide.css` are the adapted "Bookshop Header & Hero"
  design. Keep its shape: the department menu sits above the hero, the open
  catalogue panel covers it (hover, focus or tap; Escape and the dim close it),
  the handbook only turns while its own tile is hovered, and below 700px the
  departments live in a drawer rendered through a portal (the section sets
  `container-type`, which would otherwise clip a fixed child).
- Content comes from `src/data/fieldGuide.ts`, built over `GUIDES` in
  `src/lib/firstAid.ts`: a topic's number is its step count and "written to call
  first" means `call === "always"`. Do not add invented topics, prices or dates —
  the shelf is a catalogue of the guides the app already ships.
- Spines, cards and drawer rows link to `/assistant?guide=<id>`; that route
  validates the parameter and drops an unknown id.
- The panel uses its own wider padding (`--fg-panel-pad`) than the hero
  (`--fg-pad`, which lines the hero and shelf up with the page container); the
  three-column catalogue squeezed the handbook when both shared one width.
- Verified: `tsc --noEmit`, `npm run build`, `npm test` (213 pass; the
  `authErrors.test.ts` failure seen at the time was fixed later in this branch) and a
  Playwright pass over `/guide` at 1440/1265/390 px — no horizontal overflow,
  panel and handbook sized from their tiles, department hover and keyboard focus
  opening the panel, Escape closing it, the spine hover card inside the content
  edge, a spine click opening the right guide, the phone drawer in the portal
  with page scroll locked, and axe reporting no new violations. Not visually
  inspected in the preview in that session.

## Practice mode (`/practice`)

- `src/data/practice/` is the curriculum. `model.ts` defines the scenario shape
  and `buildLevel()`; `sources.ts` is the curriculum source register; `level1.ts`
  … `level10.ts` each hold ten scenarios; `index.ts` assembles exactly 10 levels
  × 10 scenarios (100 unique ids and titles). `practice.test.ts` enforces the
  counts, the 3–6 decision points, exactly one safe option per decision, the
  safe order, unsafe actions, emergency guidance, dispatcher report, sources and
  review status. Editing a level without keeping ten scenarios fails the suite.
- **Review status is deliberate.** Every scenario is `awaiting-clinical-review`
  with a null review date and `PRACTICE_GUIDANCE_VERSION` (2026.11.1). Do not
  change that, or remove the “Awaiting clinical review” labels, without a named
  clinician or recognised first-aid educator signing the content off. The
  curriculum is written in Lifeline's own words from the American Red Cross
  guidelines, WHO community first-aid resources, IFRC 2020 guidelines and, for
  India, the official ERSS 112 information. No source text is reproduced.
- `WITHHELD_SCENARIO_IDS` in `src/data/practice/index.ts` removes a scenario from
  the player and shows it as “Withheld” in the progress table. Withholding is
  separate from review status; an unreviewed scenario is still shown, labelled.
- `src/routes/practice.tsx` owns the level overview, the selected level, the
  progress table and the completion/reset summary. It renders
  `src/components/practice/ScenarioPlayer.tsx` for `?scenario=<id>` and
  `PracticeProgressTable.tsx` for the table. Both `level` and `scenario` search
  params are validated against the data.
- The player is a decision exercise, not a quiz: no timer and no speed score.
  Each answered decision reveals the consequence; `safeChoiceCount` marks the
  scenario `completed` only when every decision chose the safe option, otherwise
  `review-needed`. Progress is best-of: a later clean run completes a scenario
  and a later poor run never downgrades it. Pause keeps the session
  (`lifeline:practice:session:v1`), so the summary shows “You paused …” and the
  player resumes on the same decision with its explanation.
- **Safety boundary.** Practice code must not import `@/lib/sos`,
  `@/lib/alerts*`, `@/lib/dispatch*`, `@/lib/store` or `@/core/ble`, and must not
  call `raiseAlarm`, `dispatchEmergency`, `navigator.share` or geolocation.
  `practice.test.ts` scans the route and both components for those. The only
  emergency action is a user-initiated `tel:` link in the debrief, under “This is
  not the simulation”. Never add an SOS, automatic call/text, location share or
  Bluetooth action to practice.
- Progress: signed in, `public.practice_progress` is one owner-only row per
  scenario (RLS `user_id = auth.uid()`, `anon` has no grant) through
  `src/lib/practice.functions.ts`; `clear_my_safety_data()` deletes it. Signed
  out, the same record shape is kept in `lifeline:practice:v1` in this browser
  only. Do not add answers, patient details or free text to either store.
- The progress table is the adapted “data-table-1” design
  (`src/styles/practice-progress-table.css`, `.dt1-*`): keep the five filter
  pills with their travelling flood, the Export beam, the travelling row band,
  the entrance stagger, the 8-per-page pager and the phone card mode. Rows keep
  `data-order`/`data-customer`/`data-email`/`data-total`/`data-status`, and the
  pill counts are computed from the records. “Export CSV” and “Export selected”
  build a real CSV and download it (server rows when signed in, browser rows when
  signed out); they are not a toast-only stub.
- Emergency numbers come from the country selected in Contacts
  (`EMERGENCY_BY_COUNTRY`), so the copy stays configurable per jurisdiction.
- Verified with a scripted Chromium run against the dev server (not the preview
  pane): 10 levels, 10 scenarios per level, 100 rows, 8 per page, live pill
  counts; a full playthrough with feedback, debrief score, safe priority order,
  three source links, awaiting-review and review-date labels, `tel:112`, repeat,
  and no alarm dialog or `/api/alerts` call; guest progress persisted across a
  reload; table filter, empty state, pagination and both CSV downloads (101-line
  and 2-line files); 390 px player, debrief and table with no horizontal
  overflow; pause → reload → resume on the same decision; signed-in save via the
  real sign-in form (row `review-needed`, `best_safe` 2), anon read returned 0
  rows, Reset progress removed the row, and the throwaway account was deleted.
  `npm run typecheck`, `npm run build` and `practice.test.ts` (12 tests) pass; the
  full suite is 213 passing (the earlier `authErrors.test.ts` fixture mismatch is
  fixed in `classifyAuthFailure`).
  NOT verified: every one of the 100 scenarios was not played end to end in the
  browser (the data and its required fields are unit-tested), the
  withholding path has no withheld id to exercise, the level-complete panel
  appears only after all ten scenarios in a level, and no screen-reader or
  physical-device pass was done. Nothing here has clinical review.

## Movement and jolt monitor (`/monitor`)

- `src/lib/movementMonitor.ts` is the pure detector: one `createMovementMonitor()`
  fed `{x,y,z,t}` accelerometer samples (gravity included) returns
  `stillness` / `jolt` / `gap` events. Gravity is a slow low-pass of the vector,
  so stillness is measured on *linear* acceleration and a phone facing any
  direction (or being turned over) still reads as still. Stillness fires once at
  `stillnessMs` (60 s) and re-arms only after movement. A silence longer than
  `sampleGapMs` is a `gap`: the timer resets and it is never counted as
  stillness. A jolt needs a spike above `joltDynamicMs2` (27 m/s² ≈ 2.75 g) that
  also arrives fast (`joltJerkMs3`), is rejected when the preceding second shows
  sustained motion (walking/running mean ≥ 5.5 m/s²) or when it rises slowly
  (set-down, press), and is debounced for `joltDebounceMs`. `movementAvailability()`
  is the only place a monitoring phase is decided: unsupported hardware, an
  insecure page, a denied/absent permission, no stream, a stale stream and a
  backgrounded tab are all `unavailable` with a stated reason — never "active".
- `src/lib/movementRuntime.ts` owns the app's **only** `devicemotion` listener
  (mounted once by `MovementMonitorRunner` in `__root.tsx`), feeds both the
  existing fall detector and the new monitor from the same samples, and raises
  the existing alarm through `raiseAlarm`. `src/hooks/useMotion.ts` and the never
  mounted `MotionCard.tsx` were removed with that move; do not add a second
  listener. A jolt inside the fall detector's post-impact window is suppressed so
  one impact cannot raise two alarms, and `raiseAlarm` itself refuses while an
  alarm is open. Test mode is `runTrace()` over built-in synthetic traces: it
  never calls `raiseAlarm`, a provider or a contact, and `movementMonitor.test.ts`
  fails if that path gains an alarm/dispatch import.
- Alarm reasons gained `stillness`; `alert_settings.triggers` accepts
  `stillness` alongside `sos|vital|fall|jolt` (checked in `/alerts`). Demo/demo
  alarms are now stored as `mode: "test"` incidents server-side, so a simulated
  event can never reach a real contact even with live settings saved.
- The alarm screen names its source (`This alarm came from …`, sensor caveat for
  fall/jolt/stillness) and offers “I’m OK — cancel the automatic alert” during the
  countdown, which clears the alarm and lets `AlertRecorder` cancel the pending
  incident. No response still escalates through the saved contact workflow.
- Verified: `npm test` (234 tests, incl. 20 new detector/availability/alarm
  rules) and `tsc --noEmit`. In the preview at 1265 px and 375 px: the card's
  setup text, honest "Unavailable / no motion readings yet" state after Start in
  a headless browser, all five test-mode traces with their verdicts and no alarm
  dialog, no horizontal overflow, and a demo fall alarm whose dialog named the
  fall detector and was cleared by “I’m OK”.
  NOT verified: any real accelerometer, so the 60 s stillness alarm, a real jolt,
  permission grant/deny on iOS and Android, background suspension behaviour and
  the countdown → automatic escalation path were not exercised on hardware. The
  thresholds are conservative starting values, not calibrated on a device.

## Dual-mode shell and on-device SOS (`/`, `/learn`, `/emergency`, `/settings`)

- The app has two separate experiences and they do not share a dashboard or a
  navigation bar. `src/components/Nav.tsx` decides the mode from the route with
  `modeForPath()` and sets `data-mode` on `<html>`; `/` is a mode chooser with no
  nav. Learning routes: `/learn`, `/guide`, `/assistant`, `/practice`,
  `/account`, `/terms`, `/preparedness`, `/translate`, `/schedule`. Emergency
  routes: `/emergency`, `/monitor`, `/contacts`, `/alerts`, `/settings`. Add a
  prefix to `EMERGENCY_PREFIXES` for a new emergency route; everything else is
  learning.
- `src/styles/lifeline.css` is the scoped design system (`.ll-learn` gold/black,
  `.ll-em` black/red). It is imported once from `src/styles.css`. The learning
  screens follow `draft UI lifeline.pdf`; the emergency screens are deliberately
  plain and high-contrast. Do not re-introduce decorative motion or illustrations
  into emergency mode.
- The Lifeline mark is `public/brand/lifeline-mark.png`, cropped unmodified from
  the supplied reference PDF because the repository had no vector asset. Never
  redraw, recolour or generate a replacement. `learn-hero/assistant/guide.png`
  are also PDF crops; no generated artwork is used.
- `src/lib/emergencySession.ts` is the pure SOS logic (deadline countdown,
  clamped 5-60 s with a 15 s default, call candidates, escalation, readiness,
  honest descriptions). It must stay browser-free and unit tested
  (`emergencySession.test.ts`). The screen (`SosSessionScreen.tsx`) owns the
  clock, siren, location and native bridge; `PressHoldSos.tsx` requires a 1.6 s
  hold for both pointer and keyboard, and a tap does nothing.
- SOS state is `store.sos`, deliberately separate from `alarm`. `startSos` also
  raises the existing `sos` alarm so `AlertRecorder` can create a server
  incident through the opted-in alert rules; a demo/test session is stored as a
  test incident. `AlarmOverlay` is suppressed while `sos` exists, so there is
  never a second emergency screen.
- A call is only "connected" when a native phone-state callback says so. An
  `ACTION_CALL` acceptance is "dialling". A browser cannot dial silently: it
  gets a typed failure and a large manual dial button, and the copy must say so.
  Automatic calls require BOTH `autoCallConsent` and `autoCallEnabled`; turning
  consent off also turns automatic calling off. Public emergency numbers are
  never dialled automatically.
- `src/lib/native.ts` is the only bridge to the Android plugin and must keep its
  conservative web fallbacks (`native: false`, `directCall: false`,
  `backgroundService: false`). The Android source is in `android/` with
  `LifelineNativePlugin.java` and `EmergencySessionService.java`; it is
  source-complete but was NOT compiled here (no JDK/Gradle/SDK) and no APK was
  produced. See `docs/android-native.md` for the build path and the limits no
  code can remove (force-stop, reboot, Doze, no signal, locked device). Never
  claim the app can survive those.
- Settings: countdown, alarm sound, vibration, primary contact, automatic-calling
  consent/enable, escalation delay and `emergencyTestMode` live in
  `src/lib/settings.ts` and persist under `lifeline:settings:v1`. Test mode must
  never place a call on either platform; the native service returns `simulated`
  before `ACTION_CALL`.
- Verified: `tsc --noEmit`, `npm test` (181 tests / 20 files), `npm run build`,
  the routes above at 390 px and 1265 px with no document overflow or console
  errors, and a real pointer + keyboard press-and-hold SOS: countdown ticks,
  silence does not cancel, cancel says no call was placed, and `AlarmOverlay`
  stays suppressed while the SOS screen is open. NOT verified: any Android build
  or device, real calls, ringing/connected detection, escalation timing,
  background or locked-screen behaviour, audio output, signed-in flows. See
  `docs/testing-report.md`; do not upgrade those rows without a device.

## Saath verified directory and speech fallback (2026-12-06)

- `src/data/emergencyDirectory.ts` is the only emergency-number source. Every
  entry carries the official source URL, `lastVerified` date, a verification
  flag and optional `states` scope. `DIRECTORY_VERSION` and
  `DIRECTORY_LAST_REVIEWED` change with the data. Do not add a hospital, blood
  bank, private ambulance or district number without an official page: an
  unverified emergency number can cost a life. The page explains each omission.
- 108 (emergency response) and 102 (patient transport) are separate services and
  must stay separate. 1091 is state-dependent (Haryana women's line; India.gov.in
  calls it an anti-obscene-calls cell), so it is Haryana-scoped and the copy says
  so. 112 is always first.
- `src/data/saathLegacyRegistry.ts` is the earlier uploaded registry, kept only
  so records are not destroyed. It is rendered collapsed and labelled unverified,
  is never searched and is never used for suggestions. Do not restore it as the
  live directory.
- `src/lib/emergencyDirectory.ts` is the pure search/rank/favourites logic and
  `recommendedHelplines()` is the only assistant-to-number mapping. The language
  model never chooses a contact. `emergencyDirectory.test.ts` pins this.
- `src/routes/saath.tsx` keeps the `.ll-learn` shell and the assistant panel.
  Call buttons are `tel:` links and the copy says Lifeline cannot confirm that
  a call connected; never turn one into an automatic dial.
- `src/hooks/useSpeech.ts` keeps live Web Speech recognition and falls back to
  `MediaRecorder` + `transcribeVoice` when the browser has no recognition.
  Server STT is opt-in (`LIFELINE_STT_ENABLED=1` plus a Gemini key or an
  OpenAI-compatible endpoint), HTTPS-only, size/duration/rate limited and never
  logs audio. Without it the app must say transcription is not configured; never
  fabricate a transcript. `sttConfig()`/`parseAudioDataUrl` are unit-tested.
- No STT or model credentials exist in this workspace, so no audio has been
  transcribed and no live model answer has run. No directory number has been
  called. Keep those rows unverified.

## Voice assistant screen (`/assistant`)

- `src/routes/assistant.tsx` renders `src/components/assistant/AssistantVoiceScreen.tsx`
  full-screen: one layered-CSS orb, the phase label, the answer card, the
  composer and the emergency row. `src/components/Nav.tsx` hides the site chrome
  on this route only. `AssistantChat.tsx` still backs the `/saath` panel.
- The orb's state is decided only by `src/lib/assistantUiState.ts`
  (`applyVoiceUiEvent` / `orbPhase`) from real events: the recognition hook
  listening or recording, an `askAssistant` request in flight, a recorded
  transcription running, `SpeechSynthesisUtterance.onstart`, a triage level >= 2,
  or a typed microphone failure. Do not derive a phase from a timer or a prop
  that no callback sets; never show "Listening" or "Speaking" without the
  browser event behind it.
- Requests carry monotonic ids. A late answer or failure must not overwrite a
  newer turn, `listen-start` during `processing` is ignored, and `speak-start`
  only follows an answer. Emergency is sticky until "I'm safe" (or the session
  reset); the emergency session is restored from `useEmergencySession`, so a
  reload keeps the red screen even with no turns.
- `src/styles/assistant-voice.css` is the scoped `.av-*` system (navy/teal orb,
  red emergency, amber error, sheets, 100dvh layout, reduced motion). It resets
  `main { padding-bottom: 160px }` because the screen owns its footer. Keep the
  answer card as the only copy of a long answer (the line under the orb is for
  pre-answer states) and keep the whole sheet as the scroll container - a nested
  scrolling turn list made answers look truncated.
- Emergency access stays outside any menu and above the controls: a `tel:` 112
  link from the verified directory, the real `startSos()` + `/emergency`, the
  Saath button, and "I'm safe". Nothing is dialled or sent automatically and the
  copy never claims a call connected. Situation-specific verified numbers come
  from `recommendedHelplines()`, never from model text.
- Live speech and the `MediaRecorder` + server STT fallback both end in the same
  place; a recognised final is auto-sent once (duplicate finals suppressed) and
  "Edit what was heard" returns it to the composer. Speech starts only on
  `onstart` and ends on end/error/cancel. Error kinds that cannot be fixed by
  retrying (`transcription-unconfigured`, `speech-unsupported`) do not show a
  retry button.
- `scripts/check-assistant-voice.mjs` is the Playwright check (local Chrome);
  `docs/voice-assistant.md` records the verified/unverified rows. No microphone,
  STT provider, device voice or model key exists here, so never claim live voice
  or live AI was exercised.

## Conversation understanding and language mirroring

- `src/lib/understanding.ts` is the only place raw words become structured
  meaning: normalisation, a small curated mishearing table, `en|hi|hinglish|mixed`
  detection, people + pronoun resolution, phrase-backed symptoms with
  clause-level negation and hedging, onset/severity, intent, missing information
  and one focused follow-up. `src/lib/consultation.ts` folds every visible turn
  into per-person state, resolves pronouns, retracts corrected symptoms, resets
  the asked-question list when the person changes and keeps a session floor.
- `classifyEmergency()` in `src/lib/triage.ts` is still the safety floor.
  `riskLevelOf()` and the model may raise the level, never lower it. A correction
  retracts the symptom from the understood state but must not lower the highest
  urgency already described in the same session.
- Ask at most one question, only when the answer changes the next step, and never
  repeat an asked one. A level-3 description asks nothing: the next action is the
  emergency call. Do not present the extracted state as a medical form or a
  diagnosis; it is shown as a plain "What I understood" line with a correction
  affordance.
- Never upgrade a hedged report ("maybe", "shayad", "lag raha hai"); keep the
  symptom `uncertain`. Never invent a symptom, person, onset or severity that was
  not said.
- Auto language is the default: reply in the person's own language/script and let
  an explicit selection win. The stored first-aid library is English and is
  labelled as English - never claim Hindi library guidance or machine-translate a
  clinical answer. Speech synthesis picks its voice from the language of the text
  actually produced, not from the interface locale.
- `src/hooks/useSpeech.ts` chunks long answers and invalidates older chunks with a
  speech sequence; `cancel()` then `speak()` in the same tick is dropped on
  mobile Chrome, so the next chunk is deferred. Keep both behaviours.
- `src/lib/understanding.test.ts` (45) and `src/lib/consultation.test.ts` (11)
  pin the 18 input categories, negation/hedging/correction, the no-repeat rule and
  the measured metrics (emergency recall 21/21, false-reassurance 0/21). Run them
  after changing a phrase table, the prompt or the safety filter. No live model,
  microphone or device voice exists here; do not report those as verified.

## Saath contacts in the assistant (2026-12-10)

- `src/lib/saathContacts.ts` is a bridge over the existing directory, never a
  second one: it imports `EMERGENCY_DIRECTORY` and `DIRECTORY_CATEGORIES` from
  `src/data/emergencyDirectory.ts` and contains no phone number of its own. A
  directory edit (number, source, date, scope, new entry) changes the assistant
  immediately; `saathContacts.test.ts` pins that with an edited 108.
- `detectSaathIntent()` maps English, Hindi and Hinglish wording to service ids;
  when several rules match, 112 leads and the first rule names the sentence.
  `detectState()` matches whole state names only. Do not broaden a rule to a bare
  noun: "a woman is bleeding" is an ambulance, "a child has a fever" is not 1098,
  a heart/asthma attack is not the police, and an oxygen cylinder is not an LPG
  leak. Those four are pinned in the test file.
- `resolveSaathContacts()` is the only retrieval path. It skips a state-scoped row
  outside its state, dedupes by id and by dialled digits, orders 112, then a
  state-matched row, then verified rows, then an owner-supplied row, and returns
  no contact rather than a plausible local guess. With no intent but triage >= 2
  it offers 112 and 108 read from the directory.
- `answerFromLibrary()` attaches the records to `AssistantAnswer.contacts`
  (`contactIntent`, `contactQuestion`); the server function attaches the same
  records to model answers and to the rate-limited answer, so a call control never
  depends on the model. `unacceptableModelAnswer()` rejects any digit run that is
  not a published Saath number (`inventsPhoneNumber`), so a rejected answer falls
  back to the library answer with the real record.
- `src/components/assistant/ContactCard.tsx` renders name, published number,
  description, coverage, hours, source link, check date, scope (state chip only
  when state-scoped), category, a Verified / Not independently verified label,
  `Call now` (the record's `tel:` href), `Copy number` (digits only) and
  `Open Saath`. Copy is English + Hindi inline so the i18n denominator is
  unchanged. Keep the note that a call control only opens the phone app and that
  Lifeline cannot confirm a call connected. The orb, answer panel shape and the
  emergency strip are unchanged; the duplicate "Related verified numbers" line
  filters out ids already shown as cards.
- Speech uses `numbersForSpeech()`/`speakableNumber()`: published numbers are read
  digit by digit in their printed groups, the visible text is untouched, and a
  number heard from uncertain speech is never silently rewritten.
- `scripts/check-saath-contacts.mjs` is the Playwright check. It sends eight
  prompts per width because the assistant allows 20 requests per minute per
  IP/user; more prompts in one run start hitting the rate limiter (which still
  returns the real contacts). `scripts/check-assistant-voice.mjs` must keep
  passing unchanged.

## Medical Literacy Academy (`/academy`)

- `src/data/academy/` is the curriculum. `levels.ts` is the fixed syllabus (7
  levels, 29 modules); `lessons/*.ts` hold the published lessons; `index.ts`
  assembles them and derives `ACADEMY_MODULE_COVERAGE` and `ACADEMY_INVENTORY`.
  A module is "published" only when a lesson points at it, so the 11 modules
  still unwritten render "In preparation" with their planned topics and are
  never shown as empty lessons. Do not hand-write the counts.
- 34 lessons are published. All are `awaiting-clinical-review` with
  `reviewedOn: null` and `ACADEMY_REVIEW.version` `2026.12.1`, and every surface
  repeats that. Do not change the status, remove the labels or add a reviewer
  name without a named clinician or recognised first-aid educator.
- Each lesson has the fourteen parts the route renders in order (objectives,
  plain, medical, symptoms with common/less-common/serious/emergency,
  investigation, treatment, prevention, do, avoid, scenario, terms, takeaways,
  assessment, sources). Every learner-facing string is a `{ en, hi }` pair made
  with `b()`, including quiz questions, explanations, the scenario and the
  emergency lines. UI copy lives in `src/components/academy/copy.ts` the same
  way, so the i18n catalogue denominator is unchanged.
- The EN/हिन्दी switch is the app's existing `useI18n()` locale
  (`lifeline:locale`), not a second setting: a choice made on `/academy` is
  remembered everywhere and vice versa.
- `src/lib/academy.ts` is the pure layer: `searchAcademy()` (Hinglish alias table,
  stop-words, a relative score cutoff so one strong match is not buried),
  progress with best-of completion at `Math.ceil(total * 0.75)` of the
  automatically graded questions, recommendations, bookmarks, recents and the
  overall summary. Short answers are self-checked against a model answer and are
  excluded from the score in both client and server.
- Search runs `classifyEmergency()` on the same words and, at level >= 2, puts
  the red "Is this happening now?" panel with `/emergency` and `/saath` above the
  results. `classifyEmergency()` is still the safety floor; education never
  displaces emergency guidance. `answerFromLibrary()` attaches up to two lessons
  only at triage level 0-1, and the server function copies that field onto model
  answers, so an urgent screen never carries "learn more" instead of an action.
- A lesson's "Ask the assistant about this topic" links to `/assistant?q=...`.
  The route collapses whitespace and caps the question at 200 characters, and
  the voice screen only pre-fills the composer: nothing is sent until the person
  presses send.
- Progress is device-local under `lifeline:academy:v1` when signed out
  (validated on read; corrupt records dropped), and `public.academy_progress`
  when signed in (owner-only RLS, server-side scoring) through
  `src/lib/academy.functions.ts`. The migration
  `20261210120000_academy_progress.sql` is idempotent, grants nothing to `anon`,
  and `clear_my_safety_data()` deletes the rows, so "Delete my data" covers it.
  `src/integrations/supabase/types.ts` is hand-maintained beside it.
- `src/styles/academy.css` is scoped to `.ac-*` only. It must not restyle the
  shell, the emergency screens or any global element.
- `scripts/check-academy.mjs` is the Playwright check (dev server on 8080,
  local Chrome). It asserts the inventory, the 14 parts, sources, the Hindi
  switch, search focus and escalation, the quiz, bookmark reload persistence and
  no horizontal overflow at 1265 px and 390 px.
- Verified: `tsc --noEmit`, `npm test` (33 files / 412 tests, `academy.test.ts`
  32), `npm run build`, and the Playwright pass above. `check-assistant-voice.mjs`
  and `check-saath-contacts.mjs` still pass. NOT verified: any signed-in save
  (no session was created, so the table, server scoring and the delete cascade
  are only type-checked), screen-reader and keyboard-only quiz play, and the
  lessons themselves have had no clinical or Hindi review. No AI provider exists
  here, so every answer came from the curated library.

## Lifeline Academy 2.0 (`/academy`)

- The learning path, gamification and server tables are an extension layer over
  the v1 academy: `src/data/academy/v2/worlds.ts` (5 stages, 12 worlds, 45 unit
  rows, `ACADEMY_CONTENT_VERSION` `2026.12.3`), `src/data/academy/v2/index.ts`
  (`ACADEMY2_PATH`, `unitIsUnlocked` at 60% of the previous unit,
  `academy2ContentIssues()`), `src/lib/academy2.ts` (pure engine),
  `src/lib/academy2Storage.ts`, `src/lib/academyAssessment.ts`,
  `src/lib/academyGlossary.ts`, `src/lib/academyNotifications.ts` and
  `src/lib/academy2.functions.ts`. Keep v1 lessons, search, assistant
  attachment and `academy_progress` working; `?view=home|curriculum|progress`
  still maps to dashboard/path.
- 34 lessons are published (the original 18 plus `lessons/expanded-a…d.ts` and
  `practical-response.ts`, `disaster-preparedness.ts`, `advanced-literacy.ts`),
  filling 26 of the 45 unit rows; 19 remain in preparation.
  Unwritten subjects are `planned: Bi[]` on a unit and render "In preparation";
  never add a lesson id to `lessonIds` without a real lesson, and never list a
  published lesson outside exactly one unit. `academy.test.ts` and
  `academy2.test.ts` enforce both. Every lesson stays
  `awaiting-clinical-review` with no reviewer name; nothing here is clinically
  or Hindi reviewed.
- Ten assessment formats are graded only in `src/lib/academyAssessment.ts`.
  The browser sends raw answers; `gradeAcademy2Assessment` regrades them on the
  server and writes the completion, so a client percentage is never trusted.
  Completion is best-of at 75%, mastery tiers are 75/90, the final exam passes
  at 80% and unlocks at 80% of published lessons.
- XP is event-sourced: one unique `event_key` per award, `xp` is derived from
  `xpEvents`, replaying an assessment or revision must not award again. A streak
  moves only on a day whose daily goal was really met, in the learner's time
  zone; freezes are optional and nothing punishes a missed day.
- Revision rows are keyed `revisionKey(lessonId, questionId)` — composite,
  because every lesson numbers its questions q1…qn. Do not key them by the bare
  question id on the client or in the database; the migration's
  `academy_revision` primary key is `(user_id, lesson_id, question_id)` and an
  idempotent `ALTER` repairs an older `(user_id, question_id)` table.
- Anatomy markers can overlap on a real body outline, so `AnatomyView` also
  renders an `ac2-organ-list` of every visible organ; do not remove that list
  and do not "fix" overlaps by moving organ coordinates.
- Notifications are real but in-tab only: `showNotification` through a service
  worker when one exists, otherwise `new Notification`, deduped by key in
  `notifications.sent`. There is no push subscription, VAPID key or push server,
  so closed-app delivery is not implemented and the reminders copy says so in
  both languages. Never describe reminders as background or closed-app.
- Signed out, progress is `lifeline:academy2:v1`, seeded once from
  `lifeline:academy:v1` without deleting it; signed in, it is the nine
  owner-only tables from
  `20261214120000_academy2_learning_state.sql`, all removed by
  `clear_my_safety_data()`. `src/integrations/supabase/types.ts` is
  hand-maintained beside the migration.
- Verified (2.0 pass before the 7-level expansion): `tsc --noEmit`, `npm test`
  (34 files / 461 tests, `academy2.test.ts` 50), `npm run build`, and
  `node scripts/check-academy.mjs` at 1265 px and
  390 px — dashboard, 12-world path, 14-part lesson, assessment XP/streak/
  revision/badge persistence, bookmark reload, Hindi route/path/anatomy/glossary,
  lesson search and emergency escalation, glossary, anatomy list, achievements,
  a real seeded revision item, granted notification permission and a delivered
  test reminder, the locked gate, the certificate, a full 20-question exam run
  with no pass stored, Emergency mode unchanged (SOS present, no academy links)
  and the assistant still offering asthma with `tel:112` first; zero console
  errors and zero overflow. Evidence: `release-evidence/academy2-*`.
- NOT verified: any signed-in save or server regrade (no Supabase session or
  database here), the migration against Postgres, service-worker delivery,
  closed-app reminders (not implemented), screen-reader or keyboard-only exam
  play, and any clinical or Hindi review. Do not upgrade those rows without a
  session, a database and a reviewer.

## Lifeline Academy visual world and companion (2026-12-15)

- `/academy` now has its own persistent shell (`src/components/academy/v2/AcademyShell.tsx`)
  instead of the site chrome. `Nav.tsx` renders no header/tab bar for
  `/assistant` and `/academy*` (Emergency and every other learning route keep
  the existing chrome unchanged). The shell owns the top bar (brand, level, XP,
  streak, notifications, profile), desktop sidebar (8 views, emergency link,
  back to Lifeline) and, below 1100 px, a fixed bottom bar with Home, Learning
  path, Revision, Achievements and a "More" sheet (portal-free fixed layer,
  Escape/scrim close, body scroll lock). `/academy` still sets
  `data-mode="learn"` so Learn tokens apply.
- `src/styles/lifeline-academy.css` is the crimson/burgundy/gold identity
  (`#100609`, `#1A0B10`, `#B91F35`, `#4A101D`, `#D9A441`, `#B98A46`, `#F5E6CD`).
  Every rule is scoped to `.la-world` (the `/academy` `<main>`) or the `.la-*`
  shell/home components; it re-points the shared `--ll-*`/`--ac2-*` tokens
  inside `.la-world` so existing `.ac2-*` views inherit the palette. Never
  write global rules or touch `.ll-em` here — Emergency Mode is deliberately
  outside the `.la-world` scope. Motion is disabled under
  `prefers-reduced-motion`.
- **Lifey** (`src/components/academy/v2/Lifey.tsx`) is an inline SVG mascot
  (white robot, red cross, headset, red cape, digital face) with six moods
  (`happy|teaching|thinking|celebrating|encouraging|concerned`) and CSS
  animations keyed off `data-mood`; `LifeySay` renders the name + speech bubble.
  No raster art, network request or new dependency. Placed on home
  (welcome + quests), learning path, lesson guide and result, exam intro/result,
  achievements, and revision (empty/active/result).
- `JourneyMap.tsx` (home) lists the real 12 worlds / 5 stages from
  `ACADEMY2_WORLD_COVERAGE` and `ACADEMY_STAGES`. A node is `open` when one of
  its published units passes the existing 60% `unitIsUnlocked` rule, `done`
  when every published lesson is complete, otherwise `locked`. Remaining XP
  uses `XP_AMOUNTS.lesson + XP_AMOUNTS["quiz-pass"]` per chapter (35). Open
  nodes open the next lesson; locked nodes navigate to the full path — no dead
  control, no invented reward.
- Home (`Dashboard.tsx`) is the welcome banner + Learning Journey map + six-stat
  Level overview (chapters, quizzes/formats, next reward, completion %,
  assessment score) + daily goal and practical-challenges link to `/practice` +
  recommended chapter + daily quests + achievement showcase + weekly challenge +
  weekly streak strip + revision + final exam, all from existing profile data.
  New copy lives in `copy.ts` (`src/components/academy/v2/copy.ts`) as `{en, hi}`
  pairs so the i18n catalogue denominator is unchanged.
- Lesson view keeps its 14 parts, terms, sources and assessment; additions are
  the Lifey guide, an "Explore in the body" cross-link when an anatomy organ
  matches the lesson, and Previous/Next chapter footer buttons (real ids from
  `previousPathLesson`/`nextLessonId`).
- Verified: `tsc --noEmit`, `npm test` (34 files / 462 tests), `npm run build`,
  and the updated `node scripts/check-academy.mjs` at 1265 px and 390 px:
  dashboard HUD/level/XP/streak, old `.ll-header` absent, 12 journey nodes
  (1 open, 11 locked) and 5 stages, locked node opens `/academy?view=path` and
  open node opens the first lesson, 8 sidebar links at 1265 and 0 at 390, mobile
  nav visible at 390, More sheet opens (6 links, 2 language buttons, scroll
  locked, zero overflow) and closes with Escape; lesson guide mood `teaching`,
  previous/next enabled, assessment result mascot `celebrating`, plus all
  previous checks (path, 14 parts, 16 terms, 117 glossary terms, anatomy,
  9 badges, 7 milestones, revision seed, notification test, locked gate,
  certificate, 20-question exam run, search escalation, assistant asthma link).
  Emergency mode: `data-mode="emergency"`, `.ll-sos-button` present (1),
  `.la-world/.la-shell/.la-lifey` count 0, no academy links, zero overflow.
  No console errors and zero horizontal overflow at either width in every
  checked view. Screenshots: `release-evidence/academy2-*` and
  `release-evidence/redesign-*`.
- NOT verified: visual comparison against a supplied reference image (none was
  present in the workspace — the palette/layout follows the written
  specification), signed-in profile name rendering (guest "Learner" only),
  screen-reader traversal, reduced-motion in a real browser, touch gestures on
  a physical phone/tablet, Safari/iOS, Hindi review, and clinical review. The
  redesign changed no curriculum, progress schema or Emergency Mode file.

## Lifeline Academy cinematic gothic expansion (2026-12-15)

- `src/components/academy/v2/Lifey.tsx` is now an anime-inspired young doctor
  in a white coat (stethoscope, red tie) with six moods changing face, arms and
  props; blink/arm loops are CSS and disabled under `prefers-reduced-motion`.
  Keep the `Lifey`/`LifeySay` API and moods.
- `MedicalArt.tsx` is the only source of topic illustrations: 19 original inline
  SVG plates selected by `artTopicForLesson(lessonId, worldId)` and
  `artTopicForOrgan(organId, systemId)`. Do not replace per-topic plates with a
  single repeated image or network/raster assets. `GameZone.tsx` adds five cards
  over real academy data; Blitz/Emergency/Organs play inline, Mystery goes to
  `/practice`, Anatomy Explorer navigates to the anatomy view. Games are
  practice-only and must never write XP/streaks/progress (the check asserts XP
  is unchanged). `ProgressRing.tsx` renders real value-driven rings with
  `role="progressbar"`; `Medal.tsx` draws earned/locked medallions.
- `Dashboard.tsx` home: hero with quote + doctor bubble, "Your Learning
  Progress" panel (ring, chapters, quizzes, streak, XP/level, badges),
  Continue Learning topic-art card, Daily Quest panel with chibi, reset
  countdown, Start Quest, JourneyMap with body silhouette/full-path button,
  GameZone, achievement showcase, overview, weekly, week strip, revision, exam.
  Sidebar adds the existing Lifeline AI (`/assistant`) link and a quote card;
  the route footer is the crimson ribbon "Be Aware. Be Prepared. Be The
  Lifeline." with heartbeat SVG. All new copy stays `{en, hi}` in `copy.ts`.
- LessonView adds the lesson's topic plate, bookmark inside the head copy, and
  `<details class="ac2-part la-expand">` for "How professionals…" and
  "Prevention" (keep both sections' content and `<summary><h2>` headings) plus
  the checkpoint aside and result ring. Revision/Exam/Glossary/Reminders page
  heads carry topic plates (and Lifey guides where not already present); result
  scores use `ProgressRing` while keeping `.ac2-big-number` and chip selectors.
- CSS extension lives at the end of `src/styles/lifeline-academy.css`; keep it
  scoped to `.la-*`/`.la-world` and keep phone game cards' art column
  `112px`/`92px` (a stretched aspect-ratio height previously made the art
  overflow its column over the copy). Do not touch Emergency Mode styling.
- Verified: `tsc --noEmit`, `npm test` (34 files / 462 tests), `npm run build`,
  `node scripts/check-academy.mjs` (exit 0) at 1265/390 px including new
  assertions for progress ring, laurel, Continue art, 5 game cards, Game Zone
  open/answer/feedback/note/close with XP unchanged, lesson head art, sidebar
  quote and footer ribbon; zero console errors and zero horizontal overflow at
  both widths. Evidence: `release-evidence/academy2-*` and `r3-*`.
- NOT verified: no image model exists here (all art is hand-built SVG; no
  reference-image comparison), signed-in learner name/server save, physical
  touch/iOS Safari, screen-reader traversal, real reduced-motion browser, and
  any clinical or Hindi review. Emergency Mode, `/assistant`, `/practice`,
  curriculum and migrations are unchanged.

## Unified emergency hub, offline reference and seven-level Academy (2026-12-18)

- `/emergency` is the Emergency Mode hub with four anchored action groups:
  `#help` (Get emergency help: SOS, `tel:` emergency call, share actions, live
  status), `#first-aid` (offline guide search, guide links, honest caveat that
  the guides are draft English awaiting clinical review), `#contacts` (saved
  contacts summary, primary contact, link to `/contacts`) and `#info` (emergency
  numbers, offline reference link, preparedness links, connectivity/storage
  state). `EmergencyChrome.tsx` tabs point at `#first-aid`, `/contacts` and
  `#info`; the hub still renders one `PressHoldSos` and never dials, texts or
  notifies anyone automatically. Copy says a `tel:` link only opens the dialler
  and that Lifeline cannot confirm a call connected.
- `/contacts`: the Primary badge is derived from `primaryContactId` when it
  still exists on the device, otherwise the first saved contact; "Make primary"
  (`Star` icon) sets `primaryContactId`; deleting the primary clears it so the
  badge falls back to the next contact. English and Hindi labels live in
  `src/i18n/messages/contacts.ts`.
- Offline reference: `src/lib/offlineSearch.ts` provides the shared search/ranking
  and `OFFLINE_GUIDE_COUNT`; `scripts/build-offline.ts` generates
  `public/offline.html` during `npm run build` with CSP hashes, all 20 first-aid
  guides plus 8 preparedness topics (28 `<details>`), 112/India (ERSS 112)
  guidance, a country picker (`IN|US|GB|EU|AU`) for emergency numbers, the
  offline search, EN/HI toggle and locally stored contacts. `public/sw.js`
  precaches only `/offline.html`, `/manifest.webmanifest` and `/favicon.svg` in
  `lifeline-public-offline-v2026.12.20` (also referenced by
  `scripts/release-check.cjs`); it never caches dynamic HTML, auth, readings,
  location, contacts or server responses, cleans older `lifeline-public-offline-`
  caches on activate and serves `/offline.html` as the navigation fallback.
  `RuntimeNotices.tsx` registers `/sw.js` only in a secure non-DEV context, so
  the dev server does not register a worker (the Playwright check loads
  `/offline.html` directly, verifies the Cache Storage allowlist, offline reload
  and search against the local server, and does not exercise service-worker
  registration in DEV). Local contacts are read from `lifeline:settings:v1` at
  runtime and rendered with `textContent`, never baked into the cached HTML.
  First load of `/offline.html` needs a connection; later offline use works from
  cache. AI answers, voice/STT, translation, automatic SMS/calls, map tiles and
  signed-in sync remain online-only, and the page says so.
- Academy now has seven levels and 29 modules: Foundations, First Aid
  Foundations, Emergency Recognition, Practical Civilian Response, Medical
  Knowledge, Disaster Preparedness and Advanced Medical Literacy. `levels.ts`
  derives module order/level from `LEVEL_PLAN`; new modules are `m27`–`m29`.
  Six new full 14-part bilingual lessons are in
  `lessons/practical-response.ts` (`scene-safety-calling`,
  `supporting-distress`), `lessons/disaster-preparedness.ts`
  (`flood-water-safety`, `fire-smoke-safety`,
  `household-disaster-preparedness`) and `lessons/advanced-literacy.ts`
  (`ethics-consent`). They are placed on v2 units in `worlds.ts` (now 34
  published lessons; 26 published unit rows, 19 in preparation) and
  `ACADEMY_CONTENT_VERSION` is `2026.12.3`. All 34 lessons remain
  `awaiting-clinical-review` with no reviewer name and `ACADEMY_REVIEW.version`
  `2026.12.1` unchanged; no dose, brand, prescription or dangerous civilian
  procedure was added. `QuestionCard.tsx` was fixed so `multiple-answer`
  questions render their options (the exam run previously waited on a missing
  `.ac2-option`). `AcademyShell.tsx` has an always-visible top-bar SOS link
  (`la-top-emergency`) back to `/emergency`.
- Verified in this pass: `npx tsc --noEmit`; `npm test` (35 files / 467 tests);
  `npm run build` (regenerates `public/offline.html` and the server bundle);
  `node scripts/check-academy.mjs` (exit 0) at 1265 px and 390 px with 7 levels,
  29 modules, 34 lessons, 45 path unit rows (26 published / 19 in preparation),
  the 14-part lessons, content version `2026.12.3`, the full 20-question exam
  run and Emergency mode checks; and
  `node scripts/check-emergency-offline.mjs` (exit 0): `/emergency` four groups
  at 1265/390 px, `tel:112`, honest "cannot confirm"/"opens your dialler" copy,
  offline search for bleeding/flood/unknown, contact primary badge/make
  primary/delete-clear/emergency summary, cache allowlist exactly
  `["/favicon.svg", "/manifest.webmanifest", "/offline.html"]`, saved contact
  absent from cached HTML but visible from `lifeline:settings:v1`, country
  number switching, 28 details, search filtering, offline reload and
  navigation fallback to the offline page, real Devanagari Hindi title, no CSP
  or page errors and zero horizontal overflow, plus the visible Academy top-bar
  SOS link (`href="/emergency"`) at 1265 and 390 px. Evidence:
  `release-evidence/emergency-offline-latest.json`,
  `release-evidence/academy-check-latest.json` and
  `release-evidence/academy2-*.png`. `scripts/release-check.cjs` was updated to
  the redesigned shell (no header language select; `/` is the mode chooser) and
  run with local Chrome: 9 journeys passed, 64 matrix rows (8 routes × 4 widths
  × EN/HI), 0 horizontal overflow, 0 axe violation cases and 0 page errors;
  see `release-evidence/browser-checks.json`. Emergency call buttons now use a
  darker red (`#b91c1c`, hover `#c81e1e`) and emergency-link underlines beat the
  `.ll-em a` reset; critical-background call links in assistant/practice use
  dark `text-background` for readable contrast.
- NOT verified here: a real browser served through the production service
  worker (registration is skipped in DEV; the offline check reads
  `caches`/reloads the direct page), physical Android/iOS browsers, any device
  sensor/GPS/microphone, signed-in database persistence or RLS, live Twilio
  SMS/calls, AI/STT/translation credentials (none exist), and clinical or
  fluent-Hindi review of any guide, lesson or Hindi string.

## Comprehensive audit and hardening pass (2026-12-20)

- Literal status honesty: `ringing` and Android `offhook` are unconfirmed call
  states, never `connected`. Only an explicit native `connected` callback maps
  to `connected` through `callStateUpdate()` in `src/lib/emergencySession.ts`;
  escalation pauses for `ringing` too, and a missing contact surfaces a clear
  "No call was placed" error plus a public emergency `tel:` action.
- `RuntimeNotices.tsx` keeps location tracking alive while an SOS session is
  in `countdown` or `calling`; ordinary hidden tabs pause it and show the
  updated monitoring-and-location paused notice.
- `src/routes/contacts.tsx` contact dialog now has initial focus, Escape close,
  Tab focus trap, body scroll lock, focus restore, and an `aria-describedby`
  email error.
- `public/manifest.webmanifest` starts at `/` and names both emergency support
  and medical literacy; offline cache is `lifeline-public-offline-v2026.12.20`.
- The Academy has a separate on-device learning tutor at
  `/academy?view=tutor` (`src/lib/academyTutor.ts`,
  `src/components/academy/v2/TutorView.tsx`, `src/lib/academyTutor.test.ts`).
  It answers from published lessons, `GLOSSARY` and the learner profile only,
  never writes XP/progress, has no link into `/assistant`, and uses an
  emergency-only answer for acute/personal emergency wording while still
  teaching emergency topics asked as learning questions (with a notice panel).
  See `docs/academy.md` and `docs/voice-assistant.md`.
- Verified: `npx tsc --noEmit`; `npm test` (36 files / 477 tests);
  `npm run build`; `node scripts/check-academy.mjs` (exit 0, 1265/390 px,
  including the tutor journey and unchanged XP); `node
  scripts/check-emergency-offline.mjs` (exit 0); `node
  scripts/release-check.cjs` with local Chrome (exit 0, 10 journeys, 64 matrix
  rows, 0 overflow, 0 axe violations, 0 page errors). Evidence:
  `release-evidence/academy-check-latest.json`,
  `release-evidence/emergency-offline-latest.json`,
  `release-evidence/browser-checks.json` and
  `release-evidence/academy2-tutor-mobile.png`; full notes in
  `docs/testing-report.md`.
- NOT verified here: signed-in Supabase/server/RLS persistence, live
  SMS/calls or native call-state callbacks, AI/STT/translation providers,
  microphone/voices, physical sensors/GPS, Android build, production
  service-worker registration, live deployment, and clinical or fluent-Hindi
  review.

## Lifeline Academy 3.0 domain expansion (2026-12-23)

- The pinned spine is unchanged: 7 levels / 29 modules (`src/data/academy/levels.ts`),
  12 worlds / 5 stages (`v2/worlds.ts`), `ACADEMY_REVIEW` `2026.12.1`
  awaiting-clinical-review with no reviewer. The 3.0 layer is additive only:
  `src/data/academy/v3/domains.ts` maps all 34 master domains onto the
  existing lessons (each lesson in exactly one domain; `academy3DomainIssues()`),
  `src/data/academy/v3/cases.ts` holds 8 branching case studies, and
  `src/lib/academyMastery.ts` rolls the existing profile up per domain.
  Emergency Mode, auth, SOS and all server tables are untouched.
- 30 new full 14-part bilingual lessons (`v3/lessons-a.ts`, `v3/lessons-b.ts`
  via `v3/lessonBuilder.ts`) bring the published total to 64, on 35 of 46
  published unit rows (one new unit, `body-u5`). `ACADEMY_CONTENT_VERSION`
  is `2026.12.4`. No dose, brand, prescription or personal prognosis appears
  in any lesson; `academy3.test.ts` scans for dose units (blood-glucose
  `mg/dL` thresholds excepted).
- New views in the academy shell: `?view=library` (34 domains, search with
  emergency escalation, planned topics labelled in preparation),
  `?view=lab` (8 interactive physiology models: heart, breathing, kidney,
  glucose, nerve, muscle, immune, plaque — illustrative values only,
  reduced-motion safe) and `?view=cases` (practice-only branching cases;
  no XP/progress writes, emergency debriefs link `tel:112` and `/emergency`).
  Anatomy gained skin, eyes, ears, bladder and gallbladder organs, each
  linked to a published lesson. Lesson headers show the domain chip.
- Domains d23 (fitness/sleep), d30 (specialties), d32 (technology) and d33
  (terminology) have no published lesson yet and render "In preparation"
  with named planned topics — the glossary view already serves d33 lookups.
  Never list a lesson id in a domain or unit without a real lesson record.
- Verified: `tsc --noEmit`, `npm test` (37 files / 488 tests, `academy3.test.ts`
  11), `npm run build`, and browser checks for the library/lab/cases views
  plus Emergency Mode unchanged (see `docs/academy.md`). NOT verified:
  signed-in saves for new lessons (same server grading path as v2, no
  session created), clinical or fluent-Hindi review, and the four
  in-preparation domains have no lessons by design.

## Lifeline AI grounded retrieval over the Academy (2026-12-23)

- `src/lib/medicalKnowledge.ts` is the retrieval layer: a deterministic
  in-process index (~600 chunks, no network/storage) over all 64 lessons
  (summary/science/symptoms/care/terms/scenario chunks), the 34 domains,
  anatomy organs, the glossary, the 8 case studies, the 20 first-aid
  guides, and the supplied handbook's Module 1 (6 paraphrased chunks,
  source id `lifeline-handbook-m1`; the handbook's Modules 2–26 are
  explicitly not written and are never claimed). Every chunk carries
  source ids resolved in `HEALTH_SOURCES`, emergency/professional flags,
  review status and version.
- `answerFromLibrary` composes adaptive grounded sections
  (`groundedAnswerText`): full explanations at triage ≤ 1, a short danger
  line at ≥ 2, plus dedicated safe answers for stop-medicine,
  detox-cure-claim, diagnosis-demand and report-explain intents
  (`detectMedicalIntent`). Language follows the requested reply language:
  Hindi requests use Hindi lesson text (`textLanguage: "hi"`); first-aid
  guide text stays labelled English-draft. `buildModelContext` now also
  receives the retrieved Academy reference (`retrieveKnowledge().knowledgeText`);
  triage floor, output filter, Saath-only numbers, rate limits and
  personal-context/image opt-ins are unchanged. No model is configured in
  this workspace, so the library path is the tested live path.
- Verified: `tsc --noEmit`, `npm test` (38 files / 511 tests,
  `medicalKnowledge.test.ts` 23 pinning retrieval and the Phase-13
  examples, existing assistant suites unchanged), `npm run build`, and
  browser checks of the assistant/voice screen. NOT verified: any live
  model completion (no credentials here), semantic/vector retrieval
  (lexical + Hinglish aliases only), per-user progress tailoring in the
  assistant, and clinical/fluent-Hindi review. See `docs/lifeline-ai.md`.

## Lifey character reconstruction (2026-12-23)

- `src/components/academy/v2/Lifey.tsx` is a bust-proportioned (240×340)
  layered SVG of the supplied reference character: a young male anime doctor
  with dark espresso-brown layered hair (side-swept fringe, side locks,
  highlight strands), thin black rectangular glasses, amber-hazel eyes with a
  real clip-path eyelid, a small smirk, a white open lab coat over a white
  shirt with a teal tie, a black stethoscope with a teal chestpiece and a
  round teal badge. One character everywhere; do not fork variants.
- `lifey/spec.ts` is the identity record: 16 expressions (neutral, attentive,
  happy, excited, curious, confused, thinking, surprised, proud, encouraging,
  concerned, focused, celebrating, disappointed, teaching, reassuring), each
  a tuple of brow / eye / mouth / tilt / lean / gesture plus gaze and optional
  props, so a new expression is data, not drawing code. `CALM_EXPRESSION`
  swaps playful faces for instructional ones. Behavioural states map via
  `STATE_TO_EXPRESSION`/`moodForState`; `state` wins over `mood`, `data-mood`
  carries the resolved expression and `data-gesture` the arm pose.
- `lifey/engine.ts` (pure) resolves cues to reactions with priority, duration
  and one bilingual line; `nextStage()` refuses lower-priority interruptions
  and equal-priority repeats inside `CUE_COOLDOWN_MS`, then lets the reaction
  expire. `lifey/LifeyStage.tsx` owns the single running reaction for the
  whole Academy (`LifeyStageProvider`, `useLifeyCue`), and
  `LifeyCompanion.tsx` shows the contextual line. A direct tap outranks both.
- Cues: entrance and return-after-30-minutes (provider), chapter open and
  close (`AcademyLifeyCues`), level up, streak growth, every graded quiz
  answer (`AssessmentRunner`, `GameZone`), chapter completion and new badges
  (`LessonView`), tap and hover.
- Idle life is CSS (`la-lifey-*`: blink, breath, two hair-sway layers, slow
  float, head tilt/lean transitions, gesture rotations, prop loops), all off
  under `prefers-reduced-motion`; gaze tracks the pointer (clamped, skipped
  under reduced motion). The hero character is a real button: `.lah-guide`
  restores `pointer-events: auto` and `.lah-hero-actors` is no longer
  `aria-hidden` (before, the mascot could not be tapped or read).
- Lifey renders only in Academy (learning) routes. Verified: `tsc --noEmit`,
  `npm test` (39 files / 524 tests), `npm run build`, preview at 1265/390 px
  (idle animations, tap → excited, cooldown repeat ignored, return to base,
  quiz correct → excited with its line, zero overflow) and `/emergency` with
  zero Lifey elements and its press-and-hold SOS. NOT verified: physical
  devices, iOS Safari, screen-reader traversal. No raster or 3D assets were
  introduced, per the no-stock-art rule.
## Academy reference layout (2026-12-23, `lifeline-academy-ui`)

- The Academy, Lesson and Emergency views now follow the supplied reference
  composites in `design/reference/` (B canonical, A secondary). The shell
  (`AcademyShell.tsx`) puts the brand block in the sidebar and the reference top
  row in the content column: learner chip (avatar, name, "Level N · title",
  crown), streak chip, gems chip (with the earn-rules dialog), bell, language
  switch and SOS. Below 1440 px the sidebar becomes a 76 px icon rail; below
  1024 px it is replaced by the existing bottom bar and More sheet.
- `Dashboard.tsx` renders the reference grid: hero art (`HomeArt.tsx`:
  `CastleSkyline`, `BotCompanion`) with the welcome bubble, the progress ring
  panel, the level card, the five-node learning journey, the daily quest with
  the chibi, the six achievement hexes, the four learning-mode tiles and the
  level-up rewards. The journey nodes are the five real `ACADEMY_STAGES`, with
  their real completion percentage; a node is `locked` only when the stage's
  first unit is really gated by the existing 60% `unitIsUnlocked` rule. Nothing
  in the grid is a fixture: a new learner sees 0%, 0/64 chapters and 0 XP. The
  ranking laurel from the reference is replaced with "Keep learning. Every
  lesson counts." because the app has no ranking data (§9). GameZone, the
  weekly challenge, the week strip, revision, the final exam and the goal
  picker stay below the reference grid so no existing feature was removed.
- The reference lesson chrome (`LessonView.tsx`) is a bar (back pill, title,
  chapter progress, previous/next, bookmark), a three-column stage (five tabs
  that jump to the real parts, the topic `MedicalArt` plate, "About this
  lesson" with a real takeaway in "Did You Know?"), and a pulse footer. The
  fourteen parts, terms, sources and assessment are unchanged below it; under
  1100 px the tabs become a horizontal scroll row.
- The Academy Emergency view (`?view=emergency`, `EmergencyView.tsx`) is the
  reference SOS panel with the §9 overrides: the SOS control is a `tel:112`
  link shown first (plus 108 for an ambulance), each of the four rows opens
  real first-aid steps with "Call 112" at the top, "Your Location" asks for
  geolocation only on tap and displays it without sending it, and the footer
  says "Stay calm. Call 112 now." The real Emergency Mode hub at `/emergency`
  is untouched: it keeps `.ll-em` styling, its press-and-hold SOS and the
  automatic-alert workflow.
- `scripts/check-academy-responsive.mjs` now checks the reference panels,
  journey nodes, hexes, mode tiles, the lesson stage/tabs/14 parts and the
  Academy Emergency view at 1672/1440/768/390/360 px, plus `/emergency`
  unchanged at 360 px. It runs with the dev server on 8080 or
  `ACADEMY_BASE_URL`, and uses `CHROME_PATH` when set. Verified here:
  `npx tsc --noEmit`, `npm test` (38 files / 511 tests) and that script with
  the bundled Chromium against port 3000 — zero overflow, zero page errors,
  all panels present, SOS at y≈212 at 360x640, no "help is on the way" copy.
  NOT verified: signed-in learner name/server save, a physical phone, Safari,
  screen-reader traversal, clinical or fluent-Hindi review. `scripts/check-academy.mjs`
  still targets the previous dashboard selectors (`.la-welcome`, `.la-hud-pill`,
  `.la-map`) and was not run here; update it before relying on it.
