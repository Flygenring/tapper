import type {GameSettings, ScoreRank} from '../types/game'

export interface PresetConfetti {
	size?: number
	count?: number
	launchSpeed?: number
	upwardLift?: number
	gravity?: number
	drag?: number
	fadeRate?: number
}

export interface GamePreset {
	id: string
	label: string
	images: string[]
	confetti?: PresetConfetti
	theme: PresetTheme
	texts: PresetTexts
	settings: GameSettings
}

export interface PresetTexts {
	taglines: [string, string]
	defaultRecordLine: string
	challengeRecordLine: (name: string, score: number) => string
	startButton: string
	countdownPrompt: string
	tapButton: string
	newRecordBadge: string
	botBadge: string
	tryAgainButton: string
	shareButton: string
	shareCopiedButton: string
	signature: string
	recordShatteredTitle: string
	challengeShatteredTitle: (name: string) => string
	recordShatteredPerk: string
	ranks: PresetRankTier[]
}

export interface PresetTheme {
	backgroundColor: string
	accentColor: string
}

export interface PresetRankTier extends ScoreRank {
	minScore: number
}

// Automatically bundle all images inside `src/assets/confetti/<preset>/
const presetImageModules = import.meta.glob<string>(
	'../assets/confetti/*/*.{png,webp,svg}',
	{eager: true, import: 'default'}
)

function getPresetImages(presetFolder: string): string[] {
	const prefix = `../assets/confetti/${presetFolder}/`
	return Object.entries(presetImageModules)
		.filter(([path]) => path.startsWith(prefix))
		.map(([, url]) => url)
}

export function resolvePreset(presetParam?: string | null): GamePreset {
	if(presetParam && presetParam in PRESETS) {
		return PRESETS[presetParam]
	}
	return PRESETS[DEFAULT_PRESET_ID]
}

export const DEFAULT_PRESET_ID = 'bolt'

export const PRESETS: Record<string, GamePreset> = {
	basti: {
		id: 'basti',
		label: 'Madleg',
		images: getPresetImages('basti'),
		confetti: {
			size: 96,
			count: 5,
			launchSpeed: 7.5,
			upwardLift: 2.5,
			gravity: 0.16,
			drag: 0.985,
			fadeRate: 0.008,
		},
		theme: {
			backgroundColor: '#009de0',
			accentColor: '#009de0'
		},
		texts: {
			taglines: [
				'Hvor mange gange kan du trykke',
				'Spil uden at bestille mad!'
			],
			defaultRecordLine: 'Prøv at få mere end 88!',
			challengeRecordLine: (name, score) => `${name} fik ${score} — prøv at slå det!`,
			startButton: 'Start',
			countdownPrompt: 'Få fingrene klar...',
			tapButton: 'TRYK!',
			newRecordBadge: 'Ny rekord!',
			botBadge: 'Orhh, der var fart på!',
			tryAgainButton: 'Prøv igen',
			shareButton: 'Udfordr en ven 🔗',
			shareCopiedButton: 'Link kopieret! ✓',
			signature: 'Fü!',
			recordShatteredTitle: 'DU FIK VIlDT MANGE!',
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
		settings: {
			playtime: 10,
			scoringTiers: true,
			soundEffects: true,
			haptics: true,
			progressRing: true,
			screenWideTap: true,
			particleCap: false,
			countdownPhase: true,
			tpsBreakdown: false,
			antiCheat: false,
		},
	},
	bolt: {
		id: 'bolt',
		label: 'Food delivery',
		images: getPresetImages('bolt'),
		theme: {
			backgroundColor: '#009de0',
			accentColor: '#009de0'
		},
		texts: {
			taglines: [
				`How many times can you tap?`,
				'Play the tapping game without having to overpay for dinner!'
			],
			defaultRecordLine: 'The team\'s record is 88 — try to beat that!',
			challengeRecordLine: (name, score) => `${name} scored ${score} — try to beat that!`,
			startButton: 'Start',
			countdownPrompt: 'Get your fingers ready...',
			tapButton: 'TAP!',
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
			playtime: 5,
			scoringTiers: true,
			soundEffects: true,
			haptics: true,
			progressRing: true,
			screenWideTap: true,
			particleCap: true,
			countdownPhase: true,
			tpsBreakdown: true,
			antiCheat: true,
		},
	},
	bmmr: {
		id: 'bmmr',
		label: 'Buy MORE Magic Resistance',
		images: [],
		theme: {
			backgroundColor: '#333333',
			accentColor: '#990000'
		},
		texts: {
			taglines: [
				`How much magic resistance can you buy?`,
				'Each tap gets you one, without having to overpay for dinner!'
			],
			defaultRecordLine: 'The dungeon record is 666 — try beating that!',
			challengeRecordLine: (name, score) => `${name} scored ${score} — try beating that!`,
			startButton: 'Are you okay?',
			countdownPrompt: 'Get your fingers ready...',
			tapButton: 'BUY!',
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
			playtime: -1,
			scoringTiers: true,
			soundEffects: true,
			haptics: true,
			progressRing: true,
			screenWideTap: true,
			particleCap: true,
			countdownPhase: true,
			tpsBreakdown: true,
			antiCheat: true,
		},
	},
}
