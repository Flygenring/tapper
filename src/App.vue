<script setup lang="ts">
import {computed, onMounted, onUnmounted, ref, watch} from 'vue'

import type {GameState, ScoreRank} from './types/game'

import {useGameSettings} from './composables/useGameSettings'
import {useSoundEffects} from './composables/useSoundEffects'

import ImageConfetti from './components/ImageConfetti.vue'
import SettingsModal from './components/SettingsModal.vue'
import TpsSparkline from './components/TpsSparkline.vue'

const {activePreset, settings} = useGameSettings()
const {playTapPop, playCountdownBeep, playRecordFanfare} = useSoundEffects()

const AUTO_CLICKER_TPS_THRESHOLD = 35
const BUCKET_INTERVAL_MS = 500

const isUnlimited = computed(() => settings.playtime <= 0)
const gameDurationMs = computed(() => Math.max(1, settings.playtime) * 1000)
const storageKey = computed(() => `tapper-high-score-${activePreset.value.id}-${settings.playtime}`)

const gameState = ref<GameState>('start')
const score = ref<number>(0)
const highScore = ref<number>(0)
const timeLeftMs = ref<number>(gameDurationMs.value)
const elapsedTimeMs = ref<number>(0)
const countdownNumber = ref<number>(3)
const isNewRecord = ref<boolean>(false)
const isSettingsOpen = ref<boolean>(false)
const linkCopied = ref<boolean>(false)

// Challenge link state (?challenge=92&name=Alex)
const challengeTarget = ref<{name: string; score: number} | null>(null)

// Track active finger/pointer identifiers to animate press depth and prevent duplicate fires
const activePointers = ref<Set<number>>(new Set())

// 500ms buckets for the taps-per-second sparkline
const tapBuckets = ref<number[]>([])

const confettiRef = ref<InstanceType<typeof ImageConfetti> | null>(null)
const tapButtonRef = ref<HTMLButtonElement | null>(null)

let timerInterval: number | null = null
let countdownInterval: number | null = null
let roundStartTime = 0
let endTime = 0

function loadHighScore() {
	highScore.value = Number(localStorage.getItem(storageKey.value)) || 0
}

watch(
	storageKey,
	() => {
		loadHighScore()
		if(gameState.value === 'start') {
			timeLeftMs.value = gameDurationMs.value
			elapsedTimeMs.value = 0
		}
	},
	{immediate: true}
)

watch(isSettingsOpen, (open) => {
	if(open && (gameState.value === 'playing' || gameState.value === 'countdown')) {
		clearTimers()
		activePointers.value.clear()
		gameState.value = 'start'
		timeLeftMs.value = gameDurationMs.value
		elapsedTimeMs.value = 0
	}
})

const actualRoundSeconds = computed(() => {
	if(isUnlimited.value) {
		return Math.max(0.1, elapsedTimeMs.value / 1000)
	}
	return settings.playtime
})

const formattedTime = computed(() => {
	const displayMs = isUnlimited.value ? elapsedTimeMs.value : Math.max(0, timeLeftMs.value)
	return (displayMs / 1000).toFixed(1)
})

const themeVars = computed(() => ({
	'--bg-color': activePreset.value.theme.backgroundColor,
	'--accent-color': activePreset.value.theme.accentColor,
}))

// Scalable Vector Graphics progress ring geometry (radius = 124 inside 260x260 viewBox)
const RING_RADIUS = 124
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS
const ringDashOffset = computed(() => {
	if(isUnlimited.value) return 0
	const progress = Math.max(0, Math.min(1, timeLeftMs.value / gameDurationMs.value))
	return RING_CIRCUMFERENCE * (1 - progress)
})

const isSuspectedBot = computed(() => {
	if(!settings.antiCheat) return false
	return score.value / actualRoundSeconds.value > AUTO_CLICKER_TPS_THRESHOLD
})

const deliveryRank = computed<ScoreRank>(() => {
	const currentScore = score.value
	const target = challengeTarget.value?.score ?? 88
	const texts = activePreset.value.texts

	if(currentScore >= target) {
		return {
			title: challengeTarget.value
				? texts.challengeShatteredTitle(challengeTarget.value.name)
				: texts.recordShatteredTitle,
			perk: texts.recordShatteredPerk,
		}
	}
	const matched = texts.ranks.find((tier) => currentScore >= tier.minScore)
	return matched ?? {title: '', perk: ''}
})

onMounted(() => {
	const params = new URLSearchParams(window.location.search)
	const rawScore = Number(params.get('challenge'))
	const rawName = params.get('name')?.trim()
	if(rawScore > 0 && Number.isFinite(rawScore)) {
		challengeTarget.value = {
			score: Math.floor(rawScore),
			name: rawName || 'A friend',
		}
	}
})

