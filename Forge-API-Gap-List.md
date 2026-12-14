# **Forge API Gap List**

# **1\. Routes that are fine**

## **Authentication**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /auth/invitations/{token} | Validate an invitation token and return who it is for (used by the activation page). |
| POST | /auth/activate | Activate an invited account by setting a password; returns a token pair. |
| POST | /auth/logout | Revoke the current access token, and the refresh token if supplied. |
| POST | /auth/request-reset | Email a password reset link (valid 24h). |
| POST | /auth/reset-password | Set a new password using the token from the reset email. |

## **Admin**

| Method | Route | What it does |
| :---- | :---- | :---- |
| POST | /admin/users/{user\_id}/suspend | Suspend an account. |
| POST | /admin/users/{user\_id}/activate | Reactivate a suspended account. |
| DELETE | /admin/users/{user\_id}/roles/{assignment\_id} | Revoke one of a user’s role assignments. |
| GET | /admin/invitations | All invitations, newest first; pending\_only hides used, revoked and expired ones. |
| DELETE | /admin/invitations/{invitation\_id} | Revoke a pending invitation so its link no longer works. |
| POST | /admin/invitations/{invitation\_id}/resend | Issue a fresh link (new token, renewed expiry) and email it again. |
| GET | /admin/audit-logs | Audit trail across all users. |

## **Audit**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /audit-logs/me | Actions you performed (logins, submissions, reviews, …). |

## **Cohorts**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /cohorts | List cohorts. |
| GET | /cohorts/{cohort\_id}/enrollments | Committee and admins see every enrollment; others see their own and, for peer mentors, their group’s. |
| POST | /cohorts/{cohort\_id}/enrollments/bulk | Enroll many users; failures are reported per user without aborting the batch. |
| DELETE | /cohorts/{cohort\_id}/enrollments/{enrollment\_id} | Remove a user from the cohort and revoke the matching cohort-scoped role. |
| GET | /cohorts/{cohort\_id}/calendar | The cohort’s full session calendar grouped by KamiLimu month. |
| GET | /cohorts/{cohort\_id}/calendar/{month} | Sessions for a single KamiLimu month. |

## **Sessions**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /sessions | Sessions in the caller’s cohorts, filterable by cohort, track, month, status and date. |
| GET | /sessions/{session\_id} | Session details including mentors, resources, reschedule history and its attendance window. |
| DELETE | /sessions/{session\_id} | Cancel a session. |
| POST | /sessions/{session\_id}/reschedule | Move a session. |
| PUT | /sessions/{session\_id}/mentors | Replace the lead and co-mentors assigned to a session. |
| PATCH | /sessions/{session\_id}/resources | Replace the session’s material links (slides, recordings, Drive folders). |

## **Attendance**

| Method | Route | What it does |
| :---- | :---- | :---- |
| POST | /attendance/override-requests | Ask the committee to reopen a closed attendance window for you. |
| GET | /attendance/override-requests | Mentees see their own requests; committee members see their cohorts’. |
| PATCH | /attendance/override-requests/{request\_id}/deny | Deny an override request, optionally with a reason. |
| GET | /attendance/{record\_id} | A single attendance record. |
| GET | /sessions/{session\_id}/attendance-window | Window status for the caller, including any personal override. |
| POST | /attendance-windows/{window\_id}/close | Close a window early. |
| GET | /cohorts/{cohort\_id}/attendance | Every attendance record in a cohort. |
| GET | /peer-mentors/me/attendance | Attendance records for the mentees in your 1:1 group. |

## **Mentee Progress**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /mentees/{mentee\_id}/points | Core points earned against points available so far, plus approved extra-activity points. |
| GET | /mentees/{mentee\_id}/attendance-rates/monthly | Attendance rate per KamiLimu month. |
| GET | /mentees/{mentee\_id}/attendance-rates/track | Attendance rate per track (core and ICT). |

## **Extra Activities**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /extra-activities/me | Your extra activities, newest first. |
| GET | /extra-activities | Activities visible to the caller: your own, your peer-mentor group’s, or your cohorts’ (committee). |
| GET | /extra-activities/{activity\_id} | A single extra activity with its type-specific details. |

## **Leaderboard**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /cohorts/{cohort\_id}/leaderboard/export | Download the leaderboard as CSV. |

