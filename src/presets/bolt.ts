import {DEFAULT_GAME_SETTINGS} from '../constants/game'
import type {GamePreset} from '../types/preset'

export function createBoltPreset(images: string[]): GamePreset {
	return {
		id: 'bolt',
		label: 'Food delivery',
		images,
		theme: {
			backgroundColor: '#009de0',
			accentColor: '#009de0',
		},
		texts: {
			taglines: [
				'How many times can you tap?',
				'Play the tapping game without having to overpay for dinner!',
			],
			defaultRecordLine: 'The team\'s record is 88 — try to beat that!',
			challengeRecordLine: (name, score) => `${name} scored ${score} — try to beat that!`,
			startButton: 'Start',
			countdownPrompt: 'Get your fingers ready...',
			tapButton: 'TAP!',
			finishRoundButton: 'Finish Round',
			newRecordBadge: 'New record!',
			botBadge: 'Nice auto-clicker 🤖',
			tryAgainButton: 'Try Again',
			shareButton: 'Challenge Friend 🔗',
			shareCopiedButton: 'Link Copied! ✓',
			signature: 'Fü!',
			recordShatteredTitle: 'You SHATTERED the team\'s record!',
			challengeShatteredTitle: (name) => `You SHATTERED ${name}'s record!`,
			recordShatteredPerk: 'You legally own the restaurant now.',
			ranks: [
				{
					minScore: 61,
					title: 'Express Courier Tier',
					perk: 'Almost fast enough to skip the service fee.',
				},
				{
					minScore: 31,
					title: 'Lukewarm Burger Tier',
					perk: 'Saved 0 kr. in delivery fees.',
				},
				{
					minScore: 0,
					title: 'Cold Fries Tier',
					perk: 'Your courier got lost in a roundabout.',
				},
			],
		},
		settings: {
			gameplay: {...DEFAULT_GAME_SETTINGS.gameplay},
			interface: {...DEFAULT_GAME_SETTINGS.interface},
			feedback: {...DEFAULT_GAME_SETTINGS.feedback},
			confetti: {...DEFAULT_GAME_SETTINGS.confetti},
			physics: {...DEFAULT_GAME_SETTINGS.physics},
		},
	}
}
