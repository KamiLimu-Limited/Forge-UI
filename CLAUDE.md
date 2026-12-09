# Forge Frontend — Claude Code Instructions

You are working on the frontend repository for Forge, the mentorship management system for KamiLimu — a structured eight-month mentorship programme for undergraduate students in Kenya. Read README.md for full project context before generating anything.

Other AI agents working in this repo have their own config files — see AGENTS.md. Do not duplicate or conflict with work done by other agents. The rules in this file, CONVECTIONS.md, and CONTRIBUTING.md apply to all of them equally.

---

## The Stack

- Next.js 15 (App Router) with React 19 and TypeScript (strict mode)
- Tailwind CSS 3 for styling
- Storybook 8 with the `@storybook/nextjs` framework
- CSS custom properties in `src/styles/global.css` for all design tokens

---

## What Is Already Built

The following are complete and must not be rebuilt or duplicated.

### Foundation
- `src/app/layout.tsx` — Root layout. Imports `global.css`, sets metadata, loads the fonts from `src/app/fonts.ts` (next/font exposes `--font-mono` and `--font-sans`) and mounts `<Providers>` (`src/app/providers.tsx`, which mounts `<AuthProvider>` and `<ToastProvider>`). A small script in `<head>` applies the saved theme before first paint.
- `src/styles/global.css` — Design tokens and base styles. Body default font is Hind Guntur (`font-sans`) at 15px; headings use JetBrains Mono (`font-mono`).
- `src/lib/api.ts` — The only API client. Exports `api` (typed namespaces: `api.auth.*`, `api.users.*`) and `tokenStore` (JWT read/write/clear). Handles automatic token refresh on 401. Never add a `fetch()` call anywhere else.
- `src/types/auth.ts` — All type definitions for the auth and user domain: `UserRole`, `AccountState`, `UserProfileResponse`, `TokenResponse`, `ApiError`, and all request/response shapes. Add new API types to `src/types/` in their own file as new domains are built.

### Auth Infrastructure
- `src/hooks/useAuth.ts` — Auth context and hook. Exports `<AuthProvider>` (mounted in `src/app/providers.tsx`) and `useAuth()` which returns `{ user, isAuthenticated, isLoading, error, login, logout, clearError }`. Do not create another auth state mechanism.
- `src/components/layout/guards.tsx` — `<RequireAuth>`, `<RedirectIfAuthed>`, `<RequireRole>` and `<RequireAdmin>` client guards. Use them in route layouts and pages.
- `src/components/layout/AppShell.tsx` — Role-aware shell for signed-in routes. Nav links per role live in `src/components/layout/navConfig.ts`.
- `src/lib/roles.ts` — `ROLE_LABELS`, `roleLabel()`, `ALL_ROLES` (the pickers), `hasRole()`, `ADMIN_ROLES`, `isProgramLead()` and `homeFor()`. Use these wherever a role is shown or checked.

### Auth Pages
All four auth screens are complete. Do not rebuild them. Their form logic lives in hooks in `src/hooks/`.
- `src/views/Login.tsx` — Single-step sign in (email and password). Logic in `useLoginForm`.
- `src/views/Activate.tsx` — Account activation. Reads `?token=` from the URL, sets a password, signs the user in. Logic in `useActivateAccount`.
- `src/views/ForgotPassword.tsx` — Requests a password reset email. Logic in `useRequestPasswordReset`.
- `src/views/ResetPassword.tsx` — Completes a reset. Reads `?token=` from the URL. Logic in `useResetPassword`.
- `src/views/admin/Users.tsx` — Admin user list with search, role and account filters, pending invitations (resend, revoke), reactivate, and the invite form.

### System Admin screens
Every admin route is built. `src/app/admin/layout.tsx` wraps them in `<RequireAdmin>`, `<ActiveCohortProvider>` and `<AdminShell>`. Each `page.tsx` renders a screen from `src/views/admin/`.