## **Dashboards**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /dashboard/ict-peer-mentor/track-overview | Mentees on your ICT track with their track attendance. |
| GET | /dashboard/ict-peer-mentor/sessions | Your track’s sessions with attendance and average quality. |
| GET | /dashboard/committee/analytics/attendance-trends | Cohort-wide attendance rate per KamiLimu month. |
| GET | /dashboard/committee/analytics/track-performance | Attendance per track across the cohort. |
| GET | /dashboard/committee/analytics/session-quality | Average feedback ratings per session. |

## **Notifications**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /notifications/me | Your notifications, newest first. |
| GET | /notifications/me/unread-count | Number of unread notifications, for badge counters. |
| PATCH | /notifications/read-all | Mark every unread notification as read. |
| PATCH | /notifications/{notification\_id}/read | Mark one of your notifications as read. |
| POST | /notifications/broadcast | Message everyone, a cohort, or holders of given roles. |
| GET | /notifications/failed | Notifications whose email delivery failed, with the last error. |

## **Analytics**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /analytics/cohorts/{cohort\_id}/attendance-trends | Cohort-wide attendance rate per KamiLimu month. |
| GET | /analytics/cohorts/{cohort\_id}/track-performance | Attendance per track (core and each ICT track). |
| GET | /analytics/cohorts/{cohort\_id}/session-quality | Average feedback ratings per session. |
| GET | /analytics/cohorts/{cohort\_id}/health-trajectory | How many mentees were on track, warning or at risk at the end of each month. |
| POST | /analytics/cohorts/{cohort\_id}/snapshots | Store today’s metrics now (a daily snapshot is also taken automatically). |
| GET | /analytics/cohorts/{cohort\_id}/snapshots | Stored daily metric snapshots for the cohort, oldest first. |
| GET | /analytics/cross-cohort | Compare health and engagement across cohorts you can manage. |

## **Exports**

| Method | Route | What it does |
| :---- | :---- | :---- |
| POST | /exports/attendance/{cohort\_id} | Every mentee × session outcome with feedback ratings. |
| POST | /exports/full-report/{cohort\_id} | One row per mentee: points, rates, graduation status and activities. |

## **Health**

| Method | Route | What it does |
| :---- | :---- | :---- |
| GET | /health | Liveness probe; does not touch the database. |
| GET | /health/ready | Readiness probe; verifies database connectivity. |

# **2\. Routes that need updating**

## **Authentication**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| POST | /auth/invite | Invite a user by email. | Role enum: add program\_lead, remove partner |
| POST | /auth/bulk-invite | Invite many users at once. | Add profile fields. Remove ICT track and peer mentor assignment from the import; both are set later |
| POST | /auth/bulk-invite/csv | Invite users from a CSV upload. | Add profile fields. Remove ICT track and peer mentor assignment columns; both are set later |
| POST | /auth/login | Exchange email and password for an access token (1h) and refresh token (7d). | Configurable refresh lifetime (30 to 90 days) |
| POST | /auth/refresh | Rotate tokens: the submitted refresh token is revoked and a new pair issued. | Configurable refresh lifetime (30 to 90 days) |

## **Users**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| GET | /users/me | The authenticated user’s profile, including roles and cohort scopes. | Add university, programme, degree level, gender, phone, birthday, social links, alumni status, and ICT track once selected |
| PATCH | /users/me | Update your own name. | Accept the same profile fields, except ICT track, which is set through track selection |

## **Admin**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| GET | /admin/users | List users, filterable by account state, role, cohort and a name/email search. | Return profile fields; role enum |
| GET | /admin/users/{user\_id} | A user’s account details and role assignments. | Return profile fields |
| PATCH | /admin/users/{user\_id} | Update a user’s name or email. | Accept profile fields |
| POST | /admin/users/{user\_id}/roles | Grant a role, globally or scoped to a cohort. | Role enum: add program\_lead, remove partner |

