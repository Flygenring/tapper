import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {defineComponent, nextTick} from 'vue'
import {mount} from '@vue/test-utils'
import {useGameSession} from './useGameSession'
import {useGameSettings} from './useGameSettings'
import {COUNTDOWN_STEP_MILLISECONDS} from '../constants/game'

function mountSessionHarness() {
	const onTapBurst = vi.fn()
	const onRecordBurst = vi.fn()
	let sessionResult!: ReturnType<typeof useGameSession>

	const Harness = defineComponent({
		setup() {
			sessionResult = useGameSession({onTapBurst, onRecordBurst})
			return () => null
		},
	})

	const wrapper = mount(Harness)
	return {wrapper, session: sessionResult, onTapBurst, onRecordBurst}
}

describe('useGameSession', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		localStorage.clear()
		window.history.replaceState({}, '', '/')
		const {resetSettings, settings} = useGameSettings()
		resetSettings()
		settings.soundEffects = false
		settings.haptics = false
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('runs countdown, records taps into buckets, and saves a new high score', () => {
		const {wrapper, session, onTapBurst, onRecordBurst} = mountSessionHarness()

		expect(session.gameState.value).toBe('start')
		session.initiateRound()
		expect(session.gameState.value).toBe('countdown')
		expect(session.countdownNumber.value).toBe(3)

		vi.advanceTimersByTime(COUNTDOWN_STEP_MILLISECONDS * 3)
		expect(session.gameState.value).toBe('playing')

		session.registerTap(120, 240)
		session.registerTap(130, 250)
		expect(session.score.value).toBe(2)
		expect(session.tapBuckets.value[0]).toBe(2)
		expect(onTapBurst).toHaveBeenCalledTimes(2)

		vi.advanceTimersByTime(5100)
		expect(session.gameState.value).toBe('finished')
		expect(session.highScore.value).toBe(2)
		expect(session.isNewRecord.value).toBe(true)
		expect(onRecordBurst).toHaveBeenCalledTimes(1)

		wrapper.unmount()
	})

	it('stores separate high scores per round duration', async () => {
		const {settings} = useGameSettings()
		settings.countdownPhase = false
		settings.playtime = 5

		const {wrapper, session} = mountSessionHarness()

		session.initiateRound()
		session.registerTap()
		session.registerTap()
		vi.advanceTimersByTime(5100)
		expect(session.highScore.value).toBe(2)

		settings.playtime = 10
		await nextTick()
		expect(session.highScore.value).toBe(0)

		session.initiateRound()
		session.registerTap()
		session.registerTap()
		session.registerTap()
		vi.advanceTimersByTime(10100)
		expect(session.highScore.value).toBe(3)

		settings.playtime = 5
		await nextTick()
		expect(session.highScore.value).toBe(2)

		wrapper.unmount()
	})

	it('counts upward in unlimited mode and finishes manually', () => {
		const {settings} = useGameSettings()
		settings.countdownPhase = false
		settings.playtime = -1

		const {wrapper, session} = mountSessionHarness()

		session.initiateRound()
		expect(session.isUnlimited.value).toBe(true)

		vi.advanceTimersByTime(1200)
		session.registerTap()
		expect(session.gameState.value).toBe('playing')
		expect(session.tapBuckets.value.length).toBeGreaterThanOrEqual(3)

		session.finishRound()
		expect(session.gameState.value).toBe('finished')
		expect(session.highScore.value).toBe(1)

		wrapper.unmount()
	})

	it('flags auto-clicker speeds above 35 taps per second and blocks record saving', () => {
		const {settings} = useGameSettings()
		settings.countdownPhase = false
		settings.playtime = 5
		settings.antiCheat = true

		const {wrapper, session, onRecordBurst} = mountSessionHarness()

		session.initiateRound()
		for(let count = 0; count < 180; count++) {
			session.registerTap()
		}

		vi.advanceTimersByTime(5100)
		expect(session.isSuspectedBot.value).toBe(true)
		expect(session.isNewRecord.value).toBe(false)
		expect(session.highScore.value).toBe(0)
		expect(onRecordBurst).not.toHaveBeenCalled()

		wrapper.unmount()
	})
})
