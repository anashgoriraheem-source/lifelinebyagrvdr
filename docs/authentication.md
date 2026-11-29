# Authentication and account security

Lifeline uses **Supabase Auth** (GoTrue) through `@supabase/supabase-js`. There is
no bespoke password store and no editor-side auth broker. The browser talks to
the project's own auth service; server functions verify the bearer token with
`supabase.auth.getClaims()` before reading or writing private rows.

Relevant files:

| Concern | File |
| --- | --- |
| Sign-in, registration, recovery, resend | `src/components/SignInPanel.tsx` |
| OAuth/email callback | `src/routes/auth.callback.tsx` |
| Provider capability probe | `src/routes/api/auth/config.ts` |
| Error → guidance mapping | `src/lib/authErrors.ts`, `src/lib/authFailureCopy.ts` |
| Safe `next` handling | `src/lib/authRedirect.ts` |
| Session → app state | `src/components/AccountSync.tsx` |
| Account page and verification banner | `src/routes/account.tsx` |
| Server-side token verification | `src/integrations/supabase/auth-middleware.ts`, `src/lib/serverAuth.server.ts` |

## Google sign-in

Google is offered only when the auth service reports it enabled. The probe reads
`/auth/v1/settings` on the server and returns booleans; it never returns a key.
If Google is not enabled, the button is disabled and the panel says so instead
of starting a flow that cannot finish.

To enable it (manual configuration — no credentials ship in this repository):

1. **Google Cloud Console → APIs & Services → OAuth consent screen**
   - User type: External (or Internal for a Workspace-only app).
   - Scopes: `openid`, `email`, `profile`. Nothing else is requested.
   - Add the production domain and privacy-policy URL.
2. **Credentials → Create credentials → OAuth client ID → Web application**
   - Authorised redirect URI:
     `https://<PROJECT_REF>.supabase.co/auth/v1/callback`
   - This is the Supabase callback, **not** the app route. The app route
     (`/auth/callback`) is where Supabase sends the browser afterwards.
3. **Supabase Dashboard → Authentication → Providers → Google**
   - Enable the provider and paste the client ID and client secret.
4. **Supabase Dashboard → Authentication → URL Configuration**
   - Site URL: the production origin, e.g. `https://app.example.com`.
   - Redirect URLs: add every origin that may finish a sign-in:
     - `https://app.example.com/auth/callback`
     - `http://localhost:8080/auth/callback` (dev server default)
     - `http://localhost:3000/auth/callback` (Base44 sandbox)
     - `http://localhost:5180/auth/callback` (ad-hoc verification server)
5. **Verify**: open `/account`. `GET /api/auth/config` must report
   `"google": true`. The Google button becomes enabled. A cancelled consent
   screen, a provider error and a callback without a session each end on a
   stated next step, not a spinner.

No app environment variable is needed for Google. The publishable key
(`VITE_SUPABASE_PUBLISHABLE_KEY`) is public by design; the service-role key must
never be placed in `VITE_*` variables or client code.

### What is and is not verified here

- The OAuth code path, capability probe, callback exchange, error mapping and
  route protection are implemented and typechecked.
- **No Google OAuth credentials exist in this workspace.** The local GoTrue
  settings report `google: false`, so the button is disabled and no real Google
  round-trip has been performed. Do not describe Google sign-in as tested until
  steps 1–4 are completed and a real account signs in.

## Email registration and verification

- Registration calls `supabase.auth.signUp` with
  `emailRedirectTo=<origin>/auth/callback?next=<safe path>`.
- If the project requires confirmation, no session is returned: the panel shows
  the verify screen with **Resend confirmation email**.
- The callback exchanges the PKCE code for a session and then follows the safe
  `next` path (`src/lib/authRedirect.ts` only accepts internal paths).
- Expired or already-used links are classified as `link-expired` and offer a new
  recovery link instead of a dead end.
- A signed-in account whose email is not confirmed sees an **Email not verified**
  banner on `/account` with a working resend button. Confirmed accounts show
  **Email verified**. Google accounts arrive with a provider-verified email and
  are not sent a second verification email.
- Password recovery uses `resetPasswordForEmail` → `/account` → the recovery form
  (`PASSWORD_RECOVERY` event or `type=recovery` in the hash).

### Production email configuration (manual)

1. **Supabase Dashboard → Authentication → Email**
   - Enable **Confirm email** for production.
   - Configure custom SMTP (host, port, user, password, sender). The built-in
     SMTP is rate-limited and not suitable for production.
2. Add the production `/auth/callback` URL to the redirect allow list (above).
3. Optionally customise the confirmation and recovery templates; keep the
   `{{ .ConfirmationURL }}` variable so the redirect survives.

### Local sandbox limitation

The Base44 sandbox runs GoTrue with `mailer_autoconfirm` enabled and no SMTP
(`.env.base44-defaults`). Consequences, which the UI states rather than hides:

- Sign-up auto-confirms, so the "check your email" path cannot be reached there.
- Password-recovery and confirmation emails are **not delivered**.
- Therefore email verification and recovery are implemented but **not verified
  end to end** in this environment. They require the SMTP configuration above.

## Session and account security

- Server functions require `Authorization: Bearer <access token>`; the token is
  verified with the auth service, and the user id comes from the verified claims,
  never from the request body.
- Private tables use owner-only RLS (`auth.uid() = user_id` / `id`). See
  `supabase/migrations/`.
- Account deletion calls `clear_my_safety_data()` and then
  `auth.admin.deleteUser()` with the server-only service role. If the second step
  fails, the error says the data was deleted but the account was not.
- Sign-out clears the local session; `AccountSync` resets account-derived state
  and stops location tracking.
- Auth errors are mapped to actionable copy; the provider's raw message is kept
  behind a disclosure and is never presented as a success.

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Google button disabled | Provider not enabled, or `/api/auth/config` cannot reach Auth | Enable Google in Supabase; check `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY` on the server |
| `redirect_uri_mismatch` from Google | Redirect URI is not the Supabase callback | Add `https://<ref>.supabase.co/auth/v1/callback` exactly |
| Callback returns to `/account` with no session | App origin missing from Supabase redirect allow list | Add `<origin>/auth/callback` |
| "Email not confirmed" on sign-in | Confirmation required and the link was not opened | Use the resend button; check SMTP |
| Recovery email never arrives | No custom SMTP (sandbox) | Configure SMTP; the sandbox cannot deliver mail |
| `Unauthorized: Invalid token` | Expired session or wrong project keys | Sign in again; verify the publishable key matches the project |
