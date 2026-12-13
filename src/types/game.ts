import type {ConfettiStyle} from './physics'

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
	style: ConfettiStyle
	size: number
	count: number
	particleCap: boolean
	celebrationFountainCount: number
}

export interface PhysicsSettings {
	speed: number          // 1 to 10 scale
	lift: number           // 1 to 10 scale
	gravity: number        // 1 to 10 scale
	airResistance: number  // 1 to 10 scale (higher = thicker air)
	fadeSeconds: number    // Duration in seconds until fully transparent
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
