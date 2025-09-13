# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Commands

### Development
- `npm start` - Start Expo development server
- `npm run android` - Start on Android emulator
- `npm run ios` - Start on iOS simulator
- `npm run web` - Start web version
- `npm run lint` - Run ESLint

### Build & Deploy
- `npx eas build --platform android` - Build for Android
- `npx eas build --platform ios` - Build for iOS
- `npx eas submit --platform android` - Submit to Play Store
- `npx eas submit --platform ios` - Submit to App Store

### Project Management
- `npm run reset-project` - Reset to blank starter template

## Architecture Overview

This is an Expo React Native project using:

### Core Technologies
- **Expo SDK 54** with New Architecture enabled
- **Expo Router v6** for file-based navigation with typed routes
- **React Native 0.81.4** with React 19.1.0
- **TypeScript** with strict mode enabled

### Navigation Structure
- File-based routing using Expo Router
- Root layout at `app/_layout.tsx` with Stack navigation
- Tab navigation in `app/(tabs)/` with Home and Explore screens
- Modal screen at `app/modal.tsx`

### Key Features
- Dark/light theme support via `@react-navigation/native` themes
- Custom themed components in `components/` directory
- Reusable hooks for color scheme and theme management
- Platform-specific font definitions in `constants/theme.ts`

### Project Structure
```
app/                    # File-based routing
├── (tabs)/            # Tab navigation group
├── _layout.tsx        # Root layout with theme provider
└── modal.tsx          # Modal screen

components/            # Reusable UI components
├── ui/               # Core UI components
├── themed-*.tsx      # Theme-aware components
└── haptic-tab.tsx    # Custom tab with haptics

hooks/                # Custom React hooks
├── use-color-scheme.*# Color scheme detection
└── use-theme-color.ts# Theme color utilities

constants/            # App constants
└── theme.ts          # Color definitions and fonts

assets/               # Static assets (images, icons)
```

### HealthKit Integration
- **Library**: `@kingstinct/react-native-healthkit` for Apple Health access
- **Permissions**: Configured in app.json with usage descriptions
- **Service**: `services/healthkit.ts` handles data fetching and processing
- **Hook**: `hooks/use-sleep-data.ts` manages state and permissions
- **Component**: `components/sleep-tracker.tsx` displays sleep data UI
- **Requirement**: Needs custom dev client (not compatible with Expo Go)

### Development Notes
- Uses `@/*` path alias for imports (configured in tsconfig.json)
- Supports platform-specific files (`.ios.tsx`, `.web.ts`)
- ESLint configured with Expo's recommended rules
- EAS Build configured for development, preview, and production builds
- Automatic versioning enabled for production builds
- HealthKit features only work on iOS devices with Health app