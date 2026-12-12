# Tapper
A fast-paced, mobile-first browser tapping game built with Vue 3, TypeScript, and Vite. Players race against the clock—or play in unlimited endurance mode—to achieve as many taps as possible, complete with custom image confetti bursts, pitch-rising Web Audio sound synthesis, rhythm sparklines, and shareable challenge links.

## Features
* **Flexible Round Durations:**  
  Switch seamlessly between **5-second**, **10-second**, and **30-second** sprints, or **Unlimited** mode with a live stopwatch and manual finish control. High scores are saved separately per preset and duration.
* **Delta-Time Image Confetti Engine:**  
  Hardware-accelerated HTML5 Canvas particle bursts with refresh-rate-independent physics (consistent across 60Hz and 120Hz displays), horizontal flutter, and customisable per-preset launch trajectories.
* **Synthesised Web Audio & Haptics:**  
  Zero-asset procedural sound effects (pitch-rising tap pops, countdown tones, and record fanfare) with automatic recovery after iOS/iPadOS screen lock interruptions, paired with optional mobile vibration feedback.
* **Taps-Per-Second Rhythm Sparkline:**  
  Post-round analytics displaying average speed, peak 500-millisecond burst speed, and a Scalable Vector Graphics rhythm graph.
* **Customisable Gameplay Toggles:**  
  In-app settings modal allowing players to toggle scoring tiers, countdown timers, screen-wide tap detection, circular progress rings, 200-particle performance caps, and auto-clicker detection (>35 taps per second).
* **Shareable Challenge Links:**  
  Generate one-click challenge links (`?challenge=<score>&name=<player>`) that display a friend's target score on the start screen.
* **Progressive Web Application Ready:**  
  Configured with `manifest.webmanifest`, Apple full-screen meta tags, safe-area padding, and multi-touch zoom prevention for smooth Home Screen play on iPad and mobile devices.

## Project Architecture
The codebase separates pure TypeScript data and simulation engines from reactive Vue state and user interface components:

```text
src/
├── types/                  # TypeScript interfaces and type definitions
│   ├── game.ts             # Round states, settings, ranks, and challenge targets
│   ├── preset.ts           # Preset themes, copy, and confetti overrides
│   └── physics.ts          # Particle and physics configuration contracts
│
├── constants/              # Game thresholds, durations, audio, and physics defaults
│   ├── game.ts             # Storage keys, duration choices, and timer intervals
│   ├── physics.ts          # Default confetti physics and sparkline bucket sizing
│   └── audio.ts            # Web Audio frequencies, gain levels, and fanfare notes
│
├── presets/                # Theme, copy, and default setting configurations
│   ├── index.ts            # Preset registry and query-parameter resolver
│   ├── bolt.ts             # Default food-delivery theme
│   ├── basti.ts            # Danish-language preset
│   └── bmmr.ts             # Dungeon magic-resistance endurance preset
│
├── engines/                # Framework-independent logic and simulations
│   ├── confettiPhysics.ts  # Image preloading, particle spawning, and delta-time rendering
│   ├── soundEngine.ts      # Web Audio synthesiser and visibility-change recovery
│   └── challengeCodec.ts   # Query-string parsing and challenge URL builder
│
├── composables/            # Reactive Vue state wrappers
│   ├── useGameSession.ts   # High-precision round timer, scoring, and rank calculation
│   ├── useGameSettings.ts  # Reactive feature toggles and localStorage synchronisation
│   └── useSoundEffects.ts  # Shared sound engine composable
│
├── components/
│   ├── views/              # Full-screen game phases (Start, Countdown, Playing, Results)
│   ├── sections/           # Self-contained blocks (Header, SettingsModal, Sparkline, Confetti)
│   └── primitives/         # Reusable controls (TapCircleButton, ProgressRing, ToggleSwitch, PillSwitcher)
│
├── App.vue                 # Top-level layout shell and view orchestrator
├── main.ts                 # Application entry point and multi-touch gesture locks
└── style.css               # Global resets, viewport locks, and typography
```

## Getting Started
### Prerequisites
* **Node.js** (version 18 or newer recommended)
* **pnpm** (or your preferred Node package manager)

### Installation & Development
```bash
# Install dependencies
pnpm install

# Start the local development server
pnpm run dev

# Type-check and build for production
pnpm run build

# Preview the production bundle locally
pnpm run preview
```

## URL Query Parameters
The application supports optional URL query parameters to customise challenges and hidden presets:

| Parameter | Description | Example |
| :--- | :--- | :--- |
| `challenge` | Target score a player must beat to shatter the record | `?challenge=92` |
| `name` | Challenger's display name shown alongside the target score | `?challenge=92&name=Alex` |
| `preset` | Loads a specific preset configuration (`bolt`, `basti`, or `bmmr`) | `?preset=bmmr` |

## Customising Presets & Confetti
1. **Adding Confetti Artwork:** Place `.png`, `.webp`, or `.svg` images inside `src/assets/confetti/<folder>/`. Vite bundles them automatically via `import.meta.glob`.
2. **Creating a New Preset:** Add a new preset builder in `src/presets/`, register it inside `PRESETS` in `src/presets/index.ts`, and optionally provide a `confetti` override block (`size`, `count`, `launchSpeed`, `upwardLift`, `gravity`, `drag`, `fadeRate`) to tailor the particle trajectory.
3. **Home Screen Icons:** Place `icon-192.png` (192×192 pixels) and `icon-512.png` (512×512 pixels inside the `public/` directory to supply icons for `public/manifest.webmanifest` and Apple Touch devices.
