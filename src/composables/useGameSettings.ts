import {reactive, ref, watch} from 'vue'
import type {GameSettings} from '../types/game'
import {type GamePreset, resolvePreset} from '../presets'

const SETTINGS_STORAGE_KEY = 'tapper-settings'

const urlPresetParam =
	typeof window !== 'undefined'
		? new URLSearchParams(window.location.search).get('preset')
		: null

const activePreset = ref<GamePreset>(resolvePreset((urlPresetParam)))

function loadSettings(preset: GamePreset): GameSettings {
	try {
		// Explicit ?preset= URL parameter overrides saved localStorage settings
		if(urlPresetParam) {
			return {...preset.settings}
		}
		const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
		if(!raw) return {...preset.settings}
		return {...preset.settings, ...JSON.parse(raw)}
	} catch {
		return {...preset.settings}
	}
}

const settings = reactive<GameSettings>(loadSettings(activePreset.value))

watch(
	settings,
	(val) => {
		localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(val))
	},
	{deep: true}
)

export function useGameSettings() {
	function resetSettings() {
		Object.assign(settings, activePreset.value.settings)
	}

	return {
		activePreset,
		settings,
		resetSettings,
	}
}