| Route | Screen | Design |
| --- | --- | --- |
| `/admin` | `views/admin/Overview.tsx` | SA-Home |
| `/admin/cohorts` | `views/admin/cohorts/Cohorts.tsx` | SA-Cohorts |
| `/admin/cohorts/new` | `views/admin/cohorts/CreateCohort.tsx` | SA-CreateCohort |
| `/admin/cohorts/[cohortId]/archive-import` | `views/admin/cohorts/ArchiveImport.tsx` | SA-ArchiveImport |
| `/admin/settings` | `views/admin/cohorts/CohortSettings.tsx` | SA-CohortSettings |
| `/admin/sessions` | `views/admin/sessions/Calendar.tsx` | SA-Calendar |
| `/admin/sessions/new` | `views/admin/sessions/CreateSession.tsx` | SA-CreateSession |
| `/admin/sessions/[sessionId]` | `views/admin/sessions/EditSession.tsx` | SA-EditSession, SA-CancelSession |
| `/admin/sessions/[sessionId]/attendance` | `views/admin/sessions/SessionAttendance.tsx` | SA-SessionAttendance |
| `/admin/attendance-queue` | `views/admin/queues/OverrideQueue.tsx` | SA-OverrideQueue |
| `/admin/extra-activities` | `views/admin/queues/ExtraActivities.tsx` | SA-ExtraReview |
| `/admin/users` | `views/admin/Users.tsx` | SA-Users |
| `/admin/users/[userId]` | `views/admin/UserDetail.tsx` | SA-UserDetail |
| `/admin/users/import` | `views/admin/UserImport.tsx` | SA-CSVImport |
| `/admin/ict-tracks` | `views/admin/cohorts/IctTracks.tsx` | SA-ICTTracks |
| `/admin/assignments` | `views/admin/assignments/MentorGroups.tsx` | SA-MentorAssignments |
| `/admin/assignments/ict` | `views/admin/assignments/AssignIct.tsx` | SA-AssignICT |
| `/admin/assignments/professional` | `views/admin/assignments/AssignPro.tsx` | SA-AssignPro |
| `/admin/rosters/professional-mentors` | `views/admin/rosters/ProMentors.tsx` | SA-ProMentors |
| `/admin/rosters/consultants` | `views/admin/rosters/Consultants.tsx` | SA-Consultants |
| `/admin/audit-trail` | `views/admin/AuditTrail.tsx` | SA-AuditTrail |
| `/admin/group-meetings` | `views/deliveryLead/GroupMeetings.tsx` | SA-GroupMeetings |
| `/admin/messages` | `views/admin/messages/Messages.tsx` | SA-Broadcast |
| `/admin/email-delivery` | `views/admin/integrations/EmailDelivery.tsx` | SA-FailedEmails |
| `/admin/google-sync` | `views/admin/integrations/GoogleSyncScreen.tsx` | SA-GoogleSync |
| `/admin/sessions/[sessionId]/meet` | `views/admin/integrations/MeetUnmatched.tsx` | SA-MeetUnmatched (opened from Session attendance) |

The System Admin nav is `ADMIN_NAV_GROUPS` in `navConfig.ts`, in SA-Broadcast's order, with a "Messages and integrations" group.

### Program Lead screens
The Program Lead (`program_lead`) has every System Admin permission plus graduating a cohort. They use `/admin` and the `AdminShell`, which shows `PROGRAM_LEAD_NAV_GROUPS` (Overview, Graduation, the System Admin screens, and an Oversight group) when `isProgramLead(user)`. Graduation uses `/cohorts/{id}/graduation/preview` before it is confirmed and `/cohorts/{id}/graduation` after. Confirming re-checks the password with `POST /auth/confirm-password` and sends the token as `X-Confirmation-Token`; corrections, closing and the reveal order save through their own routes.

| Route | Screen | Design |
| --- | --- | --- |
| `/admin` | `views/programLead/ProgramLeadHome.tsx` for the Program Lead (`views/admin/AdminHome.tsx` picks) | PL-Home |
| `/admin/graduation` | `views/programLead/Graduation.tsx`: the preview, or the record once the cohort is completed | PL-Graduation, PL-ConfirmGraduation, PL-Graduated, PL-CloseCohort |
| `/admin/graduation/reveal-order` | `views/programLead/RevealOrder.tsx` (Program Lead only) | PL-RevealOrder |
| `/admin/graduation/correction` | `views/programLead/Correction.tsx` (Program Lead only) | PL-Correction |
| `/admin/trends` | `views/committee/Trends.tsx` | COM-Trends |
| `/admin/cross-cohort` | `views/committee/CrossCohort.tsx` | COM-CrossCohort |
| `/admin/leaderboards` | `views/committee/CommitteeLeaderboards.tsx` | COM-Leaderboards |
| `/graduation/[cohortId]` | `views/graduation/Sequence.tsx`, full screen with no shell, for projecting | Seq-1-Opening to Seq-5-Closing |

