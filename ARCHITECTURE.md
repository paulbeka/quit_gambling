# Reclaim Architecture

Reclaim is local-first in v1. The app separates domain types, seeded content, persistence, and routes so a backend can be added later without changing the product model.

## Current Shape

- `app/` contains Expo Router navigation and screens.
- `src/types/domain.ts` defines the core entities: profile, risk windows, Weekly Swaps, money plans, blocking steps, check-ins, lessons, readiness checks, and contacts.
- `src/data/seed.ts` contains local seeded content for activities, prompts, blocking guidance, destinations, lessons, banks, and support placeholders.
- `src/store/useReclaimStore.ts` owns local state through Zustand and persists it with AsyncStorage.
- `src/lib/notifications.ts` schedules local notifications only.
- `src/lib/schemas.ts` contains Zod validation for onboarding and Weekly Swap flows.

## Future Supabase Authentication

Supabase can be introduced behind a repository layer while keeping the current domain interfaces. A future `src/services/profileRepository.ts` could expose methods such as `getProfile`, `saveProfile`, `listWeeklySwaps`, and `saveWeeklySwap`.

The Zustand store would then hydrate from the repository after authentication instead of AsyncStorage alone. AsyncStorage can remain useful for cached drafts and offline continuity.

## Future FastAPI Backend

A FastAPI service can own server-side validation, audit logs, support-resource configuration, and clinical-review workflows. The mobile app should call typed API clients rather than embedding fetch logic directly inside screens.

Recommended backend modules:

- `profiles`
- `weekly_swaps`
- `blocking_steps`
- `money_redirections`
- `lessons`
- `support_resources`
- `partner_portals`
- `clinical_review`

## Optional Calendar Integration

Calendar integration should stay optional and explicit. The app can offer to add the selected Weekly Swap activity as a local calendar event after the user saves a plan.

The calendar adapter should be isolated in `src/services/calendarService.ts`, with no calendar dependency inside the store or route components.

## Local Activity Suggestions

Activity suggestions can remain seeded locally at first, then move to a managed content endpoint later. Suggestions should be practical, low-pressure, and filtered by the user's selected anchors and activity preferences.

No AI service is required for v1.

## Clinical-Review Workflow

Future versions should let reviewed copy, support resources, and money education content carry metadata:

- reviewer name or organisation
- review date
- expiry date
- jurisdiction
- risk notes

The app should surface only approved content bundles.

## Trusted Support Resources

Support resources should eventually be managed remotely so UK charity, NHS, emergency, and partner information can be updated without an app release.

The current placeholders should become typed resources with:

- title
- description
- phone
- URL
- opening hours
- emergency flag
- region
- last reviewed date

## Partner Portals

Partner portals for charities, employers, or banks should not expose individual user behaviour by default. A privacy-preserving design would focus on content management, referral links, anonymised usage aggregates, and clinical governance.

Any future data-sharing feature should be opt-in, clearly explained, and separable from core app use.