function createInitialBuckets(): number[] {
	if(isUnlimited.value) {
		return [0]
	}
	const bucketCount = Math.max(2, Math.ceil(gameDurationMs.value / BUCKET_INTERVAL_MS))
	return Array(bucketCount).fill(0)
}

function initiateRound() {
	clearTimers()
	score.value = 0
	timeLeftMs.value = gameDurationMs.value
	elapsedTimeMs.value = 0
	isNewRecord.value = false
	linkCopied.value = false
	activePointers.value.clear()
	tapBuckets.value = createInitialBuckets()

	if(settings.countdownPhase) {
		countdownNumber.value = 3
		gameState.value = 'countdown'
		if(settings.soundEffects) playCountdownBeep(false)

		countdownInterval = window.setInterval(() => {
			countdownNumber.value--
			if(countdownNumber.value > 0) {
				if(settings.soundEffects) playCountdownBeep(false)
			} else {
				if(countdownInterval !== null) {
					clearInterval(countdownInterval)
					countdownInterval = null
				}
				if(settings.soundEffects) playCountdownBeep(true)
				beginActivePlay()
			}
		}, 650)
	} else {
		beginActivePlay()
	}
}

function beginActivePlay() {
	gameState.value = 'playing'
	roundStartTime = performance.now()
	endTime = roundStartTime + gameDurationMs.value

	timerInterval = window.setInterval(() => {
		const now = performance.now()
		elapsedTimeMs.value = now - roundStartTime

		if(!isUnlimited.value) {
			const remaining = endTime - now
			if(remaining <= 0) {
				finishGame()
			} else {
				timeLeftMs.value = remaining
			}
		}
	}, 30)
}

function registerTap(clientX?: number, clientY?: number) {
	if(gameState.value !== 'playing') return
	score.value++

	const elapsed = Math.max(0, performance.now() - roundStartTime)
	const bucketIndex = Math.floor(elapsed / BUCKET_INTERVAL_MS)

	if(isUnlimited.value) {
		while(tapBuckets.value.length <= bucketIndex) {
			tapBuckets.value.push(0)
		}
		tapBuckets.value[bucketIndex]++
	} else {
		const clampedIndex = Math.min(tapBuckets.value.length - 1, bucketIndex)
		tapBuckets.value[clampedIndex]++
	}

	if(settings.soundEffects) {
		playTapPop(score.value)
	}

	if(settings.haptics && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
		navigator.vibrate(10)
	}

	if(clientX && clientY) {
		confettiRef.value?.burst(clientX, clientY)
	} else if(tapButtonRef.value) {
		const rect = tapButtonRef.value.getBoundingClientRect()
		confettiRef.value?.burst(rect.left + rect.width / 2, rect.top + rect.height / 2)
	}
}

function handleButtonPointerDown(event: PointerEvent) {
	if(gameState.value !== 'playing') return
	if(activePointers.value.has(event.pointerId)) return
	activePointers.value.add(event.pointerId)
	registerTap(event.clientX, event.clientY)
}

function handleMainPointerDown(event: PointerEvent) {
	if(!settings.screenWideTap || gameState.value !== 'playing') return
	if(tapButtonRef.value && tapButtonRef.value.contains(event.target as Node)) return
	if(activePointers.value.has(event.pointerId)) return
	activePointers.value.add(event.pointerId)
	registerTap(event.clientX, event.clientY)
}

function handlePointerUp(event: PointerEvent) {
	activePointers.value.delete(event.pointerId)
}

function finishGame() {
	if(gameState.value !== 'playing') return
	elapsedTimeMs.value = Math.max(100, performance.now() - roundStartTime)
	clearTimers()
	activePointers.value.clear()
	timeLeftMs.value = 0
	gameState.value = 'finished'

	if(score.value > highScore.value && !isSuspectedBot.value) {
		highScore.value = score.value
		isNewRecord.value = true
		localStorage.setItem(storageKey.value, String(highScore.value))

		if(settings.soundEffects) {
			playRecordFanfare()
		}
		confettiRef.value?.burst(window.innerWidth / 2, window.innerHeight * 0.4, 30)
	}
}

async function copyChallengeLink() {
	const url = new URL(window.location.origin + window.location.pathname)
	url.searchParams.set('challenge', String(score.value))
	url.searchParams.set('name', 'Player')
	if(activePreset.value.id !== 'bolt') {
		url.searchParams.set('preset', activePreset.value.id)
	}

	try {
		await navigator.clipboard.writeText(url.toString())
		linkCopied.value = true
		setTimeout(() => {
			linkCopied.value = false
		}, 2500)
	} catch {
		window.prompt('Copy your challenge link:', url.toString())
	}
}

