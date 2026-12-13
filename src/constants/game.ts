import type {GameSettings} from '../types/game'
import {DEFAULT_CONFETTI_CONFIGURATION} from './physics'

export const SETTINGS_STORAGE_KEY = 'tapper-settings'
export const HIGH_SCORE_STORAGE_PREFIX = 'tapper-high-score'

export const DURATION_CHOICES = [5, 10, 30, -1] as const

export const AUTO_CLICKER_TPS_THRESHOLD = 35
export const COUNTDOWN_START_NUMBER = 3
export const COUNTDOWN_STEP_MILLISECONDS = 650
export const TIMER_TICK_MILLISECONDS = 30
export const HAPTIC_PULSE_MILLISECONDS = 10
export const COPY_FEEDBACK_MILLISECONDS = 2500
export const DEFAULT_RECORD_TARGET = 88

export const DEFAULT_GAME_SETTINGS: GameSettings = {
	gameplay: {
		playtime: 5,
		antiCheat: true,
	},
	interface: {
		scoringTiers: true,
		progressRing: true,
		screenWideTap: true,
		countdownPhase: true,
		tpsBreakdown: true,
		challengeShare: true,
	},
	feedback: {
		soundEffects: true,
		haptics: true,
	},
	confetti: {
		style: 'images',
		size: DEFAULT_CONFETTI_CONFIGURATION.size,
		count: DEFAULT_CONFETTI_CONFIGURATION.count,
		particleCap: true,
		celebrationFountainCount: DEFAULT_CONFETTI_CONFIGURATION.celebrationFountainCount,
	},
	physics: {
		speed: 5,
		lift: 5,
		gravity: 4,
		airResistance: 3,
		fadeSeconds: 2.0,
	},
}