The sequence plays from `GET /cohorts/{id}/graduation/sequence` (Program Lead only). Before graduation is confirmed, or for anyone else, it plays in a labelled rehearsal mode from the preview. Motion runs only under `motion-safe:` (the `seq-*` animations in `tailwind.config.ts`), and its type uses the `text-seq-*` tokens, which grow with the screen.

### Committee, Program Delivery Lead and professional mentor screens
These live under `/dashboard` in the `AppShell`. Their links are in `NAV_BY_ROLE`, and `/dashboard` shows each role's home through the active view. The committee screens read their cohort with `useOversightCohort()`, so the same screens work in the admin shell (the Program Lead's Oversight pages) and on `/dashboard`. The committee is read only: no status labels such as on track, warning or at risk ever appear.

| Route | Screen | Who | Design |
| --- | --- | --- | --- |
| `/dashboard` | `views/committee/CommitteeOverview.tsx` | Committee | COM-Overview |
| `/dashboard/committee/trends` | `views/committee/Trends.tsx` | Committee | COM-Trends |
| `/dashboard/committee/cross-cohort` | `views/committee/CrossCohort.tsx` | Committee | COM-CrossCohort |
| `/dashboard/committee/leaderboards` | `views/committee/CommitteeLeaderboards.tsx` | Committee | COM-Leaderboards |
| `/dashboard/tasks` | `views/deliveryLead/PeerTasks.tsx` | Program Delivery Lead | COM-Tasks |
| `/dashboard/tasks/new`, `/dashboard/tasks/[sessionId]` | `views/deliveryLead/PeerTaskForm.tsx` | Program Delivery Lead | COM-TaskForm |
| `/dashboard/group-meetings` | `views/deliveryLead/GroupMeetings.tsx` | Program Delivery Lead | SA-GroupMeetings |
| `/dashboard` | `views/proMentor/ProSessions.tsx` | Professional mentor | PRO-Sessions |
| `/dashboard/mentor/feedback` | `views/proMentor/ProFeedback.tsx` (reads `?session=`) | Professional mentor | PRO-Feedback |
| `/dashboard/mentor/resources` | `views/proMentor/ProResources.tsx` | Professional mentor | PRO-Resources |

The Program Delivery Lead (`program_delivery_lead`) is a committee member who creates and edits peer mentorship tasks. Their nav group shows only to holders. A task is a `peer_mentorship` session whose `ends_at` is its deadline.

### Sign-in and error states
- `src/lib/authErrors.ts` tells the dead-link and suspended-account answers apart by their message text (the API has no codes for them yet).
- `/activate` checks the token on load with `GET /auth/invitations/{token}` and shows `views/InviteExpiredScreen.tsx` for an expired, used or invalid invitation. `/reset-password` shows `views/ResetExpiredScreen.tsx` for a dead reset link. `views/LoginScreen.tsx` shows the suspended message (SignInSuspended).
- `src/app/not-found.tsx` renders `views/NotFound.tsx` (NotFound).
- `<RequireRole roles area>` in `guards.tsx` shows `views/NoAccessScreen.tsx` (NoAccess) to anyone without the role, with a way to their own home. `RequireAdmin` uses it and lets the Program Lead in. Use `RequireRole` for every role-guarded area.

### Mentee, peer mentor, ICT peer mentor and alumni screens
Every `/dashboard` route is built. `src/app/dashboard/layout.tsx` wraps them in `<RequireAuth>`, `<ActiveViewProvider>` and `<AppShell>`. Each `page.tsx` renders a screen from `src/views/`. Screens are a props-only `XScreen` plus a client wrapper that calls the hook. Paths live in `lib/menteeRoutes.ts`, `lib/peerMentorRoutes.ts` and `lib/alumniRoutes.ts`.