function clearTimers() {
	if(timerInterval !== null) {
		clearInterval(timerInterval)
		timerInterval = null
	}
	if(countdownInterval !== null) {
		clearInterval(countdownInterval)
		countdownInterval = null
	}
}

onUnmounted(() => {
	clearTimers()
})
</script>

<template>
	<div
		:style="themeVars"
		class="app"
		@pointercancel="handlePointerUp"
		@pointerup="handlePointerUp"
	>
		<ImageConfetti
			ref="confettiRef"
			:count="activePreset.confetti?.count ?? 5"
			:drag="activePreset.confetti?.drag ?? 0.985"
			:fade-rate="activePreset.confetti?.fadeRate ?? 0.008"
			:gravity="activePreset.confetti?.gravity ?? 0.16"
			:images="activePreset.images"
			:launch-speed="activePreset.confetti?.launchSpeed ?? 7.5"
			:max-particles="settings.particleCap ? 200 : 0"
			:size="activePreset.confetti?.size ?? 84"
			:upward-lift="activePreset.confetti?.upwardLift ?? 2.5"
		/>

		<SettingsModal
			:is-open="isSettingsOpen"
			@close="isSettingsOpen = false"
		/>

		<header>
			<button v-if="gameState === 'finished'" class="btn btn-share" @click="copyChallengeLink">
				{{ linkCopied ? activePreset.texts.shareCopiedButton : activePreset.texts.shareButton }}
			</button>
			<div v-else class="header-spacer"></div>
			<div class="high-score">Best: {{ highScore }}</div>
			<button
				aria-label="Open feature settings"
				class="btn-settings"
				title="Game Settings"
				@click="isSettingsOpen = true"
			>
				⚙️
			</button>
		</header>

		<main
			:class="{ 'screen-wide-active': settings.screenWideTap && gameState === 'playing' }"
			@pointerdown="handleMainPointerDown"
		>
			<!-- Start Screen -->
			<div v-if="gameState === 'start'" class="screen">
				<p v-for="(line, index) in activePreset.texts.taglines" :key="index" class="tagline">
					{{ line }}
				</p>
				<p v-if="challengeTarget" class="tagline">
					{{ activePreset.texts.challengeRecordLine(challengeTarget.name, challengeTarget.score) }}
				</p>
				<p v-else class="tagline">{{ activePreset.texts.defaultRecordLine }}</p>
				<button class="btn btn-start" @click="initiateRound">{{ activePreset.texts.startButton }}</button>
			</div>

			<!-- 3-2-1 Countdown Screen -->
			<div v-else-if="gameState === 'countdown'" class="screen">
				<p class="tagline">{{ activePreset.texts.countdownPrompt }}</p>
				<div class="countdown-number">{{ countdownNumber }}</div>
			</div>

			<!-- Active Game Screen -->
			<div v-else-if="gameState === 'playing'" class="screen">
				<div class="timer">{{ formattedTime }}</div>
				<div class="current-count">{{ score }}</div>

				<div class="tap-button-wrapper">
					<svg
						v-if="settings.progressRing && !isUnlimited"
						aria-hidden="true"
						class="progress-ring"
						viewBox="0 0 260 260"
					>
						<circle
							:r="RING_RADIUS"
							class="progress-ring-bg"
							cx="130"
							cy="130"
						/>
						<circle
							:r="RING_RADIUS"
							:stroke-dasharray="RING_CIRCUMFERENCE"
							:stroke-dashoffset="ringDashOffset"
							class="progress-ring-fg"
							cx="130"
							cy="130"
						/>
					</svg>

					<button
						ref="tapButtonRef"
						:class="{ 'is-pressed': activePointers.size > 0 }"
						class="btn btn-tap"
						@pointercancel="handlePointerUp"
						@pointerleave="handlePointerUp"
						@pointerup="handlePointerUp"
						@pointerdown.prevent="handleButtonPointerDown"
						@contextmenu.prevent
					>
						{{ activePreset.texts.tapButton }}
					</button>
				</div>

				<button
					v-if="isUnlimited"
					class="btn btn-finish"
					type="button"
					@pointerdown.stop
					@click="finishGame"
				>
					Finish Round
				</button>

				<p v-if="settings.screenWideTap" class="wide-hint">
					Screen-wide tap enabled
				</p>
			</div>

			<!-- Results Screen -->
			<div v-else class="screen results-screen">
				<div v-if="isSuspectedBot" class="badge bot-badge">{{ activePreset.texts.botBadge }}</div>
				<div v-else-if="isNewRecord" class="badge">{{ activePreset.texts.newRecordBadge }}</div>

				<div class="result-count">{{ score }}</div>

				<div v-if="settings.scoringTiers && !isSuspectedBot" class="rank-card">
					<div class="rank-title">{{ deliveryRank.title }}</div>
					<div class="rank-perk">{{ deliveryRank.perk }}</div>
				</div>

				<TpsSparkline
					v-if="settings.tpsBreakdown"
					:buckets="tapBuckets"
					:playtime="actualRoundSeconds"
					:total-score="score"
				/>
			</div>
		</main>

		<div v-if="gameState === 'finished'" class="result-actions">
			<button class="btn btn-start" @click="initiateRound">{{ activePreset.texts.tryAgainButton }}</button>
		</div>
	</div>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.app {
	color: rgb(255, 255, 255);
	user-select: none;
	background: var(--bg-color, #009de0);
	flex-direction: column;
	min-height: 100svh;
	display: flex;
}

header {
	display: grid;
	grid-template-columns: 1fr auto 1fr;
	align-items: center;
	padding: 20px 24px;
}

.btn-share {
	justify-self: start;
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

.screen {
	flex-direction: column;
	align-items: center;
	gap: 28px;
	width: 100%;
	max-width: 360px;
	display: flex;
}

.results-screen {
	gap: 18px;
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

.result-count {
	letter-spacing: -5px;
	font-size: 88px;
	font-weight: 800;
	line-height: 1;
}

.badge {
	color: var(--accent-color, #009de0);
	text-transform: uppercase;
	letter-spacing: 1px;
	background: rgb(255, 255, 255);
	border-radius: 999px;
	padding: 6px 16px;
	font-size: 14px;
	font-weight: 700;
}

.bot-badge {
	background: #fef08a;
	color: #854d0e;
}

.rank-card {
	background: rgba(255, 255, 255, 0.16);
	border: 1px solid rgba(255, 255, 255, 0.28);
	border-radius: 16px;
	padding: 12px 16px;
	text-align: center;
	width: 100%;
}

.rank-title {
	font-size: 16px;
	font-weight: 800;
	margin-bottom: 2px;
}

.rank-perk {
	font-size: 13px;
	opacity: 0.9;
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

.progress-ring {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
	transform: rotate(-90deg);
	pointer-events: none;
}

.progress-ring-bg {
	fill: none;
	stroke: rgba(255, 255, 255, 0.25);
	stroke-width: 8;
}

.progress-ring-fg {
	fill: none;
	stroke: #ffffff;
	stroke-width: 8;
	stroke-linecap: round;
	transition: stroke-dashoffset 40ms linear;
}

.btn {
	cursor: pointer;
	-webkit-tap-highlight-color: transparent;
	touch-action: manipulation;
	border-radius: 16px;
	font-weight: 700;
	transition: transform 80ms, opacity 80ms;
	position: relative;
	z-index: 10;
}

.btn:active {
	opacity: 0.9;
	transform: scale(0.95);
}

.btn-start {
	color: var(--accent-color, #009de0);
	background: rgb(255, 255, 255);
	border-radius: 999px;
	padding: 16px 44px;
	font-size: 18px;
}

.btn-share {
	color: #ffffff;
	background: rgba(0, 0, 0, 0.2);
	border: 1px solid rgba(255, 255, 255, 0.35);
	border-radius: 999px;
	padding: 10px 22px;
	font-size: 14px;
}

.btn-finish {
	color: #ffffff;
	background: rgba(0, 0, 0, 0.25);
	border: 1px solid rgba(255, 255, 255, 0.4);
	border-radius: 999px;
	padding: 10px 24px;
	font-size: 14px;
}

.result-actions {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 10px;
	margin-top: 4px;
	padding-bottom: 24px;
}

.btn-tap {
	touch-action: none;
	user-select: none;
	-webkit-user-select: none;
	-webkit-touch-callout: none;
	color: var(--accent-color, #009de0);
	background: rgb(255, 255, 255);
	border-radius: 50%;
	width: 210px;
	height: 210px;
	font-size: 36px;
	box-shadow: rgba(0, 0, 0, 0.2) 0 8px 32px;
}

.btn-tap.is-pressed {
	opacity: 0.92;
	transform: scale(0.94);
}

@media (min-width: 480px) {
	.btn-tap {
		width: 246px;
		height: 246px;
	}
}

.wide-hint {
	font-size: 12px;
	opacity: 0.75;
	margin-top: -14px;
}
</style>