## **Cohorts**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| POST | /cohorts | Create a cohort. | Config: window hours, objective windows, extra log window, graduation threshold on core rate. Remove skill\_names, skill\_rating\_windows, leaderboard\_anonymous, peer\_mentorship\_deadline\_hours. Add archived status |
| POST | /cohorts/{cohort\_id}/enrollments | Enroll a user in the cohort and grant the matching cohort-scoped role. | Do not require peer mentor or ICT track at enrolment; both are assigned later |
| PATCH | /cohorts/{cohort\_id}/enrollments/{enrollment\_id} | Change a mentee’s peer mentor or ICT track. | Peer mentor assignment allowed about a month into the cohort; ICT track changes only through track selection or an admin override with audit entry |
| GET | /cohorts/{cohort\_id} | Cohort details with enrollment counts per role. | Return the new config, including ICT tracks with lead mentors and the track selection window |
| PATCH | /cohorts/{cohort\_id} | Update cohort settings. | Same config changes as create, including the track selection window |
| GET | /cohorts/{cohort\_id}/graduation-report | Every mentee’s points, rates and graduation status, lowest rate first. | Rank on core rate; statuses graduated or not graduated only |

## **Sessions**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| POST | /sessions | Schedule a session. | Session type: Theory, Tell and Show, Hands-on, Simulation; statuses add Live, Rescheduled; start and end times for tasks |
| PATCH | /sessions/{session\_id} | Edit session details, publish a draft or mark it completed. | Same changes as create |

