import {beforeEach, describe, expect, it, vi} from 'vitest'
import {nextTick} from 'vue'
import {SETTINGS_STORAGE_KEY} from '../constants/game'

describe('useGameSettings', () => {
	beforeEach(() => {
		localStorage.clear()
		window.history.replaceState({}, '', '/')
		vi.resetModules()
	})

	it('loads default preset settings when localStorage is empty', async () => {
		const {useGameSettings} = await import('./useGameSettings')
		const {activePreset, settings} = useGameSettings()

		expect(activePreset.value.id).toBe('bolt')
		expect(settings.playtime).toBe(5)
		expect(settings.challengeShare).toBe(true)
	})

	it('recovers gracefully when localStorage contains malformed JSON', async () => {
		localStorage.setItem(SETTINGS_STORAGE_KEY, '{corrupted-json')

		const {useGameSettings} = await import('./useGameSettings')
		const {settings} = useGameSettings()

		expect(settings.playtime).toBe(5)
		expect(settings.soundEffects).toBe(true)
	})

	it('gives explicit URL ?preset= precedence over saved localStorage', async () => {
		localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({playtime: 30, challengeShare: true}))
		window.history.replaceState({}, '', '/?preset=basti')

		const {useGameSettings} = await import('./useGameSettings')
		const {activePreset, settings} = useGameSettings()

		expect(activePreset.value.id).toBe('basti')
		expect(settings.playtime).toBe(10)
		expect(settings.challengeShare).toBe(false)
	})

	it('persists updates to localStorage and restores preset defaults on reset', async () => {
		const {useGameSettings} = await import('./useGameSettings')
		const {settings, resetSettings} = useGameSettings()

		settings.playtime = -1
		settings.challengeShare = false
		await nextTick()

		const stored = JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || '{}')
		expect(stored.playtime).toBe(-1)
		expect(stored.challengeShare).toBe(false)

		resetSettings()
		expect(settings.playtime).toBe(5)
		expect(settings.challengeShare).toBe(true)
	})
})
