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

function cloneSettings(source: GameSettings): GameSettings {
	return {
		gameplay: {...source.gameplay},
		interface: {...source.interface},
		feedback: {...source.feedback},
		confetti: {...source.confetti},
		physics: {...source.physics},
	}
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function mergeSettings(base: GameSettings, override: unknown): GameSettings {
	const merged = cloneSettings(base)
	if(!isPlainRecord(override)) return merged

	if(isPlainRecord(override.gameplay)) Object.assign(merged.gameplay, override.gameplay)
	if(isPlainRecord(override.interface)) Object.assign(merged.interface, override.interface)
	if(isPlainRecord(override.feedback)) Object.assign(merged.feedback, override.feedback)
	if(isPlainRecord(override.confetti)) Object.assign(merged.confetti, override.confetti)
	if(isPlainRecord(override.physics)) Object.assign(merged.physics, override.physics)

	return merged
}

function loadSettings(preset: GamePreset): GameSettings {
	try {
		if(urlPresetParameter) {
			return cloneSettings(preset.settings)
		}
		const rawSettings = localStorage.getItem(SETTINGS_STORAGE_KEY)
		if(!rawSettings) return cloneSettings(preset.settings)
		return mergeSettings(preset.settings, JSON.parse(rawSettings))
	} catch {
		return cloneSettings(preset.settings)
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
		const defaults = cloneSettings(activePreset.value.settings)
		Object.assign(settings.gameplay, defaults.gameplay)
		Object.assign(settings.interface, defaults.interface)
		Object.assign(settings.feedback, defaults.feedback)
		Object.assign(settings.confetti, defaults.confetti)
		Object.assign(settings.physics, defaults.physics)
	}

	return {
		activePreset,
		settings,
		resetSettings,
	}
}
