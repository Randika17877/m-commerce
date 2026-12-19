# M-Commerce

An Expo / React Native mobile commerce application with Firebase authentication, backend API integration, and PayHere payment checkout.

## Tech Stack

- **Framework:** Expo (`~58.1.4`) & React Native (`0.88.2`)
- **Navigation:** `@react-navigation/native` & `@react-navigation/native-stack`
- **Authentication:** Firebase (`firebase`) + `expo-secure-store`
- **Payments:** PayHere (`@payhere/payhere-mobilesdk-reactnative`)
- **Language:** TypeScript

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env` (Firebase configuration keys such as `EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_APP_ID`, `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`, `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `EXPO_PUBLIC_FIREBASE_PROJECT_ID`, and `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`).

3. Update the backend API base URL in `src/config/api.ts` if needed.

4. Start the development server:
   ```bash
   npx expo start
   ```

## Scripts

- `npm start` (`expo start`) — Start the Expo dev server
- `npm run android` (`expo run:android`) — Build and run on Android (required for native modules like PayHere)
- `npm run ios` (`expo run:ios`) — Build and run on iOS
- `npm run web` (`expo start --web`) — Start the web target
- `npm run lint` (`expo lint`) — Run Expo linter
- `npx tsc --noEmit` — Run TypeScript typechecking
