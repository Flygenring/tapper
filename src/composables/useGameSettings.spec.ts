import {beforeEach, describe, expect, it, vi} from 'vitest'
import {nextTick} from 'vue'
import {SETTINGS_STORAGE_KEY} from '../constants/game'

describe('useGameSettings', () => {
	beforeEach(() => {
		localStorage.clear()
		window.history.replaceState({}, '', '/')
		vi.resetModules()
	})

	it('loads default grouped preset settings when localStorage is empty', async () => {
		const {useGameSettings} = await import('./useGameSettings')
		const {activePreset, settings} = useGameSettings()

		expect(activePreset.value.id).toBe('bolt')
		expect(settings.gameplay.playtime).toBe(5)
		expect(settings.interface.challengeShare).toBe(true)
		expect(settings.physics.fadeSeconds).toBe(2.0)
	})

	it('merges partial nested groups without overwriting sibling defaults', async () => {
		localStorage.setItem(
			SETTINGS_STORAGE_KEY,
			JSON.stringify({
				gameplay: {playtime: 30},
				physics: {speed: 9},
			})
		)

		const {useGameSettings} = await import('./useGameSettings')
		const {settings} = useGameSettings()

		expect(settings.gameplay.playtime).toBe(30)
		expect(settings.gameplay.antiCheat).toBe(true)
		expect(settings.physics.speed).toBe(9)
		expect(settings.physics.gravity).toBe(4)
		expect(settings.physics.fadeSeconds).toBe(2.0)
	})

	it('ignores legacy flat localStorage keys and malformed JSON gracefully', async () => {
		localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({playtime: 30, soundEffects: false}))

		const {useGameSettings} = await import('./useGameSettings')
		const {settings} = useGameSettings()

		expect(settings.gameplay.playtime).toBe(5)
		expect(settings.feedback.soundEffects).toBe(true)

		vi.resetModules()
		localStorage.setItem(SETTINGS_STORAGE_KEY, '{corrupted-json')
		const reloaded = await import('../../src/composables/useGameSettings')
		expect(reloaded.useGameSettings().settings.gameplay.playtime).toBe(5)
	})

	it('gives explicit URL ?preset= precedence over saved localStorage', async () => {
		localStorage.setItem(
			SETTINGS_STORAGE_KEY,
			JSON.stringify({gameplay: {playtime: 30}, interface: {challengeShare: true}})
		)
		window.history.replaceState({}, '', '/?preset=basti')

		const {useGameSettings} = await import('./useGameSettings')
		const {activePreset, settings} = useGameSettings()

		expect(activePreset.value.id).toBe('basti')
		expect(settings.gameplay.playtime).toBe(10)
		expect(settings.interface.challengeShare).toBe(false)
	})

	it('persists nested updates to localStorage and restores preset defaults on reset', async () => {
		const {useGameSettings} = await import('./useGameSettings')
		const {settings, resetSettings} = useGameSettings()

		settings.gameplay.playtime = -1
		settings.physics.speed = 10
		await nextTick()

		const stored = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || '{}')
		expect(stored.gameplay.playtime).toBe(-1)
		expect(stored.physics.speed).toBe(10)

		resetSettings()
		expect(settings.gameplay.playtime).toBe(5)
		expect(settings.physics.speed).toBe(5)
	})
})
