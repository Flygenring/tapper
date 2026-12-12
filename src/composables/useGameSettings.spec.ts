import {beforeEach, describe, expect, it, vi} from 'vitest'
import {nextTick} from 'vue'
import {SETTINGS_STORAGE_KEY} from '../constants/game'

describe('useGameSettings', () => {
	beforeEach(() => {
		localStorage.clear()
		window.history.replaceState({}, '', '/')
		vi.resetModules()
	})

	it('loads default preset settings when localStorage is empty', async() => {
		const {useGameSettings} = await import('../../src/composables/useGameSettings')
		const {activePreset, settings} = useGameSettings()

		expect(activePreset.value.id).toBe('bolt')
		expect(settings.playtime).toBe(5)
		expect(settings.soundEffects).toBe(true)
	})

	it('merges saved localStorage overrides when no URL preset is active', async() => {
		localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({playtime: 30, haptics: false}))

		const {useGameSettings} = await import('../../src/composables/useGameSettings')
		const {settings} = useGameSettings()

		expect(settings.playtime).toBe(30)
		expect(settings.haptics).toBe(false)
		expect(settings.soundEffects).toBe(true)
	})

	it('gives explicit URL ?preset= precedence over saved localStorage', async() => {
		localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({playtime: 30}))
		window.history.replaceState({}, '', '/?preset=basti')

		const {useGameSettings} = await import('../../src/composables/useGameSettings')
		const {activePreset, settings} = useGameSettings()

		expect(activePreset.value.id).toBe('basti')
		expect(settings.playtime).toBe(10)
	})

	it('persists changes to localStorage and restores preset defaults on reset', async() => {
		const {useGameSettings} = await import('../../src/composables/useGameSettings')
		const {settings, resetSettings} = useGameSettings()

		settings.playtime = -1
		settings.antiCheat = false
		await nextTick()

		const stored = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || '{}')
		expect(stored.playtime).toBe(-1)
		expect(stored.antiCheat).toBe(false)

		resetSettings()
		expect(settings.playtime).toBe(5)
		expect(settings.antiCheat).toBe(true)
	})
})
