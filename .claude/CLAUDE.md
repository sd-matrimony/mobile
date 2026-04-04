# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**sdm-mobile** — A React Native / Expo app using Expo Router for file-based routing and NativeWind v5 for Tailwind CSS styling. Currently in early scaffolding phase (tabs layout removed, root layout in place).

## Commands

```bash
pnpm start          # Start Expo dev server (opens in Expo Go)
pnpm android        # Start with Android emulator
pnpm ios            # Start with iOS simulator
pnpm web            # Start web version
pnpm lint           # Run ESLint via expo lint
```

## Architecture

### Routing

Uses **Expo Router** (file-based routing). All routes live under `app/`. The entry point is `expo-router/entry` (set in `package.json#main`).

- `app/_layout.tsx` — Root layout; wraps the app with `ThemeProvider` from React Navigation, imports `global.css` for NativeWind.
- Typed routes are enabled (`experiments.typedRoutes: true` in `app.json`).
- React Compiler is enabled (`experiments.reactCompiler: true`).

### Styling

**NativeWind v5** (Tailwind CSS for React Native) is the primary styling system.

- `app/global.css` — Tailwind entry point, imported in the root layout.
- `metro.config.js` wraps Metro with `withNativewind`.
- `postcss.config.mjs` uses `@tailwindcss/postcss`.
- Use Tailwind classes via `className` prop. Avoid `StyleSheet.create` for new code unless Tailwind can't express the style.

### Theme / Colors

- `constants/theme.ts` exports `Colors` (light/dark palettes) and `Fonts` (platform-specific font stacks).
- `hooks/use-color-scheme.ts` re-exports `useColorScheme` from `react-native` (`.web.ts` variant exists for web).
- `hooks/use-theme-color.ts` consumes `Colors` to resolve the correct color for the active scheme.
- Themed primitives live in `components/themed-text.tsx` and `components/themed-view.tsx`.

### Path Alias

`@/*` maps to the repo root (e.g. `@/hooks/use-color-scheme`, `@/constants/theme`).

### Platform-specific files

Expo's platform extension convention is used: `.ios.tsx` files override `.tsx` for iOS builds (e.g. `components/ui/icon-symbol.ios.tsx`).

## Key Config

| File | Purpose |
|---|---|
| `app.json` | Expo config — scheme `myapp`, New Architecture enabled, EAS project ID |
| `tsconfig.json` | Strict mode, `@/*` path alias |
| `metro.config.js` | NativeWind Metro wrapper |
| `postcss.config.mjs` | Tailwind PostCSS plugin |
| `nativewind-env.d.ts` | NativeWind type augmentations |
