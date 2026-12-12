import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {SoundEngine} from './soundEngine'

describe('SoundEngine', () => {
	let mockState = 'running'
	let resumeSpy = vi.fn().mockResolvedValue(undefined)
	let closeSpy = vi.fn().mockResolvedValue(undefined)
	let constructorCount = 0
	let lastContextInstance: {onstatechange: (() => void) | null} | null = null

	beforeEach(() => {
		mockState = 'running'
		constructorCount = 0
		resumeSpy = vi.fn().mockResolvedValue(undefined)
		closeSpy = vi.fn().mockResolvedValue(undefined)

		class MockAudioContext {
			currentTime = 0
			destination = {}
			onstatechange: (() => void) | null = null

			constructor() {
				constructorCount++
				lastContextInstance = this
			}

			get state() {
				return mockState
			}

			resume = resumeSpy
			close = closeSpy

			createOscillator() {
				return {
					type: 'sine',
					frequency: {
						setValueAtTime: vi.fn(),
						exponentialRampToValueAtTime: vi.fn(),
					},
					connect: vi.fn(),
					start: vi.fn(),
					stop: vi.fn(),
				}
			}

			createGain() {
				return {
					gain: {
						setValueAtTime: vi.fn(),
						exponentialRampToValueAtTime: vi.fn(),
					},
					connect: vi.fn(),
				}
			}
		}

		vi.stubGlobal('AudioContext', MockAudioContext)
	})

	afterEach(() => {
		vi.unstubAllGlobals()
	})

	it('reuses a single running AudioContext across multiple sound effects', () => {
		const engine = new SoundEngine()
		engine.playTapPop(1)
		engine.playCountdownBeep(false)
		engine.playCountdownBeep(true)
		engine.playRecordFanfare()

		expect(constructorCount).toBe(1)
		expect(resumeSpy).not.toHaveBeenCalled()
	})

	it('resumes a suspended AudioContext automatically on user interaction', () => {
		mockState = 'suspended'
		const engine = new SoundEngine()
		engine.playTapPop(5)

		expect(resumeSpy).toHaveBeenCalledTimes(1)
	})

	it('closes and rebuilds the AudioContext after iOS screen-lock interruption', () => {
		const engine = new SoundEngine()
		engine.playTapPop(1)
		expect(constructorCount).toBe(1)

		mockState = 'interrupted'
		lastContextInstance?.onstatechange?.()

		mockState = 'running'
		engine.playTapPop(2)

		expect(closeSpy).toHaveBeenCalledTimes(1)
		expect(constructorCount).toBe(2)
	})

	it('does not throw when AudioContext is completely unsupported in the browser', () => {
		vi.stubGlobal('AudioContext', undefined)
		const engine = new SoundEngine()
		expect(() => engine.playTapPop(1)).not.toThrow()
		expect(() => engine.playRecordFanfare()).not.toThrow()
	})
})
