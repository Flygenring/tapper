<script lang="ts" setup>
defineProps<{
	prompt: string
	countdownNumber: number
}>()
</script>

<template>
	<div class="screen">
		<p class="tagline">{{ prompt }}</p>
		<div :key="countdownNumber" class="countdown-number">
			{{ countdownNumber }}
		</div>
	</div>
</template>

<style scoped>
.screen {
	flex-direction: column;
	align-items: center;
	gap: 28px;
	width: 100%;
	max-width: 360px;
	display: flex;
}

.tagline {
	text-align: center;
	margin: 0;
	font-size: 22px;
	font-weight: 600;
	line-height: 1.3;
}

.countdown-number {
	font-size: 120px;
	font-weight: 800;
	line-height: 1;
	animation: popIn 0.4s ease;
}

@keyframes popIn {
	0% {
		transform: scale(0.5);
		opacity: 0;
	}
	70% {
		transform: scale(1.1);
	}
	100% {
		transform: scale(1);
		opacity: 1;
	}
}
</style>
