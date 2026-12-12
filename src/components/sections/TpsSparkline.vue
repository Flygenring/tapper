<script lang="ts" setup>
import {computed} from 'vue'
import {SPARKLINE_BUCKET_MILLISECONDS} from '../../constants/physics'

const LIVE_WINDOW_SECONDS = 30
const LIVE_MAX_BUCKETS = Math.round((LIVE_WINDOW_SECONDS * 1000) / SPARKLINE_BUCKET_MILLISECONDS)

const props = defineProps<{
	buckets: number[]
	playtime: number
	totalScore: number
	isLive?: boolean
}>()

const visibleBuckets = computed(() => {
	if(props.isLive && props.buckets.length > LIVE_MAX_BUCKETS) {
		return props.buckets.slice(-LIVE_MAX_BUCKETS)
	}
	return props.buckets
})

const normalizedBuckets = computed(() => {
	if(visibleBuckets.value.length === 0) return [0, 0]
	if(visibleBuckets.value.length === 1) return [visibleBuckets.value[0], visibleBuckets.value[0]]
	return visibleBuckets.value
})

const averageTapsPerSecond = computed(() => {
	const safePlaytime = Math.max(0.1, props.playtime)
	return (props.totalScore / safePlaytime).toFixed(1)
})

const peakTapsPerSecond = computed(() => {
	const maxHalfSecond = Math.max(...normalizedBuckets.value, 0)
	return (maxHalfSecond * 2).toFixed(1)
})

const startTimeLabel = computed(() => {
	if(props.isLive && props.playtime > LIVE_WINDOW_SECONDS) {
		return `${(props.playtime - LIVE_WINDOW_SECONDS).toFixed(1)}s`
	}
	return '0.0s'
})

const midTimeLabel = computed(() => {
	if(props.isLive && props.playtime > LIVE_WINDOW_SECONDS) {
		return `${(props.playtime - LIVE_WINDOW_SECONDS / 2).toFixed(1)}s`
	}
	return `${(props.playtime / 2).toFixed(1)}s`
})

const endTimeLabel = computed(() => `${props.playtime.toFixed(1)}s`)

const polylinePoints = computed(() => {
	const series = normalizedBuckets.value
	const maxValue = Math.max(...series, 1)
	const width = 340
	const height = 52
	const paddingX = 6
	const paddingY = 6

	return series
		.map((value, index) => {
			const x = paddingX + (index / (series.length - 1)) * (width - paddingX * 2)
			const y = height - paddingY - (value / maxValue) * (height - paddingY * 2)
			return `${x.toFixed(1)},${y.toFixed(1)}`
		})
		.join(' ')
})
</script>

<template>
	<div class="tps-card">
		<div class="tps-stats">
			<div class="tps-stat">
				<span class="tps-label">AVERAGE SPEED</span>
				<span class="tps-value">{{ averageTapsPerSecond }} <small>taps/s</small></span>
			</div>
			<div class="tps-divider"></div>
			<div class="tps-stat">
				<span class="tps-label">PEAK BURST</span>
				<span class="tps-value">{{ peakTapsPerSecond }} <small>taps/s</small></span>
			</div>
		</div>

		<div class="sparkline-wrap">
			<svg
				:aria-label="`Tapping speed rhythm over ${endTimeLabel}`"
				class="sparkline-svg"
				viewBox="0 0 340 52"
			>
				<polyline
					:points="polylinePoints"
					fill="none"
					stroke="rgba(255, 255, 255, 0.9)"
					stroke-linecap="round"
					stroke-linejoin="round"
					stroke-width="2.5"
				/>
			</svg>
			<div class="sparkline-axis">
				<span>{{ startTimeLabel }}</span>
				<span>{{ midTimeLabel }}</span>
				<span>{{ endTimeLabel }}</span>
			</div>
		</div>
	</div>
</template>

<style scoped>
.tps-card {
	width: 100%;
	background: rgba(0, 0, 0, 0.16);
	border-radius: 16px;
	padding: 12px 16px;
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.tps-stats {
	display: flex;
	align-items: center;
	justify-content: space-around;
}

.tps-stat {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 2px;
}

.tps-label {
	font-size: 10px;
	font-weight: 700;
	letter-spacing: 0.6px;
	opacity: 0.75;
}

.tps-value {
	font-size: 18px;
	font-weight: 800;
}

.tps-value small {
	font-size: 11px;
	font-weight: 600;
	opacity: 0.85;
}

.tps-divider {
	width: 1px;
	height: 26px;
	background: rgba(255, 255, 255, 0.2);
}

.sparkline-wrap {
	display: flex;
	flex-direction: column;
}

.sparkline-svg {
	width: 100%;
	height: 52px;
	overflow: visible;
}

.sparkline-axis {
	display: flex;
	justify-content: space-between;
	font-size: 10px;
	opacity: 0.65;
	font-weight: 600;
}
</style>
