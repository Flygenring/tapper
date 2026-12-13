export type GameState = 'start' | 'countdown' | 'playing' | 'finished'

export interface GameplaySettings {
	playtime: number
	antiCheat: boolean
}

export interface InterfaceSettings {
	scoringTiers: boolean
	progressRing: boolean
	screenWideTap: boolean
	countdownPhase: boolean
	tpsBreakdown: boolean
	challengeShare: boolean
}

export interface FeedbackSettings {
	soundEffects: boolean
	haptics: boolean
}

export interface ConfettiSettings {
	size: number
	count: number
	particleCap: boolean
	celebrationFountainCount: number
}

export interface PhysicsSettings {
	launchSpeed: number
	upwardLift: number
	gravity: number
	drag: number
	fadeRate: number
}

export interface GameSettings {
	gameplay: GameplaySettings
	interface: InterfaceSettings
	feedback: FeedbackSettings
	confetti: ConfettiSettings
	physics: PhysicsSettings
}

export interface ScoreRank {
	title: string
	perk: string
}

export interface ChallengeTarget {
	name: string
	score: number
}
