import {describe, expect, it} from 'vitest'
import {DEFAULT_PRESET_ID, PRESETS, resolvePreset} from '../../src/presets'

describe('presets registry', () => {
	it('returns the default preset when no parameter or null is supplied', () => {
		expect(resolvePreset()).toBe(PRESETS[DEFAULT_PRESET_ID])
		expect(resolvePreset(null)).toBe(PRESETS[DEFAULT_PRESET_ID])
	})

	it('falls back to the default preset when given an unknown identifier', () => {
		expect(resolvePreset('non-existent-preset')).toBe(PRESETS[DEFAULT_PRESET_ID])
	})

	it('resolves every registered preset by its identifier', () => {
		for(const [identifier, preset] of Object.entries(PRESETS)) {
			expect(resolvePreset(identifier)).toBe(preset)
			expect(preset.id).toBe(identifier)
			expect(preset.texts.ranks.length).toBeGreaterThan(0)
		}
	})

	it('orders rank tiers from highest minimum score to lowest', () => {
		for(const preset of Object.values(PRESETS)) {
			const scores = preset.texts.ranks.map((rank) => rank.minScore)
			const sortedDescending = [...scores].sort((first, second) => second - first)
			expect(scores).toEqual(sortedDescending)
		}
	})
})
