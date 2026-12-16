# Arah Tic Tac Toe

A lightweight, offline-first 3×3 Tic Tac Toe game built with Expo, React Native and TypeScript.

## Features
- Local two-player mode
- Play against the computer with Easy, Medium and Hard difficulty
- Score tracking for X, O and draws
- Recent match history
- Light and dark appearance
- No account, backend or network connection required

## Run locally
```bash
npm install
npx expo start
```

## Android builds
```bash
npx eas build --platform android --profile preview      # installable APK for testing
npx eas build --platform android --profile production   # .aab for Google Play
```

See [PUBLISHING.md](PUBLISHING.md) for the full Google Play release checklist.

The Android application ID is `com.arah.tictactoe`.
