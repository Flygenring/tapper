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
		settings.feedback.soundEffects = false
		settings.feedback.haptics = false
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('ignores registerTap calls during start, countdown, and finished phases', () => {
		const {wrapper, session, onTapBurst} = mountSessionHarness()

		session.registerTap()
		expect(session.score.value).toBe(0)

		session.initiateRound()
		expect(session.gameState.value).toBe('countdown')
		session.registerTap()
		expect(session.score.value).toBe(0)

		vi.advanceTimersByTime(COUNTDOWN_STEP_MILLISECONDS * 3 + 5100)
		expect(session.gameState.value).toBe('finished')
		session.registerTap()
		expect(session.score.value).toBe(0)
		expect(onTapBurst).not.toHaveBeenCalled()

		wrapper.unmount()
	})

	it('cancels an active or countdown round cleanly back to start state', () => {
		const {wrapper, session} = mountSessionHarness()

		session.initiateRound()
		expect(session.gameState.value).toBe('countdown')

		session.cancelActiveRound()
		expect(session.gameState.value).toBe('start')

		vi.advanceTimersByTime(5000)
		expect(session.gameState.value).toBe('start')

		wrapper.unmount()
	})

	it('stores separate high scores per round duration', async () => {
		const {settings} = useGameSettings()
		settings.interface.countdownPhase = false
		settings.gameplay.playtime = 5

		const {wrapper, session} = mountSessionHarness()

		session.initiateRound()
		session.registerTap()
		session.registerTap()
		vi.advanceTimersByTime(5100)
		expect(session.highScore.value).toBe(2)

		settings.gameplay.playtime = 10
		await nextTick()
		expect(session.highScore.value).toBe(0)

		session.initiateRound()
		session.registerTap()
		session.registerTap()
		session.registerTap()
		vi.advanceTimersByTime(10100)
		expect(session.highScore.value).toBe(3)

		settings.gameplay.playtime = 5
		await nextTick()
		expect(session.highScore.value).toBe(2)

		wrapper.unmount()
	})

	it('pads empty 500ms buckets continuously during unlimited mode even when idle', () => {
		const {settings} = useGameSettings()
		settings.interface.countdownPhase = false
		settings.gameplay.playtime = -1

		const {wrapper, session} = mountSessionHarness()

		session.initiateRound()
		session.registerTap()
		expect(session.tapBuckets.value).toEqual([1])

		// Idle for just over 2 seconds -> crosses the 2000ms tick boundary (buckets 0..4)
		vi.advanceTimersByTime(2010)
		expect(session.tapBuckets.value.length).toBeGreaterThanOrEqual(5)
		expect(session.tapBuckets.value[0]).toBe(1)
		expect(session.tapBuckets.value[3]).toBe(0)

		session.finishRound()
		expect(session.gameState.value).toBe('finished')

		wrapper.unmount()
	})

	it('evaluates challenge target rank when ?challenge= is present in URL', () => {
		window.history.replaceState({}, '', '/?challenge=10&name=Sam')
		const {settings} = useGameSettings()
		settings.interface.countdownPhase = false

		const {wrapper, session} = mountSessionHarness()
		session.initiateRound()
		for(let count = 0; count < 10; count++) {
			session.registerTap()
		}
		vi.advanceTimersByTime(5100)

		expect(session.deliveryRank.value.title).toContain('Sam')
		wrapper.unmount()
	})

	it('flags auto-clicker speeds above 35 taps per second and blocks record saving', () => {
		const {settings} = useGameSettings()
		settings.interface.countdownPhase = false
		settings.gameplay.playtime = 5
		settings.gameplay.antiCheat = true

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

	it('clamps actualRoundSeconds to 0.1s if an unlimited round finishes immediately', () => {
		const {settings} = useGameSettings()
		settings.interface.countdownPhase = false
		settings.gameplay.playtime = -1

		const {wrapper, session} = mountSessionHarness()

		session.initiateRound()
		session.registerTap()
		session.finishRound()

		expect(session.gameState.value).toBe('finished')
		expect(session.actualRoundSeconds.value).toBe(0.1)
		expect(Number.isFinite(session.score.value / session.actualRoundSeconds.value)).toBe(true)

		wrapper.unmount()
	})
})
