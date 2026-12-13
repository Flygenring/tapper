import type {PhysicsSettings} from '../types/game'
import type {ConfettiConfiguration} from '../types/physics'

export const DEFAULT_CONFETTI_CONFIGURATION: ConfettiConfiguration = {
	style: 'images',
	size: 84,
	count: 5,
	maxParticles: 200,
	launchSpeed: 7.5,
	upwardLift: 2.5,
	gravity: 0.16,
	drag: 0.985,
	fadeRate: 0.008,
	celebrationFountainCount: 24,
}

export const SPARKLINE_BUCKET_MILLISECONDS = 500
export const PROGRESS_RING_RADIUS = 124

export function getConfettiFeelPhysics(
	feelId: Exclude<ConfettiFeelId, 'custom'>
): PhysicsSettings {
	const profile = CONFETTI_FEEL_PROFILES.find((entry) => entry.id === feelId)
	return {...(profile ?? CONFETTI_FEEL_PROFILES[1]).physics}
}

export type ConfettiFeelId = 'gentle' | 'standard' | 'bouncy' | 'floaty' | 'custom'

export interface ConfettiFeelProfile {
	id: Exclude<ConfettiFeelId, 'custom'>
	label: string
	physics: PhysicsSettings
}

export const CONFETTI_FEEL_PROFILES: ReadonlyArray<ConfettiFeelProfile> = [
	{
		id: 'gentle',
		label: 'Gentle',
		physics: {speed: 3, lift: 4, gravity: 3, airResistance: 6, fadeSeconds: 2.2},
	},
	{
		id: 'standard',
		label: 'Standard',
		physics: {speed: 5, lift: 5, gravity: 4, airResistance: 3, fadeSeconds: 2.0},
	},
	{
		id: 'bouncy',
		label: 'Bouncy',
		physics: {speed: 8, lift: 7, gravity: 7, airResistance: 2, fadeSeconds: 1.6},
	},
	{
		id: 'floaty',
		label: 'Floaty',
		physics: {speed: 6, lift: 8, gravity: 2, airResistance: 7, fadeSeconds: 3.2},
	},
]
