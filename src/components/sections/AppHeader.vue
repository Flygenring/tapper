<script lang="ts" setup>
defineProps<{
	highScore: number
	showShareButton: boolean
	shareLabel: string
}>()

const emit = defineEmits<{
	share: []
	openSettings: []
}>()
</script>

<template>
	<header class="app-header">
		<button v-if="showShareButton" class="btn-share" type="button" @click="emit('share')">
			{{ shareLabel }}
		</button>
		<div v-else class="header-spacer"></div>

		<div class="high-score">Best: {{ highScore }}</div>

		<button
			aria-label="Open feature settings"
			class="btn-settings"
			title="Game Settings"
			type="button"
			@click="emit('openSettings')"
		>
			⚙️
		</button>
	</header>
</template>

<style scoped>
.app-header {
	display: grid;
	grid-template-columns: 1fr auto 1fr;
	align-items: center;
	padding: calc(20px + env(safe-area-inset-top, 0px)) 24px 20px;
}

.btn-share {
	justify-self: start;
	cursor: pointer;
	-webkit-tap-highlight-color: transparent;
	touch-action: manipulation;
	color: #ffffff;
	background: rgba(0, 0, 0, 0.2);
	border: 1px solid rgba(255, 255, 255, 0.35);
	border-radius: 999px;
	padding: 10px 22px;
	font-size: 14px;
	font-weight: 700;
	transition: transform 80ms, opacity 80ms;
}

.btn-share:active {
	opacity: 0.9;
	transform: scale(0.95);
}

.high-score {
	background: rgba(0, 0, 0, 0.15);
	border-radius: 999px;
	padding: 6px 14px;
	font-size: 14px;
	font-weight: 600;
}

.btn-settings {
	justify-self: end;
	width: 36px;
	height: 36px;
	border-radius: 50%;
	background: rgba(0, 0, 0, 0.15);
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 17px;
	cursor: pointer;
	transition: transform 150ms ease, background 150ms ease;
}

.btn-settings:hover {
	background: rgba(0, 0, 0, 0.25);
	transform: rotate(30deg);
}
</style>
