import {DEFAULT_GAME_SETTINGS} from '../constants/game'
import type {GamePreset} from '../types/preset'

export function createBmmrPreset(images: string[]): GamePreset {
	return {
		id: 'bmmr',
		label: 'Buy MORE Magic Resistance',
		images,
		theme: {
			backgroundColor: '#333333',
			accentColor: '#990000',
		},
		texts: {
			taglines: [
				'How much magic resistance can you buy?',
				'Each tap gets you one, without having to overpay for dinner!',
			],
			defaultRecordLine: 'The dungeon record is 666 — try beating that!',
			challengeRecordLine: (name, score) => `${name} scored ${score} — try beating that!`,
			startButton: 'Are you okay?',
			countdownPrompt: 'Get your fingers ready...',
			tapButton: 'BUY!',
			finishRoundButton: 'Finish Round',
			newRecordBadge: 'New record!',
			botBadge: 'Nice going, auto-clicker 🤖',
			tryAgainButton: 'Buy EVEN more!',
			shareButton: 'Challenge Friend 🔗',
			shareCopiedButton: 'Link Copied! ✓',
			signature: 'Fü!',
			recordShatteredTitle: 'You SHATTERED the dungeon record!',
			challengeShatteredTitle: (name) => `You SHATTERED ${name}'s record!`,
			recordShatteredPerk: 'You got even MOAR more!.',
			ranks: [
				{
					minScore: 1337,
					title: 'Haxx0r!.',
					perk: 'Now we\'re getting somewhere... Slow...',
				},
				{
					minScore: 666,
					title: 'Medium...',
					perk: 'That performance wasn\'t rare, and it wasn\'t well done.',
				},
				{
					minScore: 140,
					title: 'Low mana.',
					perk: 'Your effort is fool!',
				},
				{
					minScore: 60,
					title: 'Low mana.',
					perk: 'Your effort is fool!',
				},
				{
					minScore: 17,
					title: 'Piss in a mug!',
					perk: 'Your fingers went up your butt instead of buying magic resistance.',
				},
				{
					minScore: 0,
					title: 'HA! Gey!',
					perk: 'No actual fap for you.',
				},
			],
		},
		settings: {
			gameplay: {...DEFAULT_GAME_SETTINGS.gameplay, playtime: -1},
			interface: {...DEFAULT_GAME_SETTINGS.interface, challengeShare: false},
			feedback: {...DEFAULT_GAME_SETTINGS.feedback},
			confetti: {...DEFAULT_GAME_SETTINGS.confetti},
			physics: {...DEFAULT_GAME_SETTINGS.physics},
		},
	}
}