| Route | Screen | Who |
| --- | --- | --- |
| `/` | `views/Login.tsx` | Sign in, the same screen as `/login` |
| `/dashboard` | `views/DashboardHome.tsx`: mentee `views/mentee/Home.tsx`, 1:1 peer mentor `views/peerMentor/MyMentees.tsx`, ICT peer mentor `views/ictPeerMentor/MyTrack.tsx`, alumni `views/alumni/AlumniHome.tsx` | The active view's role |
| `/dashboard/progress` | `views/mentee/Progress.tsx` | Mentee |
| `/dashboard/sessions` | `views/mentee/Sessions.tsx` | Mentee, peer mentors |
| `/dashboard/sessions/history` | `views/mentee/History.tsx` | Mentee, peer mentors |
| `/dashboard/sessions/[sessionId]` | `views/mentee/SessionDetail.tsx` | Mentee, peer mentors |
| `/dashboard/sessions/[sessionId]/attendance` | `views/mentee/Attendance.tsx` | Mentee, peer mentors |
| `/dashboard/sessions/[sessionId]/notes` | `views/mentee/Notes.tsx` | Mentee, peer mentors |
| `/dashboard/sessions/[sessionId]/extension` | `views/mentee/Extension.tsx` | Mentee, peer mentors |
| `/dashboard/activities` | `views/mentee/Activities.tsx` | Mentee, peer mentors |
| `/dashboard/activities/new/[kind]` | `views/mentee/ActivityFormScreen.tsx` | Mentee, peer mentors |
| `/dashboard/activities/[activityId]/update` | `views/mentee/UpdateApplication.tsx` | Mentee, peer mentors |
| `/dashboard/objectives` | `views/mentee/Objectives.tsx` | Mentee, peer mentors |
| `/dashboard/leaderboard` | `views/mentee/Leaderboard.tsx` | Mentee |
| `/dashboard/choose-track` | `views/mentee/ChooseTrack.tsx` | Mentee |
| `/dashboard/result` | `views/mentee/GraduationResult.tsx`, also Home once the cohort's result is final | Mentee, alumni |
| `/dashboard/profile` | `views/mentee/Profile.tsx` | Mentee |
| `/dashboard/notifications` | `views/mentee/Notifications.tsx` | Everyone on `/dashboard` |
| `/dashboard/mentees/[menteeId]` | `views/peerMentor/MenteeDetail.tsx` | 1:1 peer mentor |
| `/dashboard/group-meeting` | `views/peerMentor/GroupMeeting.tsx` | 1:1 peer mentor |
| `/dashboard/group-feedback/[sessionId]` | `views/peerMentor/GroupFeedback.tsx` | 1:1 peer mentor |
| `/dashboard/facilitator` | `views/peerMentor/Facilitator.tsx` | 1:1 peer mentor |
| `/dashboard/facilitator/[sessionId]` | `views/peerMentor/SessionRatings.tsx` | 1:1 peer mentor |
| `/dashboard/leaderboards` | `views/peerMentor/PeerLeaderboard.tsx` | Peer mentors |
| `/dashboard/track/sessions` | `views/ictPeerMentor/TrackSessions.tsx` | ICT peer mentor |
| `/dashboard/alumni` | `views/alumni/AlumniHome.tsx` | Alumni |
| `/dashboard/alumni/history` | `views/alumni/AlumniHistory.tsx` | Alumni |

### Dashboard infrastructure
- `src/hooks/useActiveView.ts` — `<ActiveViewProvider>` builds one view per cohort the user holds a role in (newest first) and saves the one picked in "Switch view" on the account (`PUT /users/me/active-cohort`), with `localStorage` under `kamilimu_active_view` as the fallback. Cohort names come from `GET /users/me/cohorts`. `useActiveView()` returns `{ contexts, active, canSwitch, setActiveKey, role, cohortId }`. Every `/dashboard` screen loads `cohortId` and picks its screens from `role`, and the shell's nav reads the same value (`hooks/useShellNav.ts`). When someone holds alumni and mentee in one cohort, alumni wins. Never keep a second "current view" anywhere else.
- `src/hooks/useParticipantRole.ts` — the active view as a participant: `{ role, cohortId, peerCohortId }`. Peer mentors use the mentee screens and routes and save like mentees.

