import {beforeEach, describe, expect, it} from 'vitest'
import {buildChallengeUrl, parseChallengeFromLocation} from './challengeCodec'

describe('challengeCodec', () => {
	beforeEach(() => {
		window.history.replaceState({}, '', '/')
	})

	it('parses a valid challenge score and trims the challenger name', () => {
		window.history.replaceState({}, '', '/?challenge=92&name=%20Alex%20')
		expect(parseChallengeFromLocation()).toEqual({
			score: 92,
			name: 'Alex',
		})
	})

	it('defaults the challenger name when omitted or whitespace-only and floors decimals', () => {
		window.history.replaceState({}, '', '/?challenge=75.95&name=%20%20')
		expect(parseChallengeFromLocation()).toEqual({
			score: 75,
			name: 'A friend',
		})
	})

	it('rejects zero, negative, infinite, or non-numeric challenge scores', () => {
		for(const invalidQuery of ['?challenge=0', '?challenge=-12', '?challenge=Infinity', '?challenge=abc']) {
			window.history.replaceState({}, '', `/${invalidQuery}`)
			expect(parseChallengeFromLocation()).toBeNull()
		}
	})

	it('builds a shareable URL omitting the preset query parameter for the default preset', () => {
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
