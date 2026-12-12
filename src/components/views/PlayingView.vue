<script lang="ts" setup>
import {ref} from 'vue'
import ProgressRing from '../primitives/ProgressRing.vue'
import TapCircleButton from '../primitives/TapCircleButton.vue'
import TpsSparkline from '../sections/TpsSparkline.vue'

defineProps<{
	formattedTime: string
	score: number
	progress: number
	isUnlimited: boolean
	showProgressRing: boolean
	showTpsBreakdown: boolean
	screenWideTap: boolean
	tapButtonLabel: string
	finishRoundLabel: string
	activePointerCount: number
	tapBuckets: number[]
	roundDurationSeconds: number
}>()

const emit = defineEmits<{
	buttonPointerDown: [event: PointerEvent]
	pointerUp: [event: PointerEvent]
	finishRound: []
}>()

const tapCircleRef = ref<InstanceType<typeof TapCircleButton> | null>(null)

function getButtonCenter(): {x: number; y: number} | null {
	return tapCircleRef.value?.getCenterCoordinates() ?? null
}

function isButtonTarget(target: EventTarget | null): boolean {
	return tapCircleRef.value?.containsTarget(target) ?? false
}

defineExpose({
	getButtonCenter,
	isButtonTarget,
})
</script>

<template>
	<div class="screen">
		<div class="timer">{{ formattedTime }}</div>
		<div class="current-count">{{ score }}</div>

		<div class="tap-button-wrapper">
			<ProgressRing v-if="showProgressRing && !isUnlimited" :progress="progress" />

			<TapCircleButton
				ref="tapCircleRef"
				:is-pressed="activePointerCount > 0"
				:label="tapButtonLabel"
				@pointer-down="emit('buttonPointerDown', $event)"
				@pointer-up="emit('pointerUp', $event)"
			/>
		</div>

		<TpsSparkline
			v-if="isUnlimited && showTpsBreakdown"
			:buckets="tapBuckets"
			:is-live="true"
			:playtime="roundDurationSeconds"
			:total-score="score"
		/>

		<button
			v-if="isUnlimited"
			class="btn-finish"
			type="button"
			@click="emit('finishRound')"
			@pointerdown.stop
		>
			{{ finishRoundLabel }}
		</button>

		<p v-if="screenWideTap" class="wide-hint">
			Screen-wide tap enabled
		</p>
	</div>
</template>

<style scoped>
.screen {
	flex-direction: column;
	align-items: center;
	gap: 24px;
	width: 100%;
	max-width: 440px;
	display: flex;
}

.timer {
	letter-spacing: -4px;
	font-size: 80px;
	font-weight: 800;
	line-height: 1;
	font-variant-numeric: tabular-nums;
}

.current-count {
	opacity: 0.85;
	font-size: 48px;
	font-weight: 700;
}

.tap-button-wrapper {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 240px;
	height: 240px;
}

@media (min-width: 480px) {
	.tap-button-wrapper {
		width: 280px;
		height: 280px;
	}
}

.btn-finish {
	cursor: pointer;
	-webkit-tap-highlight-color: transparent;
	touch-action: manipulation;
	color: #ffffff;
	background: rgba(0, 0, 0, 0.25);
	border: 1px solid rgba(255, 255, 255, 0.4);
	border-radius: 999px;
	padding: 10px 24px;
	font-size: 14px;
	font-weight: 700;
	position: relative;
	z-index: 10;
	transition: transform 80ms, opacity 80ms;
}

.btn-finish:active {
	opacity: 0.9;
	transform: scale(0.95);
}

.wide-hint {
	font-size: 12px;
	opacity: 0.75;
	margin-top: -10px;
}
</style>
