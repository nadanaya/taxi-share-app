# Project Structure

This repository is organized around the app flow instead of file type alone.

| Path | Purpose |
| --- | --- |
| `App.js` | Registers the navigation stack and screen titles |
| `screens/` | Contains user-facing screens for the taxi-share flow |
| `utils/kakao.js` | Kakao address search helper |
| `ai/estimateTravelTime.js` | Prototype travel-time estimation logic |
| `docs/` | Static Kakao Map references and documentation |
| `assets/` | Expo app icons and splash assets |

Suggested future cleanup:

- Move API keys into environment variables.
- Split shared form controls into `components/` when screens start repeating UI.
- Add `services/` if map, matching, or chat APIs become backend-driven.
