# US States Game

An interactive game where you try to name all 50 US states!

## Features

- 🗺️ Interactive map with state outlines (zoomable)
- ⏱️ Timer that starts when you begin playing
- 📝 Text input - press Enter to validate states
- ✅ States turn green when found
- 📊 Alphabetized table of found states (fixed 50-cell layout)
- 🎯 Rate limiting: 2 attempts per hour
- 🏆 Leaderboard with local storage (optional GitHub sync)
- 💾 Game state persists across page refreshes
- 🎨 Visual feedback: Dark green for last found, yellow for already-found states
- 🗺️ Alaska and Hawaii shown in inset boxes

## Features

- 🗺️ Interactive map with state outlines (zoomable)
- ⏱️ Timer that starts when you begin playing
- 📝 Text input with auto-complete suggestions
- ✅ States turn green when found
- 📊 Alphabetized table of found states
- 🎯 Auto-check feature - no need to press enter if the state name matches exactly

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build

```bash
npm run build
```

## How to Play

1. Start typing a state name in the input box
2. The timer starts automatically when you begin
3. If you type a correct state name, it will be automatically recognized (no need to press enter)
4. Found states will turn green on the map
5. Found states will appear in the alphabetized table
6. Try to find all 50 states!

## Technologies

- React
- Vite
- Leaflet (for maps)
- React-Leaflet

