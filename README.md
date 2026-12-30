# HabitSphere

A habit, wellness, and personal productivity workspace built with React, Vite, React Router, and Recharts. All data currently persists locally in `localStorage` under the `habitsphere-data` key.

> **Note:** The AI Assistant page currently runs in **demo mode** with local mock replies. Backend persistence, authentication, and live AI integration are planned for a future phase.

## Scripts

```bash
npm install      # Install dependencies
npm run dev      # Start Vite dev server
npm run build    # Build production bundle into dist/
npm run preview  # Preview production build locally
npm test         # Run Vitest + React Testing Library suite
```

## Project Structure

```text
src/
├── components/
│   ├── EntityForm.jsx      # Habit, goal, and task modal form with validation
│   ├── ErrorBoundary.jsx   # Graceful render error fallback
│   └── ui.jsx              # Shared UI primitives & accessible Modal
├── data/
│   ├── constants.js        # Routes, navigation, titles, colors, icons, helpers
│   └── seed.js             # Seed generator & non-destructive localStorage loader
├── pages/                  # Dashboard, My Habits, Calendar, Goals, Wellness,
│                           # Productivity, AI Assistant (demo), Analytics, Settings
├── test/setup.js           # Testing Library & jsdom setup
├── utils/
│   ├── metrics.js          # Pure streak, progress, trend & analytics selectors
│   └── metrics.test.js     # Unit tests for metric calculations
├── App.jsx                 # App shell, state & React Router routes
├── App.test.jsx            # Integration tests
├── main.jsx                # Root entry with ErrorBoundary & BrowserRouter
└── styles.css              # Custom CSS design system & dark mode
```

## Routes

- `/` — Dashboard
- `/habits` — My Habits
- `/calendar` — Habit Calendar (supports backfilling any date)
- `/goals` — Goals
- `/wellness` — Wellness trackers
- `/productivity` — Tasks & Pomodoro focus timer
- `/assistant` — AI Assistant (demo mode)
- `/analytics` — Data-driven Analytics
- `/settings` — Profile, notifications, and appearance
