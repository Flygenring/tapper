import type {ConfettiSettings, PhysicsSettings} from '../types/game'
import type {ConfettiConfiguration, ConfettiParticle, ConfettiStyle} from '../types/physics'
import {drawArcaneRune, drawGeometricShape, RUNE_PALETTE, RUNE_VARIANT_COUNT, SHAPE_PALETTE, SHAPE_VARIANT_COUNT} from './particleDrawers'

const TARGET_FRAME_MILLISECONDS = 1000 / 60
const MAXIMUM_DELTA_MILLISECONDS = 50
const FRAMES_PER_SECOND_BASELINE = 60

function clamp(value: number, minimum: number, maximum: number): number {
	return Math.min(maximum, Math.max(minimum, value))
}

function mapScale(scaleValue: number, minimumOutput: number, maximumOutput: number): number {
	const clamped = clamp(scaleValue, 1, 10)
	const ratio = (clamped - 1) / 9
	return minimumOutput + ratio * (maximumOutput - minimumOutput)
}

export function resolveConfettiConfiguration(
	confetti: ConfettiSettings,
	physics: PhysicsSettings,
	defaultMaxParticles: number
): ConfettiConfiguration {
	const safeFadeSeconds = clamp(physics.fadeSeconds, 0.3, 10)

	return {
		style: confetti.style,
		size: clamp(confetti.size, 16, 256),
		count: clamp(Math.round(confetti.count), 1, 50),
		maxParticles: confetti.particleCap ? defaultMaxParticles : 0,
		celebrationFountainCount: clamp(Math.round(confetti.celebrationFountainCount), 0, 150),
		launchSpeed: mapScale(physics.speed, 3.0, 13.5),
		upwardLift: mapScale(physics.lift, 0.0, 5.5),
		gravity: mapScale(physics.gravity, 0.04, 0.4),
		drag: mapScale(physics.airResistance, 0.995, 0.94),
		fadeRate: 1 / (safeFadeSeconds * FRAMES_PER_SECOND_BASELINE),
	}
}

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

function resolveActiveStyle(
	requestedStyle: ConfettiStyle,
	loadedImages: HTMLImageElement[]
): ConfettiStyle {
	if(requestedStyle === 'images' && loadedImages.length === 0) {
		return 'shapes'
	}
	return requestedStyle
}

function createParticleVisuals(
	activeStyle: ConfettiStyle,
	loadedImages: HTMLImageElement[]
): Pick<ConfettiParticle, 'style' | 'shapeIndex' | 'color' | 'image'> {
	if(activeStyle === 'images' && loadedImages.length > 0) {
		return {
			style: 'images',
			shapeIndex: 0,
			color: '#ffffff',
			image: loadedImages[Math.floor(Math.random() * loadedImages.length)],
		}
	}

	if(activeStyle === 'runes') {
		return {
			style: 'runes',
			shapeIndex: Math.floor(Math.random() * RUNE_VARIANT_COUNT),
			color: RUNE_PALETTE[Math.floor(Math.random() * RUNE_PALETTE.length)],
			image: null,
		}
	}

	return {
		style: 'shapes',
		shapeIndex: Math.floor(Math.random() * SHAPE_VARIANT_COUNT),
		color: SHAPE_PALETTE[Math.floor(Math.random() * SHAPE_PALETTE.length)],
		image: null,
	}
}

export function spawnBurstParticles(
	particles: ConfettiParticle[],
	loadedImages: HTMLImageElement[],
	originX: number,
	originY: number,
	burstCount: number,
	configuration: ConfettiConfiguration
): void {
	if (configuration.style === 'none') return
	const activeStyle = resolveActiveStyle(configuration.style, loadedImages)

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
			swayPhase: Math.random() * Math.PI * 2,
			swaySpeed: 0.04 + Math.random() * 0.04,
			scale: 0.85 + Math.random() * 0.45,
			opacity: 1,
			fadeRate: configuration.fadeRate * (0.75 + Math.random() * 0.5),
			...createParticleVisuals(activeStyle, loadedImages),
		})
	}
}

