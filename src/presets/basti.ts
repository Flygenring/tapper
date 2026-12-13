import {DEFAULT_GAME_SETTINGS} from '../constants/game'
import type {GamePreset} from '../types/preset'

export function createBastiPreset(images: string[]): GamePreset {
	return {
		id: 'basti',
		label: 'Madleg',
		images,
		theme: {
			backgroundColor: '#009de0',
			accentColor: '#009de0',
		},
		settings: {
			gameplay: {
				playtime: 10,
				antiCheat: false,
			},
			interface: {...DEFAULT_GAME_SETTINGS.interface, tpsBreakdown: false, challengeShare: false},
			feedback: {...DEFAULT_GAME_SETTINGS.feedback},
			confetti: {...DEFAULT_GAME_SETTINGS.confetti, particleCap: false},
			physics: {...DEFAULT_GAME_SETTINGS.physics},
		},
		texts: {
			taglines: [
				'Hvor mange gange kan du trykke',
				'Spil uden at bestille mad!',
			],
			defaultRecordLine: 'Prøv at få mere end 88!',
			challengeRecordLine: (name, score) => `${name} fik ${score} — prøv at slå det!`,
			startButton: 'Start',
			countdownPrompt: 'Få fingrene klar...',
			tapButton: 'TRYK!',
			finishRoundButton: 'Afslut runde',
			newRecordBadge: 'Ny rekord!',
			botBadge: 'Orhh, der var fart på!',
			tryAgainButton: 'Prøv igen',
			shareButton: 'Udfordr en ven 🔗',
			shareCopiedButton: 'Link kopieret! ✓',
			signature: 'Fü!',
			recordShatteredTitle: 'DU FIK VILDT MANGE!',
			challengeShatteredTitle: (name) => `Du fik flere end ${name}!`,
			recordShatteredPerk: 'Du er den allerbedste.',
			ranks: [
				{
					minScore: 61,
					title: 'Du er virkeligt god',
					perk: 'Næsten nok til en rigtig rekord.',
				},
				{
					minScore: 31,
					title: 'Du er ret god',
					perk: 'Du fik mellem-mange point.',
				},
				{
					minScore: 0,
					title: 'Du prøvede',
					perk: 'Du satte da spillet i gang.',
				},
			],
		},
	}
}