## **Attendance**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| POST | /attendance | Record your attendance and feedback for a session. | Present or Absent, 9 ratings, feedback, all required; peer mentors allowed; source on\_time or reopened |
| GET | /attendance/me | Your attendance records, filterable by cohort, month, track and status. | Add month filter |
| PATCH | /attendance/override-requests/{request\_id}/approve | Approve and extend the mentee’s window to new\_closes\_at (default: now \+ OVERRIDE\_EXTENSION\_HOURS). | Accept new deadline for the participant |
| PATCH | /attendance/{record\_id} | Edit your submission while the window is still open. | 9 ratings in place of 5 |
| PATCH | /attendance/{record\_id}/status | Set a record’s status (e.g. | Statuses: pending, present, absent, missed, excused; remove disputed |

## **Mentee Progress**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| GET | /mentees/{mentee\_id}/points/breakdown | Per-session outcomes and the approved activities behind the totals. | Add missed and remaining buckets |
| GET | /mentees/{mentee\_id}/attendance-rates | Core and combined rates, broken down by KamiLimu month, track and session type. | Return core rate and overall rate |
| GET | /mentees/{mentee\_id}/graduation-status | on\_track, warning (within the warning margin above the threshold) or at\_risk. | Remove warning\_threshold and warning statuses; core rate |

## **Extra Activities**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| POST | /extra-activities/academic | Log coursework that applies what you learnt in sessions. | Fields per PRD 7.6; points on submission |
| POST | /extra-activities/events | Log an external event you attended, spoke at or helped organise. | Roles Participant, Speaker, Organizer; fields per PRD 7.6 |
| POST | /extra-activities/opportunities | Log an internship, scholarship or job application. | Job applications only; stage and final outcome fields |
| POST | /extra-activities/consultations | Log a one-on-one consultation with a mentor. | Consultant from roster; type, summary, support, status |
| PATCH | /extra-activities/{activity\_id} | Edit your activity while it is still pending review. | Stage and outcome updates recalculate points |

## **Leaderboard**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| GET | /cohorts/{cohort\_id}/leaderboard | Mentees ranked by total points, with all six dimensions: core attendance, graduation rate, academic, events, opportunities and consultations. | Five mentee dimensions; always named |
| GET | /cohorts/{cohort\_id}/leaderboard/{dimension} | Ranking on a single dimension (ties share a rank). | Dimension enum: five values |

## **Dashboards**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| GET | /dashboard/mentee/overview | Headline numbers: attendance and graduation status, points, next session and anything needing action (open windows, pending overrides, unread notifications). | Core and overall rate, buckets, no status; allow peer mentors |
| GET | /dashboard/mentee/attendance/monthly | Your attendance rate per KamiLimu month. | Allow peer mentors |
| GET | /dashboard/mentee/attendance/track | Your attendance rate per track (core and ICT). | Allow peer mentors |
| GET | /dashboard/mentee/attendance/history | Every counted session with its outcome, most recent first. | Allow peer mentors; month filter |
| GET | /dashboard/mentee/extra-activities | Your extra-activity log. | Five log types; allow peer mentors |
| GET | /dashboard/peer-mentor/group | Your mentees’ points, rates and graduation status, lowest rate first. | Core rate, overall rate, points; no at-risk flag |
| GET | /dashboard/peer-mentor/mentees/{mentee\_id} | Full drill-down on one mentee in your group. | Add objectives, session ratings and feedback |
| GET | /dashboard/professional-mentor/sessions | Sessions you lead or co-mentor, with attendance and feedback summaries. | Per-question averages for the 9 questions |
| GET | /dashboard/committee/cohort-health | Programme-wide summary: status counts, average rates and review queues. | Remove at-risk and warning counts |
| GET | /dashboard/committee/override-queue | Pending attendance override requests for the cohort. | Move to a System Admin route |
| GET | /sessions/{session\_id}/feedback | Average ratings and feedback from attendees, with anonymous respondent ids. | 9 questions; anonymous for professional mentors |

## **Analytics**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| GET | /analytics/cohorts/{cohort\_id}/extra-activities | Extra-activity volume, approvals and participation by type. | Five log types |

## **Exports**

| Method | Route | What it does | Change |
| :---- | :---- | :---- | :---- |
| POST | /exports/leaderboard/{cohort\_id} | The cohort leaderboard as CSV. | Include peer mentor leaderboard option |

# **3\. Routes that are missing**

## **Authentication**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| POST | /auth/confirm-password | Re-checks the caller’s password before a sensitive action such as graduating a cohort. | Program Lead |

## **Users**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| GET | /users/me/cohorts | Lists every cohort the signed-in user holds a role in, with the role in each. | Any signed-in user |
| PUT | /users/me/active-cohort | Sets which cohort and role context the user is viewing, for people with roles in several cohorts. | Any signed-in user |
| GET | /users/me/graduation-card | Returns the graduate’s personal card: cohort, date, final rates and points. | Graduate |
| GET | /alumni/me/history | Returns the alumnus’s own historical cohort data, read only. | Alumni |

## **Cohorts: graduation**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| GET | /cohorts/{cohort\_id}/graduation/preview | Returns the current graduation preview: each mentee’s core rate against the threshold, split into graduates and non-graduates. | System Admin, Program Lead |
| POST | /cohorts/{cohort\_id}/graduation/preview | Runs or refreshes the graduation calculation. Changes nothing permanent. | System Admin, Program Lead |
| POST | /cohorts/{cohort\_id}/graduate | Confirms graduation: freezes results, marks the cohort completed, sets alumni status on graduates, writes the graduation record and audit entry. | Program Lead |
| GET | /cohorts/{cohort\_id}/graduation | Returns the confirmed graduation record for a cohort. | Program Lead, System Admin, Committee |
| GET | /cohorts/{cohort\_id}/graduation/sequence | Returns the data the graduation sequence plays: graduates, programme statistics, mentors who served, reveal order. | Program Lead |
| PATCH | /cohorts/{cohort\_id}/graduation/sequence-settings | Sets the reveal order for the graduation sequence before it plays. | Program Lead |
| POST | /cohorts/{cohort\_id}/graduation/corrections | Records a correction to a confirmed graduation result, with a reason. | Program Lead |
| POST | /cohorts/{cohort\_id}/close | Closes a graduated cohort and archives its peer mentor assignments. | Program Lead, System Admin |

## **Cohorts: ICT track selection**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| GET | /cohorts/{cohort\_id}/ict-tracks | Lists the ICT tracks offered in the cohort, each with its description and lead mentor. | All cohort members |
| PUT | /cohorts/{cohort\_id}/ict-tracks | Sets the ICT tracks offered and the lead mentor of each. | System Admin, Program Lead |
| GET | /cohorts/{cohort\_id}/ict-track-selection | Returns the selection window (open and close dates, status) and the caller’s current choice. | Mentee |
| PUT | /cohorts/{cohort\_id}/ict-track-selection/window | Opens, changes or closes the track selection window. | System Admin, Program Lead |
| PUT | /cohorts/{cohort\_id}/ict-track-selection/me | Submits or changes the caller’s track choice while the window is open. | Mentee |
| GET | /cohorts/{cohort\_id}/ict-track-selection/summary | Returns the number of mentees per track and the list of mentees who have not selected. | System Admin, Program Lead |
| PUT | /cohorts/{cohort\_id}/ict-track-selection/{mentee\_id} | Sets or changes a mentee’s track on their behalf, including after the window closes; writes an audit entry. | System Admin, Program Lead |

## **Cohorts: configuration and archive**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| GET | /cohorts/{cohort\_id}/points-config | Returns the point values for each extra activity type in the cohort. | System Admin, Program Lead; read for all roles |
| PUT | /cohorts/{cohort\_id}/points-config | Sets the point values for each extra activity type in the cohort. | System Admin, Program Lead |
| GET | /cohorts/{cohort\_id}/rating-questions | Returns the nine session rating questions and their groups (reaction, learning, intended behaviour). | All participants |
| PUT | /cohorts/{cohort\_id}/rating-questions | Sets the wording of the nine session rating questions. | System Admin, Program Lead |
| POST | /cohorts/{cohort\_id}/import | Imports a past cohort’s data from an Airtable export as a read-only archive. | System Admin, Program Lead |
| GET | /cohorts/{cohort\_id}/import/reconciliation | Compares imported totals (attended counts, points, rates) per user against the source figures. | System Admin, Program Lead |
| PATCH | /cohorts/{cohort\_id}/archive | Marks a cohort as an archived, read-only record. | System Admin, Program Lead |

## **Sessions**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| GET | /sessions/in-progress | Lists the caller’s sessions whose window is open, plus tasks whose deadline has not passed. | Mentee, Peer mentor |
| GET | /sessions/{session\_id}/notes/me | Returns the caller’s personal notes for a session. | Mentee, Peer mentor |
| PUT | /sessions/{session\_id}/notes/me | Saves or edits the caller’s personal notes for a session. | Mentee, Peer mentor |

## **Objectives (replaces Skills)**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| GET | /objectives/me | Lists the caller’s Human and Technical objectives with their Start, Mid and End ratings. | Mentee, Peer mentor |
| POST | /objectives | Creates an objective for the caller. | Mentee, Peer mentor |
| PATCH | /objectives/{objective\_id} | Edits an objective’s text or type. | Owner |
| POST | /objectives/{objective\_id}/ratings | Records a 1 to 5 rating for an objective at Start, Mid or End while that window is open. | Owner |
| GET | /objectives/windows | Returns the open and closed dates of the Start, Mid and End rating windows. | Mentee, Peer mentor |
| GET | /mentees/{mentee\_id}/objectives | Returns a mentee’s objectives and ratings to their peer mentor. | 1:1 Peer mentor of the group, System Admin, Committee |

## **Consultants**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| GET | /consultants | Lists the consultants available in the consultation log. | Mentee, Peer mentor, System Admin |
| POST | /consultants | Adds a consultant to the roster. | System Admin |
| PATCH | /consultants/{consultant\_id} | Edits a consultant on the roster. | System Admin |
| DELETE | /consultants/{consultant\_id} | Removes a consultant from the roster. | System Admin |

## **Extra Activities**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| POST | /extra-activities/scholarships | Logs a scholarship or fellowship application with stage and final outcome. | Mentee, Peer mentor |
| POST | /extra-activities/{activity\_id}/reverse | Reverses an extra activity log, removing its points, with a reason. | System Admin, Program Lead |
| GET | /extra-activities/me/progress | Returns the caller’s count per log type against the per-category target. | Mentee, Peer mentor |

## **Facilitator Ratings**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| GET | /facilitator/me/summary | Returns the peer mentor’s facilitator figures: sessions completed, in progress, own average, best-rated session. | Peer mentor |
| GET | /facilitator/me/sessions | Lists sessions the peer mentor mentored with their average ratings. | Peer mentor |
| GET | /facilitator/me/sessions/{session\_id}/ratings | Returns the average of each of the nine questions and the written feedback for one session. | Peer mentor |
| GET | /facilitator/me/ratings-over-time | Returns the peer mentor’s average rating per session over time. | Peer mentor |
| GET | /facilitator/peer-mentor-average | Returns the average rating across all peer mentors, for comparison. | Peer mentor |
| GET | /peer-mentor/me/peer-mentorship-feedback | Returns the ratings and written feedback the 1:1 peer mentor’s own mentees gave on peer mentorship sessions. | 1:1 Peer mentor |

## **Leaderboard**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| GET | /cohorts/{cohort\_id}/leaderboard/peer-mentors | Ranks peer mentors by sessions attended, extra sessions, core rate and overall rate. | Peer mentor, Committee, System Admin |
| POST | /cohorts/{cohort\_id}/leaderboard/snapshots | Saves a point-in-time snapshot of the leaderboards. | System Admin, Program Lead |
| GET | /cohorts/{cohort\_id}/leaderboard/snapshots | Lists saved leaderboard snapshots. | Committee, System Admin, Program Lead |

## **Dashboards**

| Method | Route | What it does | Access |
| :---- | :---- | :---- | :---- |
| GET | /dashboard/admin/override-queue | Lists pending window extension requests for the System Admin. | System Admin, Program Lead |
| GET | /dashboard/program-lead/graduation | Returns the graduation panel data: preview, graduation state, Graduate Cohort availability. | Program Lead |

# **4\. Routes to remove**

These routes go against rules in the PRD. Keeping them would let the API do things the product says cannot happen, so they should be deleted, together with the fields, notifications and scheduled jobs named under each group and in section 5\.

## Deleting a cohort

| Method | Route | What it does | Why |
| :---- | :---- | :---- | :---- |
| DELETE | /cohorts/{cohort\_id} | Soft-delete a cohort; its data is retained but hidden from the API. | Cohort data is never deleted (PRD 11.5). Finished cohorts are closed and archived instead. |

**What it does today.** It sets deleted\_at on the cohort. From then on every route treats the cohort as missing: members, alumni and the committee get “not found”, analytics and cross-cohort comparisons skip it, and invitations into it fail. No route restores it.

**Why it goes.** One request hides a whole cohort’s history from everyone, including alumni, who the PRD says can read their history indefinitely, and the Cohort 10 archive that the calculations are validated against. A soft delete is still a delete for the people using the system.

**Instead.** POST /cohorts/{cohort\_id}/close and PATCH /cohorts/{cohort\_id}/archive (section 3\) end a cohort and keep it readable.

## Approving and rejecting extra activities

| Method | Route | What it does | Why |
| :---- | :---- | :---- | :---- |
| GET | /extra-activities/pending | Activities awaiting validation in the committee member’s cohorts. | Logs are never pending: points are awarded on submission (PRD 7.6). |
| PATCH | /extra-activities/{activity\_id}/approve | Approve and award points (default per type, see EXTRA\_ACTIVITY\_DEFAULT\_POINTS). | There is nothing to approve. Points land when the log is submitted. |
| PATCH | /extra-activities/{activity\_id}/reject | Reject an activity, optionally with a reason. | Replaced by reversal, which keeps the record and the reason. |
| GET | /dashboard/committee/activities-queue | Extra activities awaiting validation in the cohort. | There is no queue to review, and the committee is read-only (PRD 4.7). |

**What it does today.** A new log is saved as pending with no points. Points exist only once someone approves it, and every points total, the leaderboard, exports and graduation figures count approved activities only. A log can be edited only while it is pending.

**Why it goes.** The PRD awards points when a log is submitted and updates them when a job or scholarship application moves stage. With approval in place, a mentee who logs an activity sees no change on their dashboard or the leaderboard until an admin gets to it, which is the manual bottleneck The MMS is meant to remove. Stage updates also need edits after submission, which the pending-only rule blocks. Rejecting says an entry never counted; reversing says it counted and an admin took it back for a recorded reason, which is what the PRD asks for.

**Instead.** Status active or reversed (section 5), points on submission and on each stage change, and POST /extra-activities/{activity\_id}/reverse for the System Admin (section 3). The activity approved and activity rejected notifications go too.

## Leaderboard anonymity

| Method | Route | What it does | Why |
| :---- | :---- | :---- | :---- |
| PATCH | /cohorts/{cohort\_id}/leaderboard/settings | Toggle leaderboard anonymity. | Names are always shown, with no anonymity setting (PRD 7.8). |

**What it does today.** It sets leaderboard\_anonymous on the cohort, which hides every name except the viewer’s own from everyone who is not staff, on both leaderboards.

**Why it goes.** The PRD decided that leaderboards are always named. That decision only holds if nothing can switch it off: with the toggle, one request changes what every mentee sees, and no screen shows that it happened.

**Instead.** Nothing replaces it. The leaderboard\_anonymous field on cohorts goes too (already listed under POST /cohorts in section 2).

## At-risk mentees

| Method | Route | What it does | Why |
| :---- | :---- | :---- | :---- |
| GET | /dashboard/peer-mentor/at-risk | Mentees in your group with warning or at\_risk status. | The MMS shows rates and points only, with no status labels or alerts (PRD 7.5). |

**What it does today.** It relies on a status the API calculates for every mentee: on track, warning (within 5 points above the graduation threshold) or at risk. A scheduled job also emails mentees graduation warnings, and the committee dashboard counts warning and at-risk mentees.

**Why it goes.** The PRD shows rates and points only, sends no low-attendance alerts, and decides graduated or not graduated once, at the end of the cohort, on the core rate. Hiding the labels in the frontend is not enough while the API still calculates them, lists them through this route and emails warnings.

**Instead.** Peer mentors see each mentee’s core and overall rates on their group dashboard. The graduation warning job, the two warning notification types, the warning margin setting and the dashboard counts go too (section 5).

## Skills

| Method | Route | What it does | Why |
| :---- | :---- | :---- | :---- |
| POST | /skill-ratings | Rate yourself 1 to 5 on each of the cohort’s skills at the early, mid or late point of the programme. | Replaced by Objectives (PRD 7.7). |
| GET | /skill-ratings/windows | Whether each rating window is open, and whether you have submitted for it. | Replaced by GET /objectives/windows. |
| GET | /mentees/{mentee\_id}/skill-progress | The mentee’s early, mid and late self-ratings and the change per skill. | Replaced by GET /mentees/{mentee\_id}/objectives. |

**What it does today.** Each cohort defines one list of skill names, and every mentee rates themselves on that same list at early, mid and late points.

**Why it goes.** The PRD replaces this with Objectives: each participant writes their own Human and Technical objectives and rates them at Start, Mid and End, and their 1:1 peer mentor can read them. The two models have different shapes, one shared list per cohort against personal objectives per person, so skills cannot be renamed into objectives. Keeping both gives two progress trackers with different numbers, and only Objectives has screens.

**Instead.** The objectives routes in section 3\. The skill\_names and skill\_rating\_windows fields on cohorts go too.

## Peer mentor tasks

| Method | Route | What it does | Why |
| :---- | :---- | :---- | :---- |
| POST | /peer-mentor-tasks | Create a task for your group. | Peer mentors never create tasks. The Program Delivery Lead does. |
| GET | /peer-mentor-tasks | Your own tasks (peer mentors), your mentor’s launched tasks (mentees), or your cohorts’ tasks (committee). | Tasks are calendar sessions, listed through /sessions. |
| GET | /peer-mentor-tasks/{task\_id} | A peer mentor task. | Read the session instead. |
| PATCH | /peer-mentor-tasks/{task\_id} | Edit a task you created. | The Program Delivery Lead edits the task as a session. |
| POST | /peer-mentor-tasks/{task\_id}/submit | Mark a task as completed, with optional notes. | Completing a task is an attendance submission, with ratings and feedback. |
| GET | /peer-mentor-tasks/{task\_id}/submissions | Completion status for every mentee in the group, including those yet to submit. | Replaced by the session’s attendance records. |

**What it does today.** A peer mentor creates a task for their group, mentees mark it completed with optional notes, and the peer mentor sees who has finished. There are no ratings and no points. Launching a task and its deadline both send emails.

**Why it goes.** Peer mentorship tasks are designed and created by the Program Delivery Lead, a committee member. Each task runs as a session in the calendar, with a deadline, attendance, the nine ratings and points. Each 1:1 peer mentor guides their own group through it and is rated as its facilitator. Peer mentors never create tasks, so this system has no place in the programme, now or in Phase 2, and keeping it would count the same cycle two ways.

**Instead.** Peer mentorship sessions through /sessions (category peer\_mentorship, with an attendance deadline), created by the Program Delivery Lead, with the cohort’s 1:1 peer mentors as its mentors. The task launched and task deadline reminder notifications and the reminder job go too (section 5).

# 4.1 Routes to hide until Phase 2

These routes belong to features the PRD keeps for Phase 2 (PRD 12.1). Keep the code and tables, and switch the routes off for launch, so no live route holds real data that no screen reads and no one has tested.

## Competitions

| Method | Route | What it does | Why |
| :---- | :---- | :---- | :---- |
| POST | /competitions | Create a competition (innovation, public speaking, scholarship, professional). | Competition tracking is Phase 2 (PRD 7.9). |
| GET | /competitions | Competitions in cohorts you belong to. | Competition tracking is Phase 2 (PRD 7.9). |
| GET | /competitions/{competition\_id} | A competition with its rounds. | Competition tracking is Phase 2 (PRD 7.9). |
| PATCH | /competitions/{competition\_id} | Update a competition’s details or status. | Competition tracking is Phase 2 (PRD 7.9). |
| POST | /competitions/{competition\_id}/rounds | Add a numbered round to a competition. | Competition tracking is Phase 2 (PRD 7.9). |
| PATCH | /rounds/{round\_id} | Rename, reschedule or change a round’s status. | Competition tracking is Phase 2 (PRD 7.9). |
| POST | /competitions/{competition\_id}/entries | Register individual or team entries. | Competition tracking is Phase 2 (PRD 7.9). |
| GET | /competitions/{competition\_id}/entries | Committee sees every entry; mentees their own; peer mentors their group’s. | Competition tracking is Phase 2 (PRD 7.9). |
| PATCH | /entries/{entry\_id} | Advance, eliminate or record a result for an entry. | Competition tracking is Phase 2 (PRD 7.9). |
| GET | /mentees/{mentee\_id}/competition-status | Every competition the mentee entered (individually or in a team) and where they stand. | Competition tracking is Phase 2 (PRD 7.9). |

**Why hide them.** Competition round and progression tracking is Phase 2\. In Phase 1, rehearsals are ordinary calendar sessions with attendance. The Phase 2 design will change these routes: submissions are planned to go to Google Drive, and the access rules were never checked against the PRD’s roles (creating a competition is a committee action here, and the committee is read-only). Data entered through them now would need migrating, and any screen built on them would need rewriting.

## Private notes

| Method | Route | What it does | Why |
| :---- | :---- | :---- | :---- |
| POST | /peer-mentor/notes | Keep a private note on a mentee in your group. | Private peer mentor notes are Phase 2 (PRD 12.1). |
| GET | /peer-mentor/notes/{mentee\_id} | Your private notes on a mentee, newest first. | Private peer mentor notes are Phase 2 (PRD 12.1). |
| POST | /ict-peer-mentor/progress-notes | Record technical progress for a mentee on your ICT track. | ICT progress notes are Phase 2 (PRD 12.1). |
| GET | /ict-peer-mentor/progress-notes/{mentee\_id} | Technical progress notes for a mentee on your ICT track. | ICT progress notes are Phase 2 (PRD 12.1). |

**Why hide them.** These are notes about named mentees, written by their mentors. The PRD has not yet decided who can read them, whether the mentee can see them, or how long they are kept, and running them on live data before that is decided is a privacy risk. They are separate from session personal notes (section 3), which are a participant’s own notes and are in Phase 1\.

# **5\. Other changes**

| Item | Change |
| :---- | :---- |
| Roles enum | Add program\_lead; rename peer\_mentor\_1:1 |
| Attendance status enum | pending, present, absent, missed, excused |
| Extra activity status enum | active, reversed |
| Notification types | 9: invitation, password reset, window opens, window closing soon, session rescheduled, session cancelled, override submitted, override approved, override denied |
| Session type enum | Theory, Tell and Show, Hands-on, Simulation |
| Session status enum | draft, published, live, completed, rescheduled, cancelled |
| Session mode enum | physical, virtual. Remove hybrid: no session is hybrid, and each peer mentorship group meeting is physical or virtual too. |
| Event role enum | participant, speaker, organizer |
| Opportunity stage enum | applied, general interview, technical interview, final interview, offer made |
| Opportunity final outcome enum | waiting for response, did not proceed, offer made and accepted, offer made but I rejected |
| Cohort status enum | draft, active, completed, archived |
| Mentor assignment timing | 1:1 peer mentor assignments are created about a month into the cohort, and ICT peer mentor assignments after track selection; no peer mentor is required at enrolment, so peer mentor fields must be nullable until assigned |
| Scheduled jobs | Remove send\_graduation\_warnings and send\_task\_deadline\_reminders (section 4\) |
| Settings | Remove GRADUATION\_WARNING\_MARGIN (section 4, at-risk mentees) |
| Cohort fields | Remove leaderboard\_anonymous, skill\_names and skill\_rating\_windows (section 4\) |
| Program Delivery Lead access | The Program Delivery Lead, a committee member, creates and edits peer mentorship sessions (category peer\_mentorship). Today only cohort staff can create sessions, so this needs a cohort-scoped permission or role for that committee member |