export function spawnCelebrationFountain(
	particles: ConfettiParticle[],
	loadedImages: HTMLImageElement[],
	viewportWidth: number,
	viewportHeight: number,
	configuration: ConfettiConfiguration
): void {
	if (configuration.style === 'none') return
	const activeStyle = resolveActiveStyle(configuration.style, loadedImages)
	const totalParticles = configuration.celebrationFountainCount
	const halfCount = Math.ceil(totalParticles / 2)

	const emitters = [
		{
			originX: viewportWidth * 0.08,
			originY: viewportHeight + configuration.size * 0.25,
			baseAngle: -Math.PI * 0.32,
			count: halfCount,
		},
		{
			originX: viewportWidth * 0.92,
			originY: viewportHeight + configuration.size * 0.25,
			baseAngle: -Math.PI * 0.68,
			count: totalParticles - halfCount,
		},
	]

	for(const emitter of emitters) {
		for(let index = 0; index < emitter.count; index++) {
			if(configuration.maxParticles > 0 && particles.length >= configuration.maxParticles) {
				particles.shift()
			}

			const angle = emitter.baseAngle + (Math.random() - 0.5) * 0.45
			const speed = configuration.launchSpeed * (1.35 + Math.random() * 0.75)

			particles.push({
				x: emitter.originX,
				y: emitter.originY,
				velocityX: Math.cos(angle) * speed,
				velocityY: Math.sin(angle) * speed - configuration.upwardLift * 1.6,
				rotation: Math.random() * Math.PI * 2,
				rotationSpeed: (Math.random() - 0.5) * 0.14,
				swayPhase: Math.random() * Math.PI * 2,
				swaySpeed: 0.04 + Math.random() * 0.04,
				scale: 0.9 + Math.random() * 0.5,
				opacity: 1,
				fadeRate: configuration.fadeRate * (0.65 + Math.random() * 0.35),
				...createParticleVisuals(activeStyle, loadedImages),
			})
		}
	}
}

export function stepAndRenderParticles(
	context: CanvasRenderingContext2D,
	particles: ConfettiParticle[],
	viewportWidth: number,
	viewportHeight: number,
	deltaMilliseconds: number,
	configuration: ConfettiConfiguration
): void {
	if(particles.length === 0) return;
	context.clearRect(0, 0, viewportWidth, viewportHeight)

	const clampedDelta = Math.min(deltaMilliseconds, MAXIMUM_DELTA_MILLISECONDS)
	const timeScale = clampedDelta / TARGET_FRAME_MILLISECONDS
	const frameDrag = Math.pow(configuration.drag, timeScale)

	for (let index = particles.length - 1; index >= 0; index--) {
		const particle = particles[index]

		particle.velocityX *= frameDrag
		particle.velocityY = particle.velocityY * frameDrag + configuration.gravity * timeScale
		particle.swayPhase += particle.swaySpeed * timeScale

		const horizontalFlutter = Math.sin(particle.swayPhase) * 0.6 * timeScale
		particle.x += particle.velocityX * timeScale + horizontalFlutter
		particle.y += particle.velocityY * timeScale
		particle.rotation += particle.rotationSpeed * timeScale
		particle.opacity -= particle.fadeRate * timeScale

		if (particle.opacity <= 0 || particle.y > viewportHeight + configuration.size) {
			particles.splice(index, 1)
			continue
		}

		context.save()
		context.globalAlpha = Math.max(0, particle.opacity)
		context.translate(particle.x, particle.y)
		context.rotate(particle.rotation)

		const drawSize = configuration.size * particle.scale
		if (particle.style === 'images' && particle.image) {
			context.drawImage(particle.image, -drawSize / 2, -drawSize / 2, drawSize, drawSize)
		} else if (particle.style === 'runes') {
			drawArcaneRune(context, particle.shapeIndex, drawSize, particle.color)
		} else {
			drawGeometricShape(context, particle.shapeIndex, drawSize, particle.color)
		}
		context.restore()
	}
}
