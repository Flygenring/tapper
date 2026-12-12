import {beforeEach, describe, expect, it} from 'vitest'
import {buildChallengeUrl, parseChallengeFromLocation} from '../../src/engines/challengeCodec'

describe('challengeCodec', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/')
	})

	it('parses a valid challenge score and player name from the URL', () => {
		window.history.replaceState({}, '', '/?challenge=92&name=Alex')
		expect(parseChallengeFromLocation()).toEqual({
			score: 92,
			name: 'Alex',
		})
	})

	it('defaults the challenger name when omitted or blank and floors decimals', () => {
		window.history.replaceState({}, '', '/?challenge=75.9&name=%20%20')
		expect(parseChallengeFromLocation()).toEqual({
			score: 75,
			name: 'A friend',
		})
	})

	it('returns null for zero, negative, or non-numeric challenge scores', () => {
		window.history.replaceState({}, '', '/?challenge=0')
		expect(parseChallengeFromLocation()).toBeNull()

		window.history.replaceState({}, '', '/?challenge=-15')
		expect(parseChallengeFromLocation()).toBeNull()

		window.history.replaceState({}, '', '/?challenge=invalid')
		expect(parseChallengeFromLocation()).toBeNull()
	})

	it('builds a shareable challenge URL omitting the default preset', () => {
		const url = new URL(buildChallengeUrl(88, 'bolt'))
		expect(url.searchParams.get('challenge')).toBe('88')
		expect(url.searchParams.get('name')).toBe('Player')
		expect(url.searchParams.has('preset')).toBe(false)
	})

	it('includes the preset parameter when sharing a non-default preset', () => {
		const url = new URL(buildChallengeUrl(120, 'bmmr'))
		expect(url.searchParams.get('preset')).toBe('bmmr')
	})
})
