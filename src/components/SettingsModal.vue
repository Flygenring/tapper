<script lang="ts" setup>
import {computed} from 'vue'
import type {GameSettings} from '../types/game'

import {useGameSettings} from '../composables/useGameSettings'

defineProps<{
	isOpen: boolean
}>()

const emit = defineEmits<{
	close: []
}>()

const {settings, resetSettings} = useGameSettings()

const durationChoices = [5, 10, 30, -1] as const

type BooleanSettingKey = {
	[K in keyof GameSettings]: GameSettings[K] extends boolean ? K : never
}[keyof GameSettings]

interface SettingOption {
	key: BooleanSettingKey
	title: string
	description: string
}

const options = computed<SettingOption[]>(() => [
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
		<div v-if="isOpen" class="modal-backdrop" @click.self="emit('close')">
			<div aria-labelledby="settings-title" aria-modal="true" class="modal-card" role="dialog">
				<div class="modal-header">
					<h2 id="settings-title">Game Features</h2>
					<button aria-label="Close settings" class="btn-close" @click="emit('close')">✕</button>
				</div>

				<div class="modal-body">
					<!-- Numeric Pill Switcher Row -->
					<div class="setting-row setting-row--static">
						<div class="setting-info">
							<span id="duration-label" class="setting-title">Round Duration (seconds)</span>
							<span class="setting-desc">Choose how long each round lasts</span>
						</div>

						<div
							aria-labelledby="duration-label"
							class="pill-switcher"
							role="radiogroup"
						>
							<button
								v-for="choice in durationChoices"
								:key="choice"
								:aria-checked="settings.playtime === choice"
								:class="{ 'is-active': settings.playtime === choice }"
								class="pill-option"
								role="radio"
								type="button"
								@click="settings.playtime = choice"
							>
								{{ choice > 0 ? `${choice}s` : 'Unlimited' }}
							</button>
						</div>
					</div>

					<!-- Toggle Switch Rows -->
					<label
						v-for="option in options"
						:key="option.key"
						class="setting-row"
					>
						<div class="setting-info">
							<span class="setting-title">{{ option.title }}</span>
							<span class="setting-desc">{{ option.description }}</span>
						</div>
						<input
							v-model="settings[option.key]"
							class="toggle-input"
							type="checkbox"
						/>
						<span aria-hidden="true" class="toggle-track">
							<span class="toggle-thumb"></span>
						</span>
					</label>
				</div>

				<div class="modal-footer">
					<button class="btn-reset" @click="resetSettings">Reset Defaults</button>
					<button class="btn-done" @click="emit('close')">Done</button>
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
	color: rgb(0, 157, 224);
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

.setting-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	cursor: pointer;
	user-select: none;
}

.setting-row--static {
	cursor: default;
}

.setting-info {
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.setting-title {
	font-size: 14px;
	font-weight: 700;
	color: #18181b;
}

.setting-desc {
	font-size: 12px;
	color: #71717a;
	line-height: 1.3;
}

/* Pill Switcher Styles */
.pill-switcher {
	flex-shrink: 0;
	display: inline-flex;
	background: #f4f4f5;
	padding: 3px;
	border-radius: 999px;
	gap: 2px;
}

.pill-option {
	border: none;
	background: transparent;
	min-width: 34px;
	padding: 5px 8px;
	border-radius: 999px;
	font-size: 12px;
	font-weight: 700;
	color: #71717a;
	cursor: pointer;
	transition: background-color 150ms ease, color 150ms ease, box-shadow 150ms ease;
}

.pill-option:hover:not(.is-active) {
	color: #18181b;
}

.pill-option.is-active {
	background: rgb(0, 157, 224);
	color: #ffffff;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.pill-option:focus-visible {
	outline: 2px solid rgb(0, 157, 224);
	outline-offset: 2px;
}

/* Toggle Switch Styles */
.toggle-input {
	position: absolute;
	opacity: 0;
	width: 0;
	height: 0;
}

.toggle-track {
	flex-shrink: 0;
	width: 44px;
	height: 26px;
	background: #d4d4d8;
	border-radius: 999px;
	padding: 3px;
	transition: background 180ms ease;
	display: flex;
	align-items: center;
}

.toggle-thumb {
	width: 20px;
	height: 20px;
	background: #ffffff;
	border-radius: 50%;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
	transition: transform 180ms ease;
}

.toggle-input:checked + .toggle-track {
	background: rgb(0, 157, 224);
}

.toggle-input:checked + .toggle-track .toggle-thumb {
	transform: translateX(18px);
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
	background: rgb(0, 157, 224);
	color: #ffffff;
	font-size: 14px;
	font-weight: 700;
	padding: 10px 24px;
	border-radius: 999px;
	cursor: pointer;
}
</style>