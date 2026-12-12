import {describe, expect, it, vi} from 'vitest'
import {DEFAULT_CONFETTI_CONFIGURATION} from '../../src/constants/physics'
import {
	spawnBurstParticles,
	spawnCelebrationFountain,
	stepAndRenderParticles,
} from '../../src/engines/confettiPhysics'
import type {ConfettiParticle} from '../../src/types/physics'

function createMockContext(): CanvasRenderingContext2D {
	return {
		clearRect: vi.fn(),
		save: vi.fn(),
		restore: vi.fn(),
		translate: vi.fn(),
		rotate: vi.fn(),
		drawImage: vi.fn(),
		globalAlpha: 1,
	} as unknown as CanvasRenderingContext2D
}

describe('confettiPhysics', () => {
	const mockImage = {} as HTMLImageElement

	it('does nothing when no images are loaded', () => {
		const particles: ConfettiParticle[] = []
		spawnBurstParticles(particles, [], 100, 100, 10, DEFAULT_CONFETTI_CONFIGURATION)
		spawnCelebrationFountain(particles, [], 800, 600, DEFAULT_CONFETTI_CONFIGURATION)
		expect(particles).toHaveLength(0)
	})

	it('spawns the requested burst count and enforces the maximum particle cap', () => {
		const particles: ConfettiParticle[] = []
		const configuration = {...DEFAULT_CONFETTI_CONFIGURATION, maxParticles: 8}

		spawnBurstParticles(particles, [mockImage], 150, 200, 5, configuration)
		expect(particles).toHaveLength(5)

		spawnBurstParticles(particles, [mockImage], 150, 200, 6, configuration)
		expect(particles).toHaveLength(8)
	})

	it('spawns celebration fountain emitters near both bottom corners', () => {
		const particles: ConfettiParticle[] = []
		const configuration = {...DEFAULT_CONFETTI_CONFIGURATION, celebrationFountainCount: 10}

		spawnCelebrationFountain(particles, [mockImage], 1000, 800, configuration)
		expect(particles).toHaveLength(10)

		const leftParticles = particles.filter((particle) => particle.x < 500)
		const rightParticles = particles.filter((particle) => particle.x > 500)
		expect(leftParticles).toHaveLength(5)
		expect(rightParticles).toHaveLength(5)
		expect(particles.every((particle) => particle.velocityY < 0)).toBe(true)
	})

	it('removes particles once opacity reaches zero or they fall below the viewport', () => {
		const context = createMockContext()
		const particles: ConfettiParticle[] = [
			{
				x: 100,
				y: 100,
				velocityX: 0,
				velocityY: 0,
				rotation: 0,
				rotationSpeed: 0,
				swayPhase: 0,
				swaySpeed: 0,
				scale: 1,
				opacity: 0.005,
				fadeRate: 0.02,
				image: mockImage,
			},
			{
				x: 100,
				y: 950,
				velocityX: 0,
				velocityY: 5,
				rotation: 0,
				rotationSpeed: 0,
				swayPhase: 0,
				swaySpeed: 0,
				scale: 1,
				opacity: 1,
				fadeRate: 0.001,
				image: mockImage,
			},
		]

		stepAndRenderParticles(context, particles, 800, 800, 16.67, DEFAULT_CONFETTI_CONFIGURATION)
		expect(particles).toHaveLength(0)
	})

	it('clamps huge frame deltas so background tabs do not teleport particles', () => {
		const context = createMockContext()
		const createParticle = (): ConfettiParticle => ({
			x: 200,
			y: 200,
			velocityX: 4,
			velocityY: -5,
			rotation: 0,
			rotationSpeed: 0.1,
			swayPhase: 0,
			swaySpeed: 0,
			scale: 1,
			opacity: 1,
			fadeRate: 0.005,
			image: mockImage,
		})

		const clampedList = [createParticle()]
		const fiftyMillisecondList = [createParticle()]

		stepAndRenderParticles(context, clampedList, 800, 800, 5000, DEFAULT_CONFETTI_CONFIGURATION)
		stepAndRenderParticles(
			context,
			fiftyMillisecondList,
			800,
			800,
			50,
			DEFAULT_CONFETTI_CONFIGURATION
		)

		expect(clampedList[0].y).toBeCloseTo(fiftyMillisecondList[0].y, 5)
		expect(clampedList[0].opacity).toBeCloseTo(fiftyMillisecondList[0].opacity, 5)
	})
})
