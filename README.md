# Tapper
A fast-paced, mobile-first browser tapping game built with Vue 3, TypeScript, and Vite. Players race against the clock—or play in unlimited endurance mode—to achieve as many taps as possible, complete with custom image confetti bursts, pitch-rising Web Audio sound synthesis, rhythm sparklines, and shareable challenge links.

## Features
- **Flexible Round Durations:**  
  Switch seamlessly between **5-second**, **10-second**, and **30-second** sprints, or **Unlimited** mode with a live stopwatch and manual finish control. High scores are saved separately per preset and duration.
- **Delta-Time Image Confetti Engine:**  
  Hardware-accelerated HTML5 Canvas particle bursts with refresh-rate-independent physics (consistent across 60Hz and 120Hz displays), horizontal flutter, and customisable per-preset launch trajectories.
- **Synthesised Web Audio & Haptics:**  
  Zero-asset procedural sound effects (pitch-rising tap pops, countdown tones, and record fanfare) with automatic recovery after iOS/iPadOS screen lock interruptions, paired with optional mobile vibration feedback.
- **Taps-Per-Second Rhythm Sparkline:**  
  Post-round analytics displaying average speed, peak 500-millisecond burst speed, and a Scalable Vector Graphics rhythm graph.
- **Customisable Gameplay Toggles:**  
  In-app settings modal allowing players to toggle scoring tiers, countdown timers, screen-wide tap detection, circular progress rings, 200-particle performance caps, and auto-clicker detection (>35 taps per second).
- **Shareable Challenge Links:**  
  Generate one-click challenge links (`?challenge=<score>&name=<player>`) that display a friend's target score on the start screen.
- **Progressive Web Application Ready:**  
  Configured with `manifest.webmanifest`, Apple full-screen meta tags, safe-area padding, and multi-touch zoom prevention for smooth Home Screen play on iPad and mobile devices.

## Customising Presets & Confetti
### Adding Artwork & Home Screen Icons
- **Confetti Artwork:** Place `.png`, `.webp`, or `.svg` images inside `src/assets/confetti/<folder>/`. Vite bundles them automatically via `import.meta.glob`.
- **Home Screen Icons:** Place `icon-192.png` (192×192 pixels) and `icon-512.png` (512×512 pixels) inside the `public/` directory to supply icons for `public/manifest.webmanifest` and Apple Touch devices.

### Thematic Preset Settings
Each preset in `src/presets/` inherits `DEFAULT_GAME_SETTINGS` and groups options into five categories:
- **`gameplay`:** `playtime` (`5`, `10`, `30`, or `-1` for unlimited) and `antiCheat`.
- **`interface`:** `scoringTiers`, `progressRing`, `screenWideTap`, `countdownPhase`, `tpsBreakdown`, and `challengeShare`.
- **`feedback`:** `soundEffects` and `haptics`.
- **`confetti`:** `size` (base pixel size, clamped `16–256`), `count` (particles per tap, clamped `1–50`), `particleCap` (200-particle limit), and `celebrationFountainCount` (corner fountain count on new records, clamped `0–150`).
- **`physics`:** Human-readable scales (`1–10`) and real-second durations converted automatically into refresh-rate-independent 60Hz simulation units.

### Confetti Physics Reference
All `1–10` scales are clamped safely inside `src/engines/confettiPhysics.ts` so extreme values never break the simulation:

| Setting | Scale / Range | Engine Mapping | Visual Effect on Confetti |
| :--- | :--- | :--- | :--- |
| **`speed`** | `1` – `10` (default `5`) | `launchSpeed`: `3.0` → `13.5` | Controls initial outward explosion speed.<br>Higher values scatter particles wider across the screen; lower values keep them clustered near your finger. |
| **`lift`** | `1` – `10` (default `5`) | `upwardLift`: `0.0` → `5.5` | Adds an extra upward vertical kick on spawn.<br>Higher values launch particles steeply toward the top edge; `1` creates an even circular ring around your tap. |
| **`gravity`** | `1` – `10` (default `4`) | `gravity`: `0.04` → `0.40` | Downward acceleration per 60Hz frame.<br>Higher values make particles peak quickly and drop heavily; lower values leave them hanging weightlessly near the top of their arc. |
| **`airResistance`** | `1` – `10` (default `3`) | `drag`: `0.995` → `0.940` | Controls air thickness (higher means stronger braking).<br>High values cause particles to burst out fast, then abruptly slow down and hover like feathers or snow. |
| **`fadeSeconds`** | `0.3s` – `10.0s` (default `2.0s`) | `fadeRate`: `1 / (seconds × 60)` | Real-time duration until a particle fades to complete transparency.<br>Shorter values keep the screen clean during ultra-fast tapping; longer values let particles drift off the bottom edge. |

