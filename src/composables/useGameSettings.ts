import {reactive, ref, watch} from 'vue'
import {SETTINGS_STORAGE_KEY} from '../constants/game'
import {resolvePreset} from '../presets'
import type {GameSettings} from '../types/game'
import type {GamePreset} from '../types/preset'

const urlPresetParameter =
	typeof window !== 'undefined'
		? new URLSearchParams(window.location.search).get('preset')
		: null

const activePreset = ref<GamePreset>(resolvePreset(urlPresetParameter))

function loadSettings(preset: GamePreset): GameSettings {
	try {
		if(urlPresetParameter) {
			return {...preset.settings}
		}
		const rawSettings = localStorage.getItem(SETTINGS_STORAGE_KEY)
		if(!rawSettings) return {...preset.settings}
		return {...preset.settings, ...JSON.parse(rawSettings)}
	} catch {
		return {...preset.settings}
	}
}

const settings = reactive<GameSettings>(loadSettings(activePreset.value))

watch(
	settings,
	(updatedSettings) => {
		localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(updatedSettings))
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
