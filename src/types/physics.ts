export interface ConfettiConfiguration {
	size: number
	count: number
	maxParticles: number
	launchSpeed: number
	upwardLift: number
	gravity: number
	drag: number
	fadeRate: number
}

export interface ConfettiParticle {
	x: number
	y: number
	velocityX: number
	velocityY: number
	rotation: number
	rotationSpeed: number
	scale: number
	opacity: number
	fadeRate: number
	image: HTMLImageElement
}
