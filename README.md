# Taxi Share App

React Native and Expo prototype for finding taxi share partners, checking candidate routes, and opening Kakao Map based location views.

## Highlights

- Multi-screen mobile flow for home, search, match result, chat creation, and ride status
- Kakao Map WebView screen for map-based route context
- Simple travel-time estimate module separated under `ai/`
- Expo scripts for local mobile and web testing
- Deployed web entry configured through `CNAME`

## Tech Stack

| Area | Stack |
| --- | --- |
| App | React Native, Expo |
| Navigation | React Navigation Stack |
| Map | Kakao Map, WebView |
| UI | React Native Paper, vector icons |
| Deployment | Expo / static web export path |

## Project Structure

```text
screens/       app screens and navigation destinations
utils/         Kakao API helper functions
ai/            travel-time estimation logic
assets/        app icons and splash assets
docs/          map documentation and static map page
App.js         navigation container
index.js       Expo entry point
```

## Getting Started

```bash
npm install
npm run start
```

Create a local `.env` file:

```bash
EXPO_PUBLIC_KAKAO_REST_API_KEY=your_kakao_rest_api_key
```

Run on web:

```bash
npm run web
```

## Environment Notes

Kakao keys are intentionally not committed. For production, prefer a backend proxy for REST API calls that should not expose credentials to clients.
