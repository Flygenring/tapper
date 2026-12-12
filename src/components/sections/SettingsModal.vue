<script lang="ts" setup>
import {computed} from 'vue'
import {useGameSettings} from '../../composables/useGameSettings'
import {DURATION_CHOICES} from '../../constants/game'
import type {GameSettings} from '../../types/game'
import PillSwitcher from '../primitives/PillSwitcher.vue'
import ToggleSwitch from '../primitives/ToggleSwitch.vue'

defineProps<{
	isOpen: boolean
}>()

const emit = defineEmits<{
	close: []
}>()

const {activePreset, settings, resetSettings} = useGameSettings()

const durationOptions = DURATION_CHOICES.map((choice) => ({
	value: choice,
	label: choice > 0 ? `${choice}s` : 'Unlimited',
}))

type BooleanSettingKey = {
	[K in keyof GameSettings]: GameSettings[K] extends boolean ? K : never
}[keyof GameSettings]

interface ToggleOption {
	key: BooleanSettingKey
	title: string
	description: string
}

const toggleOptions = computed<ToggleOption[]>(() => [
	{
		key: 'scoringTiers',
		title: 'Scoring Milestone Tiers',
		description: 'Show scoring tiers on results',
	},
	{
		key: 'soundEffects',
		title: 'Synthesised Tap Sounds',
		description: 'Pitch-rising Web Audio pops and record fanfare',
	},
	{
		key: 'haptics',
		title: 'Haptic Vibration',
		description: 'Subtle vibration pulse on supported mobile devices',
	},
	{
		key: 'progressRing',
		title: 'Button Countdown Ring',
		description: 'Animated progress ring around the tap button',
	},
	{
		key: 'screenWideTap',
		title: 'Screen-Wide Tap Zone',
		description: 'Count taps anywhere in the play area, not just the circle',
	},
	{
		key: 'countdownPhase',
		title: '3-2-1-GO! Countdown',
		description:
			settings.playtime > 0
				? `Brief get-ready countdown before the ${settings.playtime}-second clock starts`
				: 'Brief get-ready countdown before the timer starts',
	},
	{
		key: 'tpsBreakdown',
		title: 'Taps Per Second & Rhythm Sparkline',
		description: 'Show average speed, peak burst, and rhythm graph',
	},
	{
		key: 'particleCap',
		title: '60 Frames Per Second Particle Budget',
		description: 'Cap confetti at 200 images to prevent lag on older phones',
	},
	{
		key: 'antiCheat',
		title: 'Auto-Clicker Detection',
		description: 'Flag speeds above 35 taps per second with a playful badge',
	},
])
</script>

<template>
	<Teleport to="body">
		<div
			v-if="isOpen"
			:style="{ '--accent-color': activePreset.theme.accentColor }"
			class="modal-backdrop"
			@click.self="emit('close')"
		>
			<div aria-labelledby="settings-title" aria-modal="true" class="modal-card" role="dialog">
				<div class="modal-header">
					<h2 id="settings-title">Game Features</h2>
					<button aria-label="Close settings" class="btn-close" type="button" @click="emit('close')">
						✕
					</button>
				</div>

				<div class="modal-body">
					<PillSwitcher
						:model-value="settings.playtime"
						:options="durationOptions"
						description="Choose how long each round lasts"
						title="Round Duration (seconds)"
						@update:model-value="settings.playtime = Number($event)"
					/>

					<ToggleSwitch
						v-for="option in toggleOptions"
						:key="option.key"
						v-model="settings[option.key]"
						:description="option.description"
						:title="option.title"
					/>
				</div>

				<div class="modal-footer">
					<button class="btn-reset" type="button" @click="resetSettings">Reset Defaults</button>
					<button class="btn-done" type="button" @click="emit('close')">Done</button>
				</div>
			</div>
		</div>
	</Teleport>
</template>

<style scoped>
.modal-backdrop {
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.55);
	backdrop-filter: blur(4px);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 16px;
	z-index: 100;
}

.modal-card {
	background: #ffffff;
	color: #18181b;
	width: 100%;
	max-width: 420px;
	max-height: 85svh;
	border-radius: 24px;
	display: flex;
	flex-direction: column;
	overflow: hidden;
	box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
}

.modal-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 18px 20px;
	border-bottom: 1px solid #e4e4e7;
}

.modal-header h2 {
	font-size: 18px;
	font-weight: 800;
	color: var(--accent-color, rgb(0, 157, 224));
}

.btn-close {
	width: 32px;
	height: 32px;
	border-radius: 50%;
	background: #f4f4f5;
	color: #52525b;
	font-weight: 700;
	cursor: pointer;
	display: flex;
	align-items: center;
	justify-content: center;
}

.modal-body {
	padding: 12px 20px;
	overflow-y: auto;
	display: flex;
	flex-direction: column;
	gap: 14px;
}

.modal-footer {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 14px 20px;
	border-top: 1px solid #e4e4e7;
	background: #fafafa;
}

.btn-reset {
	font-size: 13px;
	font-weight: 600;
	color: #71717a;
	cursor: pointer;
	padding: 8px 12px;
}

.btn-reset:hover {
	color: #18181b;
}

.btn-done {
	background: var(--accent-color, rgb(0, 157, 224));
	color: #ffffff;
	font-size: 14px;
	font-weight: 700;
	padding: 10px 24px;
	border-radius: 999px;
	cursor: pointer;
}
</style>