### Admin infrastructure
- `src/hooks/useActiveCohort.ts` — `<ActiveCohortProvider>` loads `GET /cohorts`, defaults to the newest cohort with status `active` (or the newest cohort), and remembers the choice in `localStorage` under `kamilimu_active_cohort`. `useActiveCohort()` returns `{ cohorts, cohort, cohortId, isLoading, error, setCohortId, refresh }`. Every cohort-scoped screen reads `cohortId` from it and shows `<NoCohortNotice>` when there is none. Never keep a second "current cohort" anywhere else.
- `src/hooks/useApiQuery.ts` and `src/hooks/useAsyncAction.ts` — the loading and error plumbing for reads and writes. Build new data hooks on them.
- `src/hooks/useToast.ts` — `useToast().showToast(message, 'success' | 'error' | 'info')`. Every write gives feedback with a toast or an inline message.
- `src/hooks/useTheme.ts` and `<ThemeToggle>` — light, dark or device theme, saved under `kamilimu_theme`. Dark tokens in `global.css` apply from the device setting unless `<html data-theme>` says otherwise, and Tailwind's `dark:` variant follows the same rule.
- `src/lib/labels.ts` — plain labels for every API enum (attendance `attended` is "Present", and so on). `src/lib/format.ts` — dates like "Thu 27 Aug" and times like "5:30 PM". Use these instead of formatting by hand.
- `src/lib/api.ts` — `fetchAllPages()` walks a paginated list (the API caps `page_size` at 100). `ApiError.message` is the API's readable `detail`; show it as is.

