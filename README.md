# TutorHub

TutorHub is a mobile app for Villanueva Campus students to find peer tutoring sessions, make bookings, and track their study plans.

## Features

- Search sessions by subject or tutor and filter by category.
- View session details and book with student ID and topic validation.
- Review and cancel bookings.
- Warn when a booking overlaps another session on the same day.
- Check in when within 200 meters of the tutoring room and schedule a local reminder.
- Add a profile photo from the library or camera.
- Use demo mode for device-local bookings when Supabase is unavailable.

## Stack and structure

The app uses Expo SDK 58, React Native, TypeScript, and Expo Router. Zustand with AsyncStorage persists filters and the profile photo URI. TanStack Query loads and refreshes server data. Supabase Auth and Postgres provide accounts and row-level security. Expo ImagePicker, Location, and Notifications support profile photos, nearby check-in, and local reminders. Jest and React Native Testing Library cover the core flows.

Routes under `src/app/` provide Sessions, My Bookings, Profile, session details, and the booking modal. `hasConflict` reports an overlap only when sessions share a day and their time ranges overlap; adjacent sessions are allowed.

## Supabase setup

1. Create a Supabase project and run `supabase/schema.sql` in the SQL editor. It creates the sessions and bookings tables, policies, grants, and sample sessions.
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from the project's API settings. Use only the public anon/publishable key; never put a service-role key in the app.
3. Restart Expo after editing `.env`. Account registration and sign-in use Supabase Auth. Demo mode works without credentials.

A database read initially failed because the `sessions` table had no API role grant. Adding `GRANT SELECT ON public.sessions TO anon, authenticated` fixed the request; the endpoint then returned the 8 sample sessions. The grants are now included in `supabase/schema.sql` so a fresh setup receives them too.

The sample session coordinates are illustrative. Replace them with the actual tutoring room coordinates before using location check-in at campus.

## Run locally

```sh
npm install
npx expo start
```

The EAS development profile uses `expo-dev-client`. Install that build on a device before starting the development client. The preview profile creates an internal Android APK; production is configured for a store build.

## Build configuration

Build profiles are in `eas.json`: `development`, `preview`, and `production`. Link the project to an Expo account before running EAS Build. Configure the two public Supabase values in the Expo build environment for builds that need live accounts. Do not commit `.env` or other private credentials.

## Submission checklist

- Capture four screenshots from the running app and add them under `screenshots/`.
- Test registration, booking, and cancellation with two accounts.
- Confirm the real campus tutoring room coordinates and check-in behavior.
- Build and install the preview APK on a phone.
- Record the required walkthrough using your own face and app screen.
- Publish the source to the required public GitHub repository.
