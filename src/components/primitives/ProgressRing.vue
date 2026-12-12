<script lang="ts" setup>
import {computed} from 'vue'
import {PROGRESS_RING_RADIUS} from '../../constants/physics'

const props = defineProps<{
	progress: number
}>()

const circumference = 2 * Math.PI * PROGRESS_RING_RADIUS

const dashOffset = computed(() => {
	const clamped = Math.max(0, Math.min(1, props.progress))
	return circumference * (1 - clamped)
})
</script>

<template>
	<svg aria-hidden="true" class="progress-ring" viewBox="0 0 260 260">
		<circle
			:r="PROGRESS_RING_RADIUS"
			class="progress-ring-background"
			cx="130"
			cy="130"
		/>
		<circle
			:r="PROGRESS_RING_RADIUS"
			:stroke-dasharray="circumference"
			:stroke-dashoffset="dashOffset"
			class="progress-ring-foreground"
			cx="130"
			cy="130"
		/>
	</svg>
</template>

<style scoped>
.progress-ring {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	transform: rotate(-90deg);
	pointer-events: none;
}

.progress-ring-background {
	fill: none;
	stroke: rgba(255, 255, 255, 0.25);
	stroke-width: 8;
}

.progress-ring-foreground {
	fill: none;
	stroke: #ffffff;
	stroke-width: 8;
	stroke-linecap: round;
	transition: stroke-dashoffset 40ms linear;
}
</style>
