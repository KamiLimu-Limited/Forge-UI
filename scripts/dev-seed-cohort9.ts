// =============================================================================
// Local seed: a real KamiLimu calendar and one mentee's record.
//
//   npm run dev:seed:cohort9
//
// Reads scripts/fixtures/cohort9.json (the Cohort 9 calendar and one mentee's
// attendance, ratings and extra activities, with people's names removed) and,
// through the API, makes sure the local database has:
//   - "Cohort 9 (seed)": active, 8 KamiLimu months, 4 ICT tracks,
//   - its 98 sessions, moved forward in whole weeks so that today falls in
//     KamiLimu month 5 (weekdays stay the same), past ones marked completed,
//   - a mentee at "+seed-c9-mentee" on the admin's address, activated, on the
//     Cloud Engineering track,
//   - that mentee's attendance for every past session they attended, with
//     ratings and feedback. Closed windows are reopened the way a real mentee
//     would: an override request, approved by the admin,
//   - their extra activities dated up to today, left pending for review.
// Sessions the mentee missed are left alone; the API marks them missed once
// their window closes. Two steps go to the local database directly (like
// npm run dev:links): reading the invitation token, and backdating the
// mentee's enrolment to the cohort's first day, which the API can't do.
// Running it again creates nothing new. Local use only.
// =============================================================================

import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import {
  type ApiClient,
  apiClient,
  env,
  fail,
  isoDate,
  seedEmail,
  signIn,
  signInAsLocalAdmin,
} from './seed-api.ts'

interface FixtureAttendance {
  status: 'attended' | 'not_attended'
  quality_rating?: number
  usefulness_rating?: number
  understanding_score?: number
  academic_application_score?: number
  career_application_score?: number
  feedback?: string
}

interface FixtureSession {
  title: string
  description?: string
  pillar: string
  kami_limu_month: number
  date: string
  start: string
  duration_minutes: number
  category: 'thursday' | 'saturday' | 'peer_mentorship'
  session_type: 'core' | 'ict' | 'peer_mentorship'
  mode: 'physical' | 'virtual'
  location?: string
  points: number
  attendance_deadline?: string
  my_attendance?: FixtureAttendance
}

interface FixtureActivity {
  type: 'academic' | 'event' | 'opportunity' | 'consultation'
  title: string
  date: string
  description?: string
  details: Record<string, string>
}

interface Fixture {
  timezone: string
  ict_track: string
  sessions: FixtureSession[]
  activities: FixtureActivity[]
}

interface Cohort {
  id: string
  name: string
  start_date: string
}

interface Session {
  id: string
  title: string
  starts_at: string
  status: string
}

interface User {
  id: string
  email: string
}

interface Invitation {
  email: string
}

interface Enrollment {
  id: string
  ict_track: string | null
  enrolled_at: string
  user: { id: string }
}

interface AttendanceRecord {
  session_id: string
}

interface OverrideRequest {
  id: string
  session_id: string
}

interface AttendanceWindow {
  is_open: boolean
}

interface Activity {
  title: string
}

const COHORT_NAME = 'Cohort 9 (seed)'
const ICT_TRACKS = ['Cloud Engineering', 'Software Engineering', 'Data Science', 'Cybersecurity']
const MENTEE_ALIAS = 'seed-c9-mentee'
const MENTEE_PASSWORD = env.FORGE_SEED_MENTEE_PASSWORD ?? 'Cohort9-seed'
const ACTIVITY_ROUTES: Record<FixtureActivity['type'], string> = {
  academic: 'academic',
  event: 'events',
  opportunity: 'opportunities',
  consultation: 'consultations',
}
const DAY_MS = 24 * 60 * 60 * 1000

const fixture = JSON.parse(readFileSync('scripts/fixtures/cohort9.json', 'utf8')) as Fixture
let admin: ApiClient
let shiftDays = 0

