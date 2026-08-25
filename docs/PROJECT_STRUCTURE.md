# Project Structure

This repository is organized around the app flow instead of file type alone.

| Path | Purpose |
| --- | --- |
| `App.js` | Registers the navigation stack and screen titles, wraps everything in `AppProvider` |
| `screens/` | Contains user-facing screens for the taxi-share flow |
| `context/AppContext.js` | Shared login user / room list / "my applied room" state, replacing ad-hoc `route.params` passing |
| `services/roomsStore.js` | Single source of truth for room data (create/join/cancel), persisted to `AsyncStorage`. Swap the implementation here for a real backend (Firestore, REST API, ...) without touching screens |
| `data/rooms.js` | Shared room shape: default/mock rooms, fallback room, and the 5-minute cancellation-deadline rule |
| `utils/kakao.js` | Kakao address search helper (used by `CreateRoomScreen` to geocode pickup/destination) |
| `ai/estimateTravelTime.js` | Prototype travel-time estimation logic (used by `MatchScreen`/`RideScreen` as a rough preview) |
| `docs/` | Static Kakao Map references and documentation |
| `assets/` | Expo app icons and splash assets |

Suggested future cleanup:

- Move API keys into environment variables. ✅ done (`EXPO_PUBLIC_KAKAO_*`)
- Split shared form controls into `components/` when screens start repeating UI.
- Replace `services/roomsStore.js`'s local `AsyncStorage` implementation with a real backend once
  multi-device sync (seeing other students' rooms) is needed — the `subscribe/createRoom/joinRoom/
  cancelApplication` interface is designed to stay the same.
