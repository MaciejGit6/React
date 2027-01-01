# Carly mobile

React Native + TypeScript + Expo Router, Android first. The client supports car and apartment searches, filtering, details, booking, sign-in, reservation history and cancellation. The main tabs also support horizontal swipes on mobile.

## Run locally

From the repository root:

```powershell
cd mobile
npm ci
npx expo start
```

Open the QR code in Expo Go on Android. Use Node.js LTS and the SDK/dependency versions in the lockfile.

## Standalone demonstration

By default, the application uses local demonstration offers and in-memory bookings. Use the test account shown on the sign-in screen. Bookings and login state reset after a full app restart. Local car and apartment photos are illustrative, AI-generated demonstration assets, not photographs of actual rental inventory. When connected to the backend, offer images come from API data instead.

## API connection

Copy `.env.example` to `.env.local` and set `EXPO_PUBLIC_API_URL` to the Carly backend origin (without `/api`). The phone must be able to reach that address. Restart Expo after changing the value. In API mode, authentication, catalogue and booking operations use Carly's REST API. Never put Flatly credentials, API keys or secrets in Expo public variables.

The UI and API types follow [the team agreement](../docs/Carly-Kontekst-Projektu.md). Example catalogue prices, dates and locations are for local testing, not live partner data. The optional apartment name/area filter applies to the current page because the Flatly search contract does not include free-text search.

The custom Carly launcher icon and splash configuration apply to the standalone native app; Expo Go itself retains its own launcher icon.
