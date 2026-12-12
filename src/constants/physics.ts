import type {ConfettiConfiguration} from '../types/physics'

export const DEFAULT_CONFETTI_CONFIGURATION: ConfettiConfiguration = {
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
