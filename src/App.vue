<script lang="ts" setup>
import {computed, ref, watch} from 'vue'
import AppHeader from './components/sections/AppHeader.vue'
import ImageConfetti from './components/sections/ImageConfetti.vue'
import SettingsModal from './components/sections/SettingsModal.vue'
import CountdownView from './components/views/CountdownView.vue'
import PlayingView from './components/views/PlayingView.vue'
import ResultsView from './components/views/ResultsView.vue'
import StartView from './components/views/StartView.vue'
import {useGameSession} from './composables/useGameSession'
import {useGameSettings} from './composables/useGameSettings'
import {COPY_FEEDBACK_MILLISECONDS} from './constants/game'
import {buildChallengeUrl} from './engines/challengeCodec'

const {activePreset, settings} = useGameSettings()

const isSettingsOpen = ref<boolean>(false)
const linkCopied = ref<boolean>(false)
const activePointers = ref<Set<number>>(new Set())

const confettiRef = ref<InstanceType<typeof ImageConfetti> | null>(null)
const playingViewRef = ref<InstanceType<typeof PlayingView> | null>(null)

const session = useGameSession({
	onTapBurst(clientX, clientY) {
		if(clientX !== undefined && clientY !== undefined) {
			confettiRef.value?.burst(clientX, clientY)
			return
		}
		const center = playingViewRef.value?.getButtonCenter()
		if(center) {
			confettiRef.value?.burst(center.x, center.y)
		}
	},
	onRecordBurst() {
		confettiRef.value?.celebrate()
	},
})

watch(isSettingsOpen, (open) => {
	if(open && (session.gameState.value === 'playing' || session.gameState.value === 'countdown')) {
		activePointers.value.clear()
		session.cancelActiveRound()
	}
})

const themeVariables = computed(() => ({
	'--bg-color': activePreset.value.theme.backgroundColor,
	'--accent-color': activePreset.value.theme.accentColor,
	'--btn-bg-color': activePreset.value.theme.buttonBackgroundColor ?? '#ffffff',
	'--btn-text-color': activePreset.value.theme.buttonTextColor ?? activePreset.value.theme.accentColor,
}))

function handleStartRound() {
	linkCopied.value = false
	activePointers.value.clear()
	session.initiateRound()
}

function handleButtonPointerDown(event: PointerEvent) {
	if(session.gameState.value !== 'playing') return
	if(activePointers.value.has(event.pointerId)) return
	activePointers.value.add(event.pointerId)
	session.registerTap(event.clientX, event.clientY)
}

function handleMainPointerDown(event: PointerEvent) {
	if(!settings.interface.screenWideTap || session.gameState.value !== 'playing') return
	if(playingViewRef.value?.isButtonTarget(event.target)) return
	if(activePointers.value.has(event.pointerId)) return
	activePointers.value.add(event.pointerId)
	session.registerTap(event.clientX, event.clientY)
}

function handlePointerUp(event: PointerEvent) {
	activePointers.value.delete(event.pointerId)
}

function handleFinishRound() {
	activePointers.value.clear()
	session.finishRound()
}

async function handleCopyChallengeLink() {
	const url = buildChallengeUrl(session.score.value, activePreset.value.id)
	try {
		await navigator.clipboard.writeText(url)
		linkCopied.value = true
		setTimeout(() => {
			linkCopied.value = false
		}, COPY_FEEDBACK_MILLISECONDS)
	} catch {
		window.prompt('Copy your challenge link:', url)
	}
}
</script>

<template>
	<div
		:style="themeVariables"
		class="app"
		@pointercancel="handlePointerUp"
		@pointerup="handlePointerUp"
	>
		<ImageConfetti ref="confettiRef" :images="activePreset.images" />

		<SettingsModal :is-open="isSettingsOpen" @close="isSettingsOpen = false" />

		<AppHeader
			:high-score="session.highScore.value"
			:share-label="
				linkCopied ? activePreset.texts.shareCopiedButton : activePreset.texts.shareButton
			"
			:show-share-button="
				session.gameState.value === 'finished' && settings.interface.challengeShare
			"
			@open-settings="isSettingsOpen = true"
			@share="handleCopyChallengeLink"
		/>

		<main
			:class="{
				'screen-wide-active':
					settings.interface.screenWideTap && session.gameState.value === 'playing',
			}"
			@pointerdown="handleMainPointerDown"
		>
			<StartView
				v-if="session.gameState.value === 'start'"
				:challenge-target="session.challengeTarget.value"
				:texts="activePreset.texts"
				@start="handleStartRound"
			/>

			<CountdownView
				v-else-if="session.gameState.value === 'countdown'"
				:countdown-number="session.countdownNumber.value"
				:prompt="activePreset.texts.countdownPrompt"
			/>

			<PlayingView
				v-else-if="session.gameState.value === 'playing'"
				ref="playingViewRef"
				:active-pointer-count="activePointers.size"
				:finish-round-label="activePreset.texts.finishRoundButton"
				:formatted-time="session.formattedTime.value"
				:is-unlimited="session.isUnlimited.value"
				:progress="session.timerProgress.value"
				:round-duration-seconds="session.actualRoundSeconds.value"
				:score="session.score.value"
				:screen-wide-tap="settings.interface.screenWideTap"
				:show-progress-ring="settings.interface.progressRing"
				:show-tps-breakdown="settings.interface.tpsBreakdown"
				:tap-buckets="session.tapBuckets.value"
				:tap-button-label="activePreset.texts.tapButton"
				@button-pointer-down="handleButtonPointerDown"
				@finish-round="handleFinishRound"
				@pointer-up="handlePointerUp"
			/>

			<ResultsView
				v-else
				:is-new-record="session.isNewRecord.value"
				:is-suspected-bot="session.isSuspectedBot.value"
				:rank="session.deliveryRank.value"
				:round-duration-seconds="session.actualRoundSeconds.value"
				:score="session.score.value"
				:show-scoring-tiers="settings.interface.scoringTiers"
				:show-tps-breakdown="settings.interface.tpsBreakdown"
				:tap-buckets="session.tapBuckets.value"
				:texts="activePreset.texts"
			/>
		</main>

		<div v-if="session.gameState.value === 'finished'" class="result-actions">
			<button class="btn-try-again" type="button" @click="handleStartRound">
				{{ activePreset.texts.tryAgainButton }}
			</button>
		</div>
	</div>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.app {
	color: rgb(255, 255, 255);
	user-select: none;
	-webkit-user-select: none;
	background: var(--bg-color, #009de0);
	flex-direction: column;
	min-height: 100svh;
	display: flex;
}

main {
	flex: 1 1 0;
	justify-content: center;
	align-items: center;
	padding: 16px 24px;
	display: flex;
}

main.screen-wide-active {
	touch-action: none;
	cursor: pointer;
}

.result-actions {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10px;
	margin-top: 4px;
	padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px));
}

.btn-try-again {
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

.btn-try-again:active {
	opacity: 0.9;
	transform: scale(0.95);
}
</style>
