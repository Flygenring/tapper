export type GameState = 'start' | 'countdown' | 'playing' | 'finished'

export interface GameSettings {
	playtime: number            // How long is the round
	scoringTiers: boolean       // Themed scoring milestone ranks
	soundEffects: boolean       // Audio cues for game mechanics
	haptics: boolean            // Mobile vibration pulses on tap
	progressRing: boolean       // SVG countdown ring around the TAP button
	screenWideTap: boolean      // Anywhere in <main> counts as a tap
	particleCap: boolean        // Cap active canvas particles at 200 for 60fps
	countdownPhase: boolean     // 3-2-1-GO! countdown before round starts
	tpsBreakdown: boolean       // Peak TPS & rhythm sparkline on results
	antiCheat: boolean          // Flag suspected auto-clickers
	challengeShare: boolean     // Show the challenge link
}

export interface ScoreRank {
	title: string
	perk: string
}

export interface ChallengeTarget {
	name: string
	score: number
}