### API gaps
Where a design needs a route or field the API doesn't have:
- build that part exactly as designed but disabled, with the hint "Not available yet",
- never pretend a save worked,
- log it in `docs/api-gaps.md` (screen, what's missing, the route or field it needs, what the UI does now, and where).
When the backend closes a gap, switch the UI on and remove its row.

### UI Components
Check `src/components/README.md` for the complete up-to-date list of every component in `src/components/ui/`, `src/components/forge/`, and `src/components/layout/`. Always check this file before building anything new.

---

## Before Generating Anything

Run through this checklist mentally before writing a single line:

1. Does the component already exist in `src/components/`? Check `src/components/README.md` first.
2. Is there a backend API endpoint for this feature? Check `http://localhost:8000/api/v1/docs`.
3. Are you using design tokens from `src/styles/global.css` and not hardcoding values?
4. Have you handled loading, empty, and error states — not just the happy path?

---

## Component Rules

### Where Things Live

```
src/components/ui/      Generic reusable components with no Forge domain knowledge
                        Examples: Button, Badge, Card, Input, Modal, Spinner, Avatar

src/components/forge/   Forge domain components built from ui/ components
                        Examples: SessionRow, AttendanceToggle, GraduationStatus, TrackBadge

src/components/layout/  Structural shell components
                        Examples: Sidebar, TopBar, PageWrapper

src/hooks/              All custom React hooks — business logic lives here, not in components

src/lib/api.ts          The only place API calls are made — never use fetch() elsewhere

src/types/              TypeScript type definitions for all API response shapes

src/app/                Next.js App Router: one folder per route (page.tsx, layout.tsx)

src/views/              The screen component each route renders
```

### Component Structure

Every component must follow this pattern:

```typescript
// 1. Props interface above the component
interface ComponentNameProps {
  // typed props
}

// 2. Named export (not default export; only page.tsx and layout.tsx use default exports)
export function ComponentName({ prop1, prop2 }: ComponentNameProps) {
  // 3. Hooks called at the top
  // 4. Render logic — no fetch calls, no business logic
}
```

### Required for Every Component

- A TypeScript props interface
- Handling for loading, empty, error, and success states
- A `.stories.tsx` file alongside it in the same folder
- Mobile-first responsive design (375px before 1280px)
- Dark mode support using the tokens from global.css

---

## Styling Rules

**Never hardcode a hex value:**
```typescript
// WRONG
style={{ color: '#00aebb' }}
className="text-[#00aebb]"

// CORRECT
className="text-teal-500"
```

**Never hardcode a pixel spacing value:**
```typescript
// WRONG
style={{ gap: '16px' }}

// CORRECT
className="gap-4"
```

**Always mobile first:**
```typescript
// WRONG
className="flex-row md:flex-col"

// CORRECT
className="flex-col md:flex-row"
```

### KamiLimu Brand Colours

The brand uses two primary colours throughout the UI:

- Teal `#00aebb` — the KamiLimu signature colour, from the logo. All primary actions, buttons, links, active states.
- Black `#050505` — primary text and strong UI elements
- Ivory `#f8f9f0` — light mode page backgrounds and surfaces
- Auburn `#ac3931` — danger and at-risk states
- Gamboge (amber) `#ffad01` — the logo's second brand colour. Warning states, the Personal Development pillar and the graduation sequence
- Cal Poly Green `#214e34` — success and on-track states
- Indigo `#1b4864` — informational and secondary states

All of these are defined as tokens in global.css. Use the token names, not the hex values.

### KamiLimu logo

The files are in `public/logos/`. Render the logo only through `KamiLimuLogo` (`src/components/layout/KamiLimuLogo.tsx`). It shows `kamilimu-logo.svg` (full colour) in light mode and `kamilimu-logo-white.svg` in dark mode, or always the white file with `tone="light"`.

- The full logo (the KL mark beside "KamiLimu" over "Limited", about 4.3:1) is the only logo in the app: sign in, activation and password screens (`AuthLayout`), the `AppShell` and `AdminShell` header (`Brand`, linking home with the label "KamiLimu home") and the graduation sequence (`tone="light"`).
- The KL mark on its own is only for the favicon and the Apple touch icon. Do not use it in the UI.
- Light surfaces use the full colour files and dark surfaces use the white ones. The black files from the logo pack are not used.
- Alt text for every logo image is "KamiLimu". The product name in copy and page titles is "KamiLimu". Never show "Forge" anywhere a user can see.
- The SVGs render through `next/image` with `unoptimized`. Do not turn on `dangerouslyAllowSVG`.
- `favicon.png` (48px, transparent), `favicon.svg` (turns white in dark browser tabs) and `apple-touch-icon.png` (180px, on ivory) are made from the KL mark.

**Amber is never text on a light surface.** `#ffad01` is under 2:1 on white or ivory. Use it as a fill, dot, bar or border, as text on a dark surface, or under black text. Warning text uses `text-warning-text` (`#7c4e00` in light mode).

### KamiLimu Brand Fonts

- JetBrains Mono — headings, page titles, card titles, buttons and numbers
- Hind Guntur — body text, labels, table cells, hints and descriptions

JetBrains Mono is loaded with `next/font/google` and Hind Guntur with `next/font/local`, both in `src/app/fonts.ts`. Use `font-mono` for JetBrains Mono and `font-sans` for Hind Guntur in Tailwind classes.

- The Hind Guntur files (Latin `.woff2`, weights 400, 500, 600 and 700, plus `OFL.txt`) live in `src/assets/fonts/hind-guntur/`. Load a new weight by adding its file to the `src` array in `fonts.ts`.
- Hind Guntur has more empty space under the baseline than above the capitals, so text sits high in its line box. `fonts.ts` sets `ascent-override: 128.35%`, `descent-override: 60.45%` and `line-gap-override: 0%` to centre the capitals. Keep those overrides, and do not add padding or position nudges to centre text.
- Storybook only finds the local font files through `staticDirs` in `.storybook/main.ts`: `{ from: '../src/assets/fonts', to: 'src/assets/fonts' }`. If Hind Guntur 404s or falls back to a system font in Storybook, check that entry first.

---

## Routing

- Routes live in `src/app/`. Each route folder has a `page.tsx` that only renders a screen from `src/views/`. Shared wrappers (guards, `AppShell`) go in that route's `layout.tsx`.
- Do not create `src/pages/`. Next.js treats it as the Pages Router.
- The auth screens sit in the `(auth)` route group. `/dashboard` uses `RequireAuth`, `ActiveViewProvider` and `AppShell`, with `RequireRole` layouts on the role areas (`committee`, `tasks`, `group-meetings`, `mentor`, `result`); everything under `/admin` uses `RequireAdmin`, `ActiveCohortProvider` and `AdminShell`. `/graduation/[cohortId]` has no shell.
- A screen that reads `useSearchParams()` must be wrapped in `<Suspense>` in its `page.tsx`, or the static build fails.
- Navigate with `useRouter`, `usePathname` and `useSearchParams` from `next/navigation`, and link with `next/link`. Never use a plain `<a href>` for an internal link.
- Auth tokens are in `localStorage`, so auth is client-side only. Do not move it to cookies or middleware.
- Add `'use client'` at the top of any file that uses hooks, state, effects, browser APIs or event handlers. Files without it are server components.
- Default exports are only allowed in `page.tsx`, `layout.tsx` and `not-found.tsx`, because Next.js requires them. Everything else uses named exports.
- The API base URL comes only from `process.env.NEXT_PUBLIC_API_BASE_URL`, read in one place: `src/lib/config.ts` exports `API_BASE_URL`. Never read the variable or write an API address anywhere else in `src/`. Only `NEXT_PUBLIC_` variables reach the browser, so never put database details or secrets in one. See "API environments" below.

---

## Design rules

**Copy**
- Sentence case everywhere. No uppercase labels and no letter-spaced captions.
- No "Step 01" counters, taglines, marketing lines, decorative grids or gradients.
- Plain language a student understands. No em dashes in UI copy. No trailing full stops in titles.
- No emoji or unicode symbols as icons. Use `<Icon>` (inline SVG, `aria-hidden`) next to visible text, or give the control an `aria-label`.

**Type**
- Body text is `font-sans` (Hind Guntur) at 15px (`text-body`).
- `font-mono` (JetBrains Mono) at weight 600 for headings, page titles, card titles, buttons and numbers.
- Sizes: `text-caption` 13px (hints, chips, badges), `text-small` 14px (labels, table text), `text-body` 15px, `text-card-title` 17px, `text-page-mobile` 22px and `text-page` 28px (page titles), `text-subtitle` 24px (auth card title), `text-stat` 32px. Nothing goes below 12px (`text-tab` is for the bottom tab bar only).

**Sizing and colour**
- Anything tappable is at least 44px (`h-control`). Small 36px controls stretch their hit area with a `::before` layer.
- Radius: `rounded-md` (8px) for nav items and small buttons, `rounded-control` (10px) for buttons and inputs, `rounded-lg` (12px) for cards, `rounded-xl` (16px) for the auth card and dialogs.
- Cards use `shadow-card`. Text on teal is black (`text-text-on-primary`); never white.
- Selected states use `bg-accent-bg text-accent-text`, links use `text-link`, disabled controls use `bg-disabled-bg text-disabled-text`. These tokens flip correctly in dark mode.
- Page backgrounds are always `bg-background`. Never use `var(--color-black)` as a background.

---

## API Rules

All API calls go through `src/lib/api.ts`. Never call `fetch()` directly anywhere else.

```typescript
// WRONG
const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/sessions/${id}`)

