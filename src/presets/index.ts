import type {GamePreset} from '../types/preset'
import {createBastiPreset} from './basti'
import {createBmmrPreset} from './bmmr'
import {createBoltPreset} from './bolt'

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

export const DEFAULT_PRESET_ID = 'bolt'

export const PRESETS: Record<string, GamePreset> = {
	basti: createBastiPreset(getPresetImages('basti')),
	bolt: createBoltPreset(getPresetImages('bolt')),
	bmmr: createBmmrPreset([]),
}

export function resolvePreset(presetParameter?: string | null): GamePreset {
	if(presetParameter && Object.prototype.hasOwnProperty.call(PRESETS, presetParameter)) {
		return PRESETS[presetParameter]
	}
	return PRESETS[DEFAULT_PRESET_ID]
}