function addDays(date: string, days: number): string {
  return isoDate(new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS))
}

function shifted(date: string): string {
  return addDays(date, shiftDays)
}

function startsAt(session: FixtureSession): string {
  return `${shifted(session.date)}T${session.start}:00${fixture.timezone}`
}

function endsAt(session: FixtureSession): number {
  return Date.parse(startsAt(session)) + session.duration_minutes * 60 * 1000
}

function firstDateOfMonth(month: number): string {
  return fixture.sessions
    .filter((s) => s.kami_limu_month === month)
    .map((s) => s.date)
    .sort()[0]
}

// Whole weeks that put today in the second week of KamiLimu month 5
function shiftForToday(): number {
  const monthFive = Date.parse(`${firstDateOfMonth(5)}T00:00:00Z`)
  const weeks = Math.floor((Date.now() - monthFive) / (7 * DAY_MS)) - 1
  return weeks * 7
}

function monthBoundaries(): { month: number; name: null; start: string; end: string }[] {
  const dates = fixture.sessions.map((s) => s.date).sort()
  const lastDate = dates[dates.length - 1]
  return Array.from({ length: 8 }, (_, i) => {
    const start = firstDateOfMonth(i + 1)
    const end = i < 7 ? addDays(firstDateOfMonth(i + 2), -1) : lastDate
    return { month: i + 1, name: null, start: shifted(start), end: shifted(end) }
  })
}

async function ensureCohort(): Promise<Cohort> {
  const existing = (
    await admin.all<Cohort>(`/cohorts?search=${encodeURIComponent(COHORT_NAME)}`)
  ).find((c) => c.name === COHORT_NAME)
  if (existing) {
    // Keep the shift it was created with, so reruns line up with what's there
    shiftDays = Math.round(
      (Date.parse(`${existing.start_date}T00:00:00Z`) -
        Date.parse(`${firstDateOfMonth(1)}T00:00:00Z`)) /
        DAY_MS
    )
    console.log(`  cohort: "${COHORT_NAME}" already exists`)
    return existing
  }
  shiftDays = shiftForToday()
  const months = monthBoundaries()
  const cohort = await admin.call<Cohort>('POST', '/cohorts', {
    name: COHORT_NAME,
    programme_type: 'undergraduate',
    start_date: months[0].start,
    end_date: months[7].end,
    graduation_threshold: 80,
    status: 'active',
    kami_limu_month_boundaries: months,
    ict_tracks_offered: ICT_TRACKS,
  })
  console.log(`  cohort: created "${COHORT_NAME}" (${months[0].start} to ${months[7].end})`)
  return cohort
}

// Returns the cohort's sessions by title, creating any that are missing
async function ensureSessions(cohortId: string): Promise<Map<string, Session>> {
  const byTitle = new Map(
    (await admin.all<Session>(`/sessions?cohort_id=${cohortId}`)).map((s) => [s.title, s])
  )
  let created = 0
  for (const session of fixture.sessions) {
    if (byTitle.has(session.title)) continue
    const result = await admin.call<Session>('POST', '/sessions', {
      cohort_id: cohortId,
      title: session.title,
      description: session.description,
      kami_limu_month: session.kami_limu_month,
      starts_at: startsAt(session),
      duration_minutes: session.duration_minutes,
      category: session.category,
      session_type: session.session_type,
      track: session.session_type === 'ict' ? fixture.ict_track : undefined,
      mode: session.mode,
      location: session.location,
      points: session.points,
      attendance_deadline: session.attendance_deadline
        ? `${shifted(session.attendance_deadline)}T23:59:00${fixture.timezone}`
        : undefined,
      status: 'published',
    })
    byTitle.set(session.title, result)
    created++
  }
  console.log(`  sessions: ${created} created, ${fixture.sessions.length - created} already there`)
  return byTitle
}

