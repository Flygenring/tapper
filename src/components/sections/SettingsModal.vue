<script lang="ts" setup>
import {computed} from 'vue'
import {useGameSettings} from '../../composables/useGameSettings'
import {DURATION_CHOICES} from '../../constants/game'
import {CONFETTI_FEEL_PROFILES, type ConfettiFeelId} from '../../constants/physics'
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

const confettiFeelOptions = CONFETTI_FEEL_PROFILES.map((profile) => ({
	value: profile.id,
	label: profile.label,
}))

const activeConfettiFeel = computed<ConfettiFeelId>(() => {
	const current = settings.physics
	const matched = CONFETTI_FEEL_PROFILES.find(
		(profile) =>
			profile.physics.speed === current.speed &&
			profile.physics.lift === current.lift &&
			profile.physics.gravity === current.gravity &&
			profile.physics.airResistance === current.airResistance &&
			profile.physics.fadeSeconds === current.fadeSeconds
	)
	return matched ? matched.id : 'custom'
})

function applyConfettiFeel(value: string | number) {
	const matched = CONFETTI_FEEL_PROFILES.find((profile) => profile.id === String(value))
	if(matched) {
		Object.assign(settings.physics, matched.physics)
	}
}

const countdownDescription = computed(() =>
	settings.gameplay.playtime > 0
		? `Brief get-ready countdown before the ${settings.gameplay.playtime}-second clock starts`
		: 'Brief get-ready countdown before the timer starts'
)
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
					<div class="settings-group-label">Gameplay</div>
					<PillSwitcher
						:options="durationOptions"
						:selected-value="settings.gameplay.playtime"
						description="Choose how long each round lasts"
						title="Round Duration (seconds)"
						@select-option="settings.gameplay.playtime = Number($event)"
					/>
					<ToggleSwitch
						:is-checked="settings.gameplay.antiCheat"
						description="Flag speeds above 35 taps per second with a playful badge"
						title="Auto-Clicker Detection"
						@toggle="settings.gameplay.antiCheat = $event"
					/>

					<div class="settings-group-label">Interface</div>
					<ToggleSwitch
						:is-checked="settings.interface.scoringTiers"
						description="Show scoring tiers on results"
						title="Scoring Milestone Tiers"
						@toggle="settings.interface.scoringTiers = $event"
					/>
					<ToggleSwitch
						:is-checked="settings.interface.progressRing"
						description="Animated progress ring around the tap button"
						title="Button Countdown Ring"
						@toggle="settings.interface.progressRing = $event"
					/>
					<ToggleSwitch
						:is-checked="settings.interface.screenWideTap"
						description="Count taps anywhere in the play area, not just the circle"
						title="Screen-Wide Tap Zone"
						@toggle="settings.interface.screenWideTap = $event"
					/>
					<ToggleSwitch
						:is-checked="settings.interface.countdownPhase"
						:description="countdownDescription"
						title="3-2-1-GO! Countdown"
						@toggle="settings.interface.countdownPhase = $event"
					/>
					<ToggleSwitch
						:is-checked="settings.interface.tpsBreakdown"
						description="Show average speed, peak burst, and rhythm graph"
						title="Taps Per Second & Rhythm Sparkline"
						@toggle="settings.interface.tpsBreakdown = $event"
					/>
					<ToggleSwitch
						:is-checked="settings.interface.challengeShare"
						description="Show the share button on results to challenge friends"
						title="Challenge Friend Link"
						@toggle="settings.interface.challengeShare = $event"
					/>

					<div class="settings-group-label">Feedback & Confetti</div>
					<PillSwitcher
						:options="confettiFeelOptions"
						:selected-value="activeConfettiFeel"
						description="Choose how confetti bursts and drifts across the screen"
						title="Confetti Feel"
						@select-option="applyConfettiFeel($event)"
					/>
					<ToggleSwitch
						:is-checked="settings.feedback.soundEffects"
						description="Pitch-rising Web Audio pops and record fanfare"
						title="Synthesised Tap Sounds"
						@toggle="settings.feedback.soundEffects = $event"
					/>
					<ToggleSwitch
						:is-checked="settings.feedback.haptics"
						description="Subtle vibration pulse on supported mobile devices"
						title="Haptic Vibration"
						@toggle="settings.feedback.haptics = $event"
					/>
					<ToggleSwitch
						:is-checked="settings.confetti.particleCap"
						description="Cap confetti at 200 images to prevent lag on older phones"
						title="60 Frames Per Second Particle Budget"
						@toggle="settings.confetti.particleCap = $event"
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

<!--suppress CssUnresolvedCustomProperty -->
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
	padding: 12px 20px 16px;
	overflow-y: auto;
	display: flex;
	flex-direction: column;
	gap: 14px;
}

.settings-group-label {
	font-size: 11px;
	font-weight: 800;
	text-transform: uppercase;
	letter-spacing: 0.7px;
	color: #a1a1aa;
	margin-top: 4px;
}

.settings-group-label:first-child {
	margin-top: 0;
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
