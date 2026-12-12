import {DEFAULT_PRESET_ID} from '../presets'
import type {ChallengeTarget} from '../types/game'

export function parseChallengeFromLocation(): ChallengeTarget | null {
	if(typeof window === 'undefined') return null

	const parameters = new URLSearchParams(window.location.search)
	const rawScore = Number(parameters.get('challenge'))
	const rawName = parameters.get('name')?.trim()

	if(rawScore > 0 && Number.isFinite(rawScore)) {
		return {
			score: Math.floor(rawScore),
			name: rawName || 'A friend',
		}
	}

	return null
}

export function buildChallengeUrl(score: number, presetId: string): string {
	const url = new URL(window.location.origin + window.location.pathname)
	url.searchParams.set('challenge', String(score))
	url.searchParams.set('name', 'Player')

	if(presetId !== DEFAULT_PRESET_ID) {
		url.searchParams.set('preset', presetId)
	}

	return url.toString()
}
