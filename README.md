# Reclaim

Reclaim is a UK-first gambling-harm reduction companion built with Expo React Native.

Its core mechanic is the Weekly Swap:

> During this risky time, I will do this instead. The money I would usually gamble will go here instead.

Reclaim is not a gambling blocker, therapy app, financial adviser, investment platform, social network, or sobriety tracker.

## Tech Stack

- Expo React Native with TypeScript
- Expo Router
- Zustand with AsyncStorage persistence
- React Hook Form and Zod validation
- Expo Notifications for local notifications
- React Native Paper UI
- Lucide icons

## Setup

Install dependencies:

```bash
npm install
```

Start Expo:

```bash
npm start
```

Run on a platform:

```bash
npm run android
npm run ios
```

Type-check the app:

```bash
npm run typecheck
```

React Native 0.85 asks for Node `20.19.4` or newer. This app was built on Node `20.19.0`, which installs with warnings, but upgrading to `20.19.4+` is recommended.

## Android Expo Go Note

Expo Go on Android no longer supports the native notifications module used by `expo-notifications`.
Reclaim detects Android Expo Go and disables local notification scheduling there so the app can still run.
Use a development build for full local notification testing:

```bash
npx expo run:android
```

## Product Scope

The MVP includes:

- Fast onboarding
- Home screen centred on this week's Weekly Swap
- Weekly Swap creation and editing
- Blocking setup guidance for GAMSTOP, bank blocks, and site/app blockers
- Money Rebuild with planned redirection, confirmation, readiness checks, and safe investing education
- Daily check-ins and local notification preferences
- Urge Mode
- History
- Profile, data export, and local data deletion

The app intentionally excludes accounts, backend APIs, Open Banking, AI APIs, live market data, investment recommendations, streaks, badges, relapse counts, leaderboards, and guilt-based gamification.

## Project Structure

- `app/` - Expo Router routes
- `src/components/` - reusable UI components
- `src/data/` - seeded local content
- `src/lib/` - date, formatting, validation, and notification helpers
- `src/store/` - persisted Zustand app state
- `src/theme/` - design tokens and Paper theme
- `src/types/` - domain interfaces

## Local Data

Reclaim v1 stores app data on the device with AsyncStorage. There are no user accounts, backend calls, external data providers, or Open Banking connections.