// CORRECT
import { api } from '@/lib/api'
const session = await api.sessions.getById(id)
```

## API environments

The same code runs against a local Forge API and against the deployed API. The only thing that changes is `NEXT_PUBLIC_API_BASE_URL`.

### How the address is chosen

- `src/lib/config.ts` is the only place that reads the variable. It exports `API_BASE_URL`, with any trailing slash trimmed, and `src/lib/api.ts` imports it from there. Nothing else in `src/` reads the variable or holds an API address.
- **Locally**, the value comes from `.env.local`, which git ignores. If the variable is missing while `next dev` is running, the app falls back to `http://localhost:8000` and logs one console warning.
- **On Vercel**, the value comes from the project settings, not from a file.
- Next.js bakes the value into the client bundle at build time. `next.config.ts` makes `next build` fail with a clear message when the variable is missing, so a build can never silently ship with no API address.
- The frontend never connects to the database, and no `NEXT_PUBLIC_` variable holds database details, because those values end up in the browser.

### Local setup

Start the backend from `~/forge-api`:

```bash
cd ~/forge-api
docker compose up -d db              # Postgres in forge-api-db-1 on localhost:5433
source .venv/bin/activate
alembic upgrade head
forge-cli create-admin               # first time only
uvicorn forge.main:app --reload      # API at http://localhost:8000
```

Then start the frontend:

```bash
echo "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000" > .env.local   # once
npm run dev:api-check                # confirms the API answers on /health
npm run dev                          # http://localhost:3000
```

The dev server must run on port 3000. The local API only allows CORS from `http://localhost:3000`, and its email links point there. `npm run dev` pins the port, so it stops with an error if 3000 is already taken instead of moving to 3001.