async function completePastSessions(sessions: Map<string, Session>): Promise<void> {
  let completed = 0
  for (const session of fixture.sessions) {
    const existing = sessions.get(session.title)
    if (!existing || existing.status !== 'published' || endsAt(session) > Date.now()) continue
    await admin.call('PATCH', `/sessions/${existing.id}`, { status: 'completed' })
    completed++
  }
  console.log(`  sessions: ${completed} past sessions marked completed`)
}

// Runs SQL in the local database container, like npm run dev:links. Null if it can't.
function psql(sql: string): string | null {
  try {
    const out = execFileSync(
      'docker',
      [
        'exec',
        env.FORGE_DB_CONTAINER ?? 'forge-api-db-1',
        'psql',
        '-U',
        env.FORGE_DB_USER ?? 'forge',
        '-d',
        env.FORGE_DB_NAME ?? 'forge',
        '-At',
        '-c',
        sql,
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    )
    return out.trim()
  } catch {
    return null
  }
}

function sqlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`
}

function invitationToken(email: string): string | null {
  return (
    psql(
      `SELECT token FROM invitations WHERE lower(email) = lower(${sqlString(email)}) ORDER BY created_at DESC LIMIT 1`
    ) || null
  )
}

// Invites and activates the mentee if needed, then signs in as them
async function ensureMentee(cohort: Cohort): Promise<{ mentee: ApiClient; userId: string }> {
  const cohortId = cohort.id
  const email = seedEmail(MENTEE_ALIAS)
  const findUser = async (): Promise<User | undefined> =>
    (await admin.all<User>(`/admin/users?search=${encodeURIComponent(email)}`)).find(
      (u) => u.email.toLowerCase() === email
    )

  let user = await findUser()
  if (!user) {
    const invited = (await admin.all<Invitation>('/admin/invitations?pending_only=true')).some(
      (i) => i.email.toLowerCase() === email
    )
    if (!invited) {
      await admin.call('POST', '/auth/invite', {
        email,
        first_name: 'Seed',
        last_name: 'Cohort 9 Mentee',
        roles: ['mentee'],
        cohort_id: cohortId,
      })
      console.log(`  mentee: invited ${email}`)
    }
    const token = invitationToken(email)
    if (!token) {
      fail(
        `  mentee: couldn't read the invitation from the local database. Start it with ` +
          `"docker compose up -d db" in ~/forge-api, or activate ${email} with ` +
          `npm run dev:links -- ${email} using the password "${MENTEE_PASSWORD}", then run this again.`
      )
    }
    await apiClient().call('POST', '/auth/activate', { token, password: MENTEE_PASSWORD })
    console.log(`  mentee: activated ${email}`)
    user = await findUser()
  } else {
    console.log(`  mentee: ${email} already exists`)
  }
  if (!user) fail(`  mentee: ${email} was activated but can't be found`)
  const userId = user.id

  const enrollment = (await admin.all<Enrollment>(`/cohorts/${cohortId}/enrollments`)).find(
    (e) => e.user.id === userId
  )
  if (!enrollment) fail(`  mentee: ${email} isn't enrolled in "${COHORT_NAME}"`)
  if (enrollment.ict_track !== fixture.ict_track) {
    await admin.call('PATCH', `/cohorts/${cohortId}/enrollments/${enrollment.id}`, {
      ict_track: fixture.ict_track,
    })
    console.log(`  mentee: ICT track set to ${fixture.ict_track}`)
  }

  // Sessions only count for mentees enrolled before they started, and the API
  // always enrols at activation, so backdate it to the cohort's first day
  if (Date.parse(enrollment.enrolled_at) > Date.parse(`${cohort.start_date}T00:00:00Z`)) {
    const updated = psql(
      `UPDATE cohort_enrollments SET enrolled_at = ${sqlString(`${cohort.start_date}T00:00:00Z`)} WHERE id = ${sqlString(enrollment.id)}`
    )
    if (updated === null) {
      fail(
        `  mentee: couldn't backdate the enrolment in the local database, so past sessions ` +
          `don't apply to ${email}. Start it with "docker compose up -d db" in ~/forge-api and run this again.`
      )
    }
    console.log(`  mentee: enrolment backdated to ${cohort.start_date}`)
  }

  try {
    return { mentee: await signIn(email, MENTEE_PASSWORD), userId }
  } catch {
    fail(
      `  mentee: can't sign in as ${email}. Set FORGE_SEED_MENTEE_PASSWORD in .env.local to its password.`
    )
  }
}

