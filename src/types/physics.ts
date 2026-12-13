export type ConfettiStyle = 'images' | 'shapes' | 'runes' | 'none'

export interface ConfettiConfiguration {
	style: ConfettiStyle
	size: number
	count: number
	maxParticles: number
	launchSpeed: number
	upwardLift: number
	gravity: number
	drag: number
	fadeRate: number
	celebrationFountainCount: number
}

export interface ConfettiParticle {
	x: number
	y: number
	velocityX: number
	velocityY: number
	rotation: number
	rotationSpeed: number
	swayPhase: number
	swaySpeed: number
	scale: number
	opacity: number
	fadeRate: number
	style: ConfettiStyle
	shapeIndex: number
	color: string
	image: HTMLImageElement | null
}