#### Physics variables explained
##### `launchSpeed` (Default: 7.5)
- What it does: Controls the initial radial "explosion" speed of each particle in all directions (both sideways and up/down) at the exact moment you tap.
- Increasing it (12.0+): Particles shoot out in a much wider, more energetic burst across the screen.
- Decreasing it (3.0–4.0): Particles stay tightly clustered right around your finger instead of spreading outward.

##### `upwardLift` (Default: 2.5)
- What it does: Adds an extra vertical upward kick on top of launchSpeed, countering the downward half of the explosion cone so particles arc upward instead of immediately shooting down.
- Increasing it (5.0+): Every particle shoots steeply toward the top of the screen, creating a tall fountain effect even when launchSpeed is low.
- Decreasing it (0.0): Particles explode evenly in a circular ring around your finger—half going up, half going straight down.

##### `gravity` (Default: 0.16)
- What it does: Constant downward acceleration added every frame (normalised to 60 frames per second), pulling rising particles to a halt and accelerating them toward the bottom of the screen.
- Increasing it (0.35–0.50): Particles feel heavy—they peak quickly and drop like stones.
- Decreasing it (0.04–0.08): Particles feel weightless, hanging in the air near the top of their arc before drifting down slowly.

##### `drag` (Default: 0.985)
- What it does: Air resistance multiplied against a particle's velocity on every frame (1.0 means zero air friction; lower numbers mean thicker air). Because it multiplies velocity every frame, tiny changes near 1.0 have a dramatic effect.
- Increasing it toward 1.0 (0.995): Particles slice through the air smoothly with very little slowdown, travelling much farther and falling faster.
- Decreasing it (0.92–0.95): Particles burst out fast, then abruptly "hit a wall of air" and hover gently like feathers or snow.

##### `fadeRate` (Default: 0.008)
- What it does: How much opacity (from 1.0 down to 0.0) each particle loses per 60Hz frame. At 0.008, a particle takes roughly 125 frames (~2 seconds) to vanish completely.
- Increasing it (0.02–0.03): Particles vanish rapidly in under a second—useful during ultra-fast tapping so the screen never feels cluttered.
- Decreasing it (0.002–0.004): Particles linger for 4 to 8 seconds, drifting all the way off the bottom edge of the screen before fading out.

## Local Development
### Project Architecture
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

### Getting Started
#### Prerequisites
- **Node.js** (version 18 or newer recommended)
- **pnpm** (or your preferred Node package manager)

#### Installation & Development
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

### URL Query Parameters
The application supports optional URL query parameters to customise challenges and hidden presets:

| Parameter | Description | Example |
| :--- | :--- | :--- |
| `challenge` | Target score a player must beat to shatter the record | `?challenge=92` |
| `name` | Challenger's display name shown alongside the target score | `?challenge=92&name=Alex` |
| `preset` | Loads a specific preset configuration (`bolt`, `basti`, or `bmmr`) | `?preset=bmmr` |

### Customising Presets & Confetti
1. **Adding Confetti Artwork:** Place `.png`, `.webp`, or `.svg` images inside `src/assets/confetti/<folder>/`. Vite bundles them automatically via `import.meta.glob`.
2. **Creating a New Preset:** Add a new preset builder in `src/presets/`, register it inside `PRESETS` in `src/presets/index.ts`, and optionally provide a `confetti` override block (`size`, `count`, `launchSpeed`, `upwardLift`, `gravity`, `drag`, `fadeRate`) to tailor the particle trajectory.
3. **Home Screen Icons:** Place `icon-192.png` (192×192 pixels) and `icon-512.png` (512×512 pixels inside the `public/` directory to supply icons for `public/manifest.webmanifest` and Apple Touch devices.
