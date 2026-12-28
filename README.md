# TutorHub

TutorHub helps Villanueva Campus students find peer tutoring, book a session, and manage their study plans.

## Features

- Search tutors and subjects; combine the search with category filters.
- View session details and book with student ID and topic validation.
- See booked sessions, cancel a booking, and track check-in status.
- Get a conflict warning when the selected session overlaps another booking on the same day.
- Check in when within 200 meters of the room and schedule or cancel a local reminder.
- Choose a profile photo from the library or take one with the camera.
- Explore demo sessions and make device-local bookings without configuring Supabase.

## Screenshots

Add four real screenshots from the installed app here: Sessions, Session Details, Booking Form, and Profile. They need to be captured from the running Android app before PIT submission.

## Tools and what they do

- Expo SDK 58 and React Native provide the cross-platform mobile runtime.
- Expo Router defines the root stack, signed-in/signed-out guards, tabs, dynamic routes, and modal booking screen.
- Zustand stores the search filters and profile photo URI. AsyncStorage persists these values between launches.
- TanStack Query loads sessions and bookings, performs booking mutations, and refreshes related views.
- Supabase Auth manages accounts. Supabase Postgres stores sessions and bookings; row-level security limits booking rows to their owner.
- Expo ImagePicker chooses or takes a square profile photo. Expo Location checks the student's distance from the tutoring room. Expo Notifications schedules local session reminders.
- Jest and React Native Testing Library cover filtering, schedule conflicts, distance calculations, the session card, and the sessions screen.
- EAS Build creates the Android preview APK and the development and production profiles.

## Navigation and state

`src/app/_layout.tsx` owns the root stack and protects the signed-in tabs and session routes. `src/app/(tabs)/` contains Sessions, My Bookings, and Profile. `/session/[id]` and `/book/[id]` receive only the session `id`; the booking route is shown as a modal. Expo Router typed routes keep navigation parameters checked.

The filter text and category live in the Zustand filter store so the Sessions screen can restore its search after a restart. The profile photo URI lives in a separate persisted Zustand store. TanStack Query owns server sessions and bookings because those values need loading, error, refresh, and mutation states. AuthContext owns the Supabase session and guest mode so the root stack can choose the right screens.

`hasConflict` returns the first already-booked session that shares the day and overlaps the candidate's time range. Sessions that only touch at an endpoint do not conflict. The extra demo mode lets someone browse and try device-local bookings before they have a Supabase account configured.

## Supabase setup

1. Create a Supabase project and run `supabase/schema.sql` in its SQL editor. It creates sessions and bookings, policies, grants, and eight sample sessions.
2. Copy `.env.example` to `.env`; set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from your project's API settings. Use only the public anon/publishable key. Never put the service-role key in the app.
3. Restart Expo after changing `.env`. Without Supabase values, tap **Explore demo sessions**; no demo credentials are needed.

A real bug found during development:

1. **Reproduce:** Open the Sessions screen after adding the sample sessions in Supabase; the list request failed.
2. **Locate:** The Supabase response said permission was denied for the `sessions` table.
3. **Explain:** The row-level policy allowed reads, but the API roles also needed a table-level `SELECT` grant.
4. **Fix:** Grant `SELECT` on `public.sessions` to `anon` and `authenticated`. The grant is now in `supabase/schema.sql`; the sessions endpoint then returned all eight rows.

The sample room coordinates are illustrative. Replace them with the real campus tutoring room coordinates before relying on check-in.

## Run locally

```sh
npm install
# Windows PowerShell:
Copy-Item .env.example .env
# Fill in the two EXPO_PUBLIC_SUPABASE_* values, or leave them blank for demo mode.
npx expo start
```

Run the test suite with `npm test` and check TypeScript with `npx tsc --noEmit`.

## Builds

Build profiles are in `eas.json`: `development`, internal Android `preview` APK, and `production`. The current [preview APK](https://expo.dev/artifacts/eas/BPDEoMG79f_24qNqtglp641HxKxszLO6XoeG9qQVRcE.apk) uses Android package `com.moring.tutorhub`; see the [EAS build details](https://expo.dev/accounts/wensente/projects/tutorhub-villanueva/builds/d068cf98-42ed-4cc5-81ab-5c8efeed234f). Configure the two public Supabase values in the EAS preview environment for live account and booking flows. Do not commit `.env` or private credentials.

## PIT items to finish with the running app

- Capture and add four screenshots from the installed Android app.
- Test registration, booking, and cancellation with two accounts; verify RLS, airplane-mode retry, permission refusal and approval, check-in distance, reminder delivery, and state restoration on a real device.
- Confirm the actual tutoring room coordinates.
- Record and edit your own face-and-screen walkthrough (20 minutes maximum) and submit it with the repository and build links.
- The repository currently has 7 commits, including the project setup, GitHub starter merge, and later app and documentation fixes. The brief requires at least 25 meaningful commits spread across the stages, so continue committing real work as you complete the remaining stages; do not invent earlier history.