With no `RESEND_API_KEY` set, the local API sends no emails. `npm run dev:links` reads the local database and prints the newest invitation link and the newest password reset link, ready to open:

```bash
npm run dev:links                    # newest invitation and newest reset link
npm run dev:links -- ada@example.com # newest invitation for one address
```

To fill the local API with something to look at, add the admin from `forge-cli create-admin` to `.env.local` (git ignores it) and run the seed:

```bash
FORGE_ADMIN_EMAIL=you@example.com          # in .env.local
FORGE_ADMIN_PASSWORD=your-local-password   # in .env.local
npm run dev:seed
```

It signs in through the API and makes sure there is one active cohort ("Local seed cohort") with 8 KamiLimu months and 4 ICT tracks, 6 sessions across the three categories (one in the past, one a draft), and invitations for 3 mentees, a 1:1 peer mentor and an ICT peer mentor at `+seed-...` aliases of the admin's address. Running it again creates nothing new. It refuses to run against anything but a localhost API. Open the invitation links from `npm run dev:links -- <email>` to activate them; invited people only appear on the assignment screens once they have.

It reads `FORGE_DB_CONTAINER` (`forge-api-db-1`), `FORGE_DB_NAME` (`forge`), `FORGE_DB_USER` (`forge`) and `FRONTEND_URL` (`http://localhost:3000`). If the container is not running, it tells you to run `docker compose up -d db` in `~/forge-api`. Both helper scripts are for local use only, and the build does not depend on them.

### Deployed setup (Vercel)

- In the Vercel project, set `NEXT_PUBLIC_API_BASE_URL` under Settings > Environment Variables for **Production** and **Preview**. For now it is `https://dev.api.kamilimu.org`. Later it will be the production API.
- Redeploy after any change to the variable. The value is baked in at build time, so a running deployment keeps the old one.
- The deployed API must list the Vercel domain in its `CORS_ORIGINS`, or the browser blocks every request. The backend team manages this.
- Every preview deployment gets a new URL per branch, and those URLs are not in `CORS_ORIGINS`. Test login on the production alias, unless that preview URL has been added to CORS too.

### Testing the login flows

Run through this list locally with `npm run dev`, and again on the deployed alias after changing anything in auth:

- [ ] **Sign in** with the admin from `forge-cli create-admin`. You land on `/dashboard`.
- [ ] **Wrong password** shows an error, and you stay on `/login`.
- [ ] **Rate limit**: 11 failed sign-in attempts within a minute return a 429 (the API allows 10 per 60 seconds). The form shows the error from the API, and sign in works again after a minute.
- [ ] **Invite and activate**: invite a user from `/admin/users`. Open the link from `npm run dev:links -- <email>`, set a password, and you are signed in.
- [ ] **Reusing a used link**: open the same activation link again. It is rejected with a clear message.
- [ ] **Forgot and reset**: request a reset on `/forgot-password`. Open the link from `npm run dev:links`, set a new password, and sign in with it. The old password no longer works.
- [ ] **Staying signed in**: refresh `/dashboard`, and you are still signed in.
- [ ] **Sign out** returns you to the sign-in page at `/`, and `/dashboard` then redirects to `/login`.

---

## TypeScript Rules

- Strict mode is on — no `any` types, ever
- Use `unknown` if you genuinely do not know the type, then narrow it
- All API response shapes are typed in `src/types/`
- Every hook has typed parameters and a typed return value

---

## State Rules

Business logic lives in hooks. Components only call hooks and render.

```typescript
// WRONG — logic in component
function SessionList() {
  const [data, setData] = useState([])
  useEffect(() => { fetch(...).then(setData) }, [])
}

// CORRECT — logic in hook
function useSessionList(cohortId: string) {
  // all fetch and state logic here
}
function SessionList() {
  const { sessions, isLoading, error } = useSessionList(cohortId)
}
```

---

## What Not to Do

- Do not build a component that already exists in `src/components/`
- Do not call `fetch()` outside `src/lib/api.ts`
- Do not put business logic inside a component
- Do not hardcode any colour, spacing, or font value
- Do not use `any` as a TypeScript type
- Do not build desktop-first and add mobile as an afterthought
- Do not generate a component without a `.stories.tsx` file
- Do not render data without handling loading, empty, and error states