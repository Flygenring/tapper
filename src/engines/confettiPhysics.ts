import type {ConfettiConfiguration, ConfettiParticle} from '../types/physics'

export function preloadImageSources(sources: string[]): Promise<HTMLImageElement[]> {
	const loaders = sources.map(
		(source) =>
			new Promise<HTMLImageElement | null>((resolve) => {
				const image = new Image()
				image.onload = () => resolve(image)
				image.onerror = () => resolve(null)
				image.src = source
			})
	)

	return Promise.all(loaders).then((results) =>
		results.filter((image): image is HTMLImageElement => image !== null)
	)
}

export function spawnBurstParticles(
	particles: ConfettiParticle[],
	loadedImages: HTMLImageElement[],
	originX: number,
	originY: number,
	burstCount: number,
	configuration: ConfettiConfiguration
): void {
	if(loadedImages.length === 0) return

	for(let index = 0; index < burstCount; index++) {
		if(configuration.maxParticles > 0 && particles.length >= configuration.maxParticles) {
			particles.shift()
		}

		const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9
		const speed = configuration.launchSpeed * (0.7 + Math.random() * 0.7)

		particles.push({
			x: originX,
			y: originY,
			velocityX: Math.cos(angle) * speed,
			velocityY: Math.sin(angle) * speed - configuration.upwardLift,
			rotation: Math.random() * Math.PI * 2,
			rotationSpeed: (Math.random() - 0.5) * 0.1,
			scale: 0.85 + Math.random() * 0.45,
			opacity: 1,
			fadeRate: configuration.fadeRate * (0.75 + Math.random() * 0.5),
			image: loadedImages[Math.floor(Math.random() * loadedImages.length)],
		})
	}
}

export function stepAndRenderParticles(
	context: CanvasRenderingContext2D,
	particles: ConfettiParticle[],
	viewportWidth: number,
	viewportHeight: number,
	configuration: ConfettiConfiguration
): void {
	context.clearRect(0, 0, viewportWidth, viewportHeight)

	for(let index = particles.length - 1; index >= 0; index--) {
		const particle = particles[index]

		particle.velocityX *= configuration.drag
		particle.velocityY = particle.velocityY * configuration.drag + configuration.gravity
		particle.x += particle.velocityX
		particle.y += particle.velocityY
		particle.rotation += particle.rotationSpeed
		particle.opacity -= particle.fadeRate

		if(particle.opacity <= 0 || particle.y > viewportHeight + configuration.size) {
			particles.splice(index, 1)
			continue
		}

		context.save()
		context.globalAlpha = Math.max(0, particle.opacity)
		context.translate(particle.x, particle.y)
		context.rotate(particle.rotation)

		const drawSize = configuration.size * particle.scale
		context.drawImage(particle.image, -drawSize / 2, -drawSize / 2, drawSize, drawSize)
		context.restore()
	}
}
