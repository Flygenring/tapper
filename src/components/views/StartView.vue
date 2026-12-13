<script lang="ts" setup>
import type {ChallengeTarget} from '../../types/game'
import type {PresetTexts} from '../../types/preset'

defineProps<{
	texts: PresetTexts
	challengeTarget: ChallengeTarget | null
}>()

const emit = defineEmits<{
	start: []
}>()
</script>

<template>
	<div class="screen">
		<p v-for="(line, index) in texts.taglines" :key="index" class="tagline">
			{{ line }}
		</p>
		<p v-if="challengeTarget" class="tagline">
			{{ texts.challengeRecordLine(challengeTarget.name, challengeTarget.score) }}
		</p>
		<p v-else class="tagline">{{ texts.defaultRecordLine }}</p>
		<button class="btn-start" type="button" @click="emit('start')">
			{{ texts.startButton }}
		</button>
	</div>
</template>

<!--suppress CssUnresolvedCustomProperty -->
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

.btn-start {
	cursor: pointer;
	-webkit-tap-highlight-color: transparent;
	touch-action: manipulation;
	color: var(--btn-text-color, var(--accent-color, #009de0));
	background: var(--btn-bg-color, rgb(255, 255, 255));
	border: 1px solid rgba(255, 255, 255, 0.14);
	border-radius: 999px;
	padding: 16px 44px;
	font-size: 18px;
	font-weight: 700;
	transition: transform 80ms, opacity 80ms;
}

.btn-start:active {
	opacity: 0.9;
	transform: scale(0.95);
}
</style>
