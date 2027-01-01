# Carly mobile

React Native + TypeScript + Expo Router, Android first. The first implementation covers car and apartment searches, results, filters, details, booking summaries and persistent navigation based on the connected Figma prototype.

## Run locally

```powershell
npm ci
npx expo start
```

Open the QR code in Expo Go on Android. Use Node.js LTS. The application uses the SDK and dependency versions in the lockfile.

## API connection

By default, the catalogue uses local demonstration offers. Copy `.env.example` to `.env.local` and set `EXPO_PUBLIC_API_URL` to the Carly backend origin (without `/api`) to switch searches and details to the agreed REST API. Never put Flatly credentials, API keys or secrets in Expo public variables.

The UI and API types follow [the team agreement](../docs/Carly-Kontekst-Projektu.md). Example catalogue prices, dates and locations are for local testing, not live partner data. The optional apartment name/area filter applies to the current page because the Flatly search contract does not include free-text search.

Sign-in, actual booking submission, reservation history and cancellation are not implemented yet.
