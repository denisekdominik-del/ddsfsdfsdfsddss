# Forma

A smart, highly personalized training planner for team sport athletes. Built with React Native + Expo. AI-assisted weekly plans powered by Claude.

## Design

Minimalist, Apple-style. Typography-first, monochrome base with one user-chosen accent. Soft cards (16px radius), subtle spring micro-interactions, haptic feedback on key actions. No gradients, no glassmorphism.

## Tech

- Expo SDK 51 + React Native + TypeScript
- Expo Router (file-based)
- AsyncStorage (local persistence)
- React Native Reanimated (animations)
- Claude API — `claude-sonnet-4-20250514` (plan generation)
- date-fns
- react-native-svg (custom charts and rings — chose hand-rolled minimalist visuals over `victory-native` to match the Apple-style aesthetic)

## Run

```bash
npm install
npm start
```

To enable real AI plan generation, set the Anthropic API key:

```bash
export EXPO_PUBLIC_ANTHROPIC_API_KEY=sk-ant-...
```

or put it in `app.json` under `expo.extra.anthropicApiKey`. Without a key, the app uses a deterministic mock planner so the UI is fully usable offline.

## Structure

```
app/                 # Expo Router screens
  (tabs)/            # Tabs: home, schedule, calendar, progress, settings
  onboarding/        # 5-step profile setup
  session/[id].tsx   # Session detail (mark complete, regenerate)
  generate.tsx       # AI plan generator (modal)
  session-types.tsx  # Customize session types (modal)
  add-session.tsx    # Quick-add team training (modal)
  edit-profile.tsx   # Edit athlete profile (modal)
components/          # Card, Button, Heading, LoadRing, charts, etc.
hooks/               # useTrainingStore, useTheme
services/            # aiService, storage
types/               # All data types
constants/           # Colors, defaults
```

## Data model

- `AthleteProfile` — name, sport, position, goal, fitness level, accent
- `SessionType` — fully customizable (name, emoji, color, intensity weight)
- `TrainingSession` — date, type, name, duration, intensity, exercises, completed
- Persisted to AsyncStorage under `@forma/state/v1`

## AI

The plan generator sends Claude:
- Athlete profile (sport, position, goal, fitness)
- Already-committed sessions for the week
- All user-defined session types (so Claude understands custom types)

Claude returns strict JSON: `{ days: [{ day, sessions: [{ name, type, duration, intensity, exercises }] }] }`. Streaming is supported — the modal shows the response as it arrives. Hard rules: no hard gym 24h before match, recovery after match, deload after 3+ hard days.

A single session can be regenerated at a new intensity from the session detail screen.
