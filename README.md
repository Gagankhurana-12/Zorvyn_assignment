# FinanceCompanion

FinanceCompanion is a mobile personal finance app built with React Native and Expo. It helps users track income and expenses, monitor savings goals, and view spending insights from a clean, tab-based experience.

## Highlights

- Dashboard with balance, income, expense, and category summaries
- Full transaction flow: add, edit, delete, filter, and search
- Savings goals with progress tracking and contribution updates
- Insights screen for category-level analysis and trends
- Local persistence using AsyncStorage
- Smooth tab navigation and custom themed UI

## Tech Stack

- React Native + Expo (SDK 54)
- TypeScript
- Redux Toolkit + React Redux
- React Navigation (bottom tabs + stack)
- AsyncStorage for local data
- date-fns for date utilities

## Project Structure

```text
src/
  components/        Reusable app UI components
  navigation/        Root tab and stack navigator
  screens/           App screens (Home, Transactions, Goals, Insights, Settings)
  services/          Storage and persistence layer
  store/             Redux store and slices
  theme/             Theme tokens and color system
  types/             Shared TypeScript types
  utils/             Helpers and finance calculations
```

## Prerequisites

- Node.js 18+
- npm 9+
- Expo account (for EAS builds)

## Local Development

```bash
npm install
npm start
```

Expo shortcuts in the running terminal:

- `a` to open Android
- `i` to open iOS (macOS)
- `w` to open web

## Available Scripts

```bash
npm start
npm run android
npm run ios
npm run web
npm run lint
```

## Android Build (APK)

This project is already configured for EAS builds.

1. Install and log in:

```bash
npm install -g eas-cli
npx eas-cli login
```

2. Build APK using preview profile:

```bash
npx eas-cli build -p android --profile preview
```

3. Build AAB for Play Store release:

```bash
npx eas-cli build -p android --profile production
```

## Current Deployment Links

- Build page: https://expo.dev/accounts/gagan2006/projects/FinanceCompanion/builds/a07cc463-af02-40f9-bc61-ba3833accf91
- APK download: https://expo.dev/artifacts/eas/kPqCdYBk4PHwadXnTFjCE6.apk

## Configuration Notes

- Android package id: `com.gagan.financecompanion`
- EAS project id is configured in app config under `expo.extra.eas.projectId`
- Build profiles are defined in `eas.json`

## Core Screens

- Home: financial summary and recent activity
- Transactions: complete transaction CRUD with filters
- Goals: savings goal creation and progress updates
- Insights: spending analysis and trend summaries
- Settings: utility actions and app controls

## Data Persistence

All data is stored locally on-device using AsyncStorage. No backend is required for core functionality.

## Troubleshooting

If Metro has cache issues:

```bash
npx expo start --clear
```

If dependencies are out of sync:

```bash
PowerShell: Remove-Item -Recurse -Force node_modules, package-lock.json
macOS/Linux: rm -rf node_modules package-lock.json
npm install
```

## License

This project is for assignment and educational use.
