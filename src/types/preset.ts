import type {GameSettings, ScoreRank} from './game'

export interface PresetRankTier extends ScoreRank {
	minScore: number
}

export interface PresetTexts {
	taglines: [string, string]
	defaultRecordLine: string
	challengeRecordLine: (name: string, score: number) => string
	startButton: string
	countdownPrompt: string
	tapButton: string
	finishRoundButton: string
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
	buttonBackgroundColor?: string
	buttonTextColor?: string
}


export interface GamePreset {
	id: string
	label: string
	images: string[]
	theme: PresetTheme
	texts: PresetTexts
	settings: GameSettings
}
