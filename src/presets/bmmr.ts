import {DEFAULT_GAME_SETTINGS} from '../constants/game'
import {getConfettiFeelPhysics} from '../constants/physics'
import type {GamePreset} from '../types/preset'

export function createBmmrPreset(images: string[]): GamePreset {
	return {
		id: 'bmmr',
		label: 'Buy MORE Magic Resistance',
		images,
		settings: {
			gameplay: {...DEFAULT_GAME_SETTINGS.gameplay, playtime: -1},
			interface: {...DEFAULT_GAME_SETTINGS.interface, screenWideTap: false},
			feedback: {...DEFAULT_GAME_SETTINGS.feedback},
			confetti: {...DEFAULT_GAME_SETTINGS.confetti, style: 'runes', size: 36, count: 7, celebrationFountainCount: 250},
			physics: getConfettiFeelPhysics('bouncy'),
		},
		theme: {

			backgroundColor: '#141418',
			accentColor: '#991b1b',
			buttonBackgroundColor: '#7f1d1d',
			buttonTextColor: '#fef2f2',
		},
		texts: {
			taglines: [
				'How much magic resistance can you stack?',
				'Every tap buys +1 Magic Resistance against incoming spell damage!',
			],
			defaultRecordLine: 'The dungeon record is 666 MR — try beating that!',
			challengeRecordLine: (name, score) => `${name} stacked ${score} MR — try to beat that!`,
			startButton: 'Enter the Shop',
			countdownPrompt: 'Prepare your gold pouch...',
			tapButton: '+1 MR',
			finishRoundButton: 'Leave Shop',
			newRecordBadge: 'New Dungeon Record!',
			botBadge: 'Enchanted Auto-Clicker 🤖',
			tryAgainButton: 'Buy EVEN More!',
			shareButton: 'Challenge Adventurer 🔗',
			shareCopiedButton: 'Link Copied! ✓',
			signature: 'Fü!',
			recordShatteredTitle: 'You SHATTERED the dungeon record!',
			challengeShatteredTitle: (name) => `You out-tanked ${name}'s build!`,
			recordShatteredPerk: 'Enemy mages now heal you when they cast spells.',
			ranks: [
				{
					minScore: 1700,
					title: 'Arcane Immunity',
					perk: '99.9% spell damage reduction. You are practically a walking anti-magic field.',
				},
				{
					minScore: 1337,
					title: 'Haxx0r!.',
					perk: 'Now we\'re getting somewhere... Slow...',
				},
				{
					minScore: 1200,
					title: 'Abyssal Bulwark',
					perk: 'Even elder dragons have switched to basic melee attacks.',
				},
				{
					minScore: 666,
					title: 'Medium...',
					perk: 'That performance wasn\'t rare, and it wasn\'t well done.',
				},
				{
					minScore: 300,
					title: 'Runed Plate Carrier',
					perk: 'You shrug off fireballs like a mild summer breeze.',
				},
				{
					minScore: 140,
					title: 'Low mana.',
					perk: 'Your effort is fool!',
				},
				{
					minScore: 100,
					title: 'Null-Magic Mantle',
					perk: 'Enough resistance to survive the first spell rotation.',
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
	}
}