async function replayAttendance(mentee: ApiClient, sessions: Map<string, Session>): Promise<void> {
  const recorded = new Set(
    (await mentee.all<AttendanceRecord>('/attendance/me')).map((r) => r.session_id)
  )
  const pending = new Map(
    (await mentee.all<OverrideRequest>('/attendance/override-requests?status=pending')).map((r) => [
      r.session_id,
      r.id,
    ])
  )
  let submitted = 0
  let reopened = 0
  for (const session of fixture.sessions) {
    const mine = session.my_attendance
    const existing = sessions.get(session.title)
    if (!mine || mine.status !== 'attended' || !existing || recorded.has(existing.id)) continue
    if (Date.parse(startsAt(session)) > Date.now()) continue

    const window = await mentee.call<AttendanceWindow>(
      'GET',
      `/sessions/${existing.id}/attendance-window`
    )
    if (!window.is_open) {
      const requestId =
        pending.get(existing.id) ??
        (
          await mentee.call<OverrideRequest>('POST', '/attendance/override-requests', {
            session_id: existing.id,
            reason: 'Attended. Recorded on the Cohort 9 sheet and replayed by the local seed.',
          })
        ).id
      await admin.call('PATCH', `/attendance/override-requests/${requestId}/approve`, {
        reason: 'Seed: matches the Cohort 9 sheet',
        new_closes_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      })
      reopened++
    }
    const { status, ...ratings } = mine
    await mentee.call('POST', '/attendance', { session_id: existing.id, status, ...ratings })
    submitted++
  }
  console.log(
    `  attendance: ${submitted} submitted (${reopened} through an approved override), ${recorded.size} already there`
  )
}

async function submitActivities(mentee: ApiClient, cohortId: string): Promise<void> {
  const existing = new Set((await mentee.all<Activity>('/extra-activities/me')).map((a) => a.title))
  const today = isoDate(new Date())
  let created = 0
  let later = 0
  for (const activity of fixture.activities) {
    if (existing.has(activity.title)) continue
    const date = shifted(activity.date)
    if (date > today) {
      later++
      continue
    }
    const details = { ...activity.details }
    for (const key of ['application_date', 'consultation_date']) {
      if (details[key]) details[key] = shifted(details[key])
    }
    await mentee.call('POST', `/extra-activities/${ACTIVITY_ROUTES[activity.type]}`, {
      cohort_id: cohortId,
      title: activity.title,
      description: activity.description,
      date,
      details,
    })
    created++
  }
  console.log(
    `  extra activities: ${created} submitted for review, ${existing.size} already there, ${later} dated after today skipped`
  )
}

async function main(): Promise<void> {
  admin = await signInAsLocalAdmin()

  const cohort = await ensureCohort()
  const sessions = await ensureSessions(cohort.id)
  const { mentee } = await ensureMentee(cohort)
  await replayAttendance(mentee, sessions)
  await completePastSessions(sessions)
  await submitActivities(mentee, cohort.id)

  console.log(`Done. Pick "${COHORT_NAME}" in the cohort switcher at http://localhost:3000/admin.`)
  console.log(`Sign in as the mentee with ${seedEmail(MENTEE_ALIAS)} and "${MENTEE_PASSWORD}".`)
}

main().catch((err: unknown) => fail(err instanceof Error ? err.message : String(err)))
