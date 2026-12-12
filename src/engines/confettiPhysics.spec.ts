import {describe, expect, it, vi} from 'vitest'
import {DEFAULT_CONFETTI_CONFIGURATION} from '../constants/physics'
import {spawnBurstParticles, spawnCelebrationFountain, stepAndRenderParticles} from './confettiPhysics'
import type {ConfettiParticle} from '../types/physics'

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

	it('does not spawn particles when loadedImages is empty', () => {
		const particles: ConfettiParticle[] = []
		spawnBurstParticles(particles, [], 100, 100, 10, DEFAULT_CONFETTI_CONFIGURATION)
		spawnCelebrationFountain(particles, [], 800, 600, DEFAULT_CONFETTI_CONFIGURATION)
		expect(particles).toHaveLength(0)
	})

	it('enforces maxParticles when positive and allows unlimited particles when zero', () => {
		const cappedParticles: ConfettiParticle[] = []
		const cappedConfig = {...DEFAULT_CONFETTI_CONFIGURATION, maxParticles: 6}

		spawnBurstParticles(cappedParticles, [mockImage], 100, 100, 10, cappedConfig)
		expect(cappedParticles).toHaveLength(6)

		const uncappedParticles: ConfettiParticle[] = []
		const uncappedConfig = {...DEFAULT_CONFETTI_CONFIGURATION, maxParticles: 0}

		spawnBurstParticles(uncappedParticles, [mockImage], 100, 100, 250, uncappedConfig)
		expect(uncappedParticles).toHaveLength(250)
	})

	it('spawns celebration fountain particles from both bottom corners aiming upward', () => {
		const particles: ConfettiParticle[] = []
		const configuration = {...DEFAULT_CONFETTI_CONFIGURATION, celebrationFountainCount: 11}

		spawnCelebrationFountain(particles, [mockImage], 1000, 800, configuration)
		expect(particles).toHaveLength(11)

		const leftSide = particles.filter((particle) => particle.x < 500)
		const rightSide = particles.filter((particle) => particle.x > 500)
		expect(leftSide).toHaveLength(6)
		expect(rightSide).toHaveLength(5)
		expect(particles.every((particle) => particle.velocityY < 0)).toBe(true)
	})

	it('removes particles when opacity hits zero or when they fall below the viewport', () => {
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

	it('clamps large frame deltas so background tabs never teleport particles', () => {
		const context = createMockContext()
		const buildParticle = (): ConfettiParticle => ({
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

		const tabSwitchList = [buildParticle()]
		const maxStepList = [buildParticle()]

		stepAndRenderParticles(context, tabSwitchList, 800, 800, 10000, DEFAULT_CONFETTI_CONFIGURATION)
		stepAndRenderParticles(context, maxStepList, 800, 800, 50, DEFAULT_CONFETTI_CONFIGURATION)

		expect(tabSwitchList[0].y).toBeCloseTo(maxStepList[0].y, 5)
		expect(tabSwitchList[0].opacity).toBeCloseTo(maxStepList[0].opacity, 5)
	})
})
