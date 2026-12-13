import {describe, expect, it} from 'vitest'
import {DEFAULT_PRESET_ID, PRESETS, resolvePreset} from './index'

describe('presets registry', () => {
	it('returns the default preset when given undefined, null, or empty string', () => {
		expect(resolvePreset()).toBe(PRESETS[DEFAULT_PRESET_ID])
		expect(resolvePreset(null)).toBe(PRESETS[DEFAULT_PRESET_ID])
		expect(resolvePreset('')).toBe(PRESETS[DEFAULT_PRESET_ID])
	})

	it('falls back to the default preset for unknown or prototype property names', () => {
		expect(resolvePreset('unknown-preset')).toBe(PRESETS[DEFAULT_PRESET_ID])
		expect(resolvePreset('toString')).toBe(PRESETS[DEFAULT_PRESET_ID])
	})

	it('resolves every registered preset with valid settings and rank tiers', () => {
		for(const [identifier, preset] of Object.entries(PRESETS)) {
			expect(resolvePreset(identifier)).toBe(preset)
			expect(preset.id).toBe(identifier)
			expect(typeof preset.settings.interface.challengeShare).toBe('boolean')
			expect(preset.texts.ranks.length).toBeGreaterThan(0)

			// Lowest tier must catch 0 points so every score maps to a rank
			const lowestTier = preset.texts.ranks[preset.texts.ranks.length - 1]
			expect(lowestTier.minScore).toBe(0)
		}
	})

	it('orders rank tiers strictly from highest minimum score to lowest', () => {
		for(const preset of Object.values(PRESETS)) {
			const scores = preset.texts.ranks.map((tier) => tier.minScore)
			const sortedDescending = [...scores].sort((first, second) => second - first)
			expect(scores).toEqual(sortedDescending)
		}
	})
})
