import {computed, onMounted, onUnmounted, ref, watch} from 'vue'
import {
	AUTO_CLICKER_TPS_THRESHOLD,
	COUNTDOWN_START_NUMBER,
	COUNTDOWN_STEP_MILLISECONDS,
	DEFAULT_RECORD_TARGET,
	HAPTIC_PULSE_MILLISECONDS,
	HIGH_SCORE_STORAGE_PREFIX,
	TIMER_TICK_MILLISECONDS,
} from '../constants/game'
import {SPARKLINE_BUCKET_MILLISECONDS} from '../constants/physics'
import {parseChallengeFromLocation} from '../engines/challengeCodec'
import type {ChallengeTarget, GameState, ScoreRank} from '../types/game'
import {useGameSettings} from './useGameSettings'
import {useSoundEffects} from './useSoundEffects'

export interface SessionCallbacks {
	onTapBurst: (clientX?: number, clientY?: number) => void
	onRecordBurst: () => void
}

export function useGameSession(callbacks: SessionCallbacks) {
	const {activePreset, settings} = useGameSettings()
	const {playTapPop, playCountdownBeep, playRecordFanfare} = useSoundEffects()

	const isUnlimited = computed(() => settings.gameplay.playtime <= 0)
	const gameDurationMilliseconds = computed(() => Math.max(1, settings.gameplay.playtime) * 1000)
	const storageKey = computed(
		() => `${HIGH_SCORE_STORAGE_PREFIX}-${activePreset.value.id}-${settings.gameplay.playtime}`
	)

	const gameState = ref<GameState>('start')
	const score = ref<number>(0)
	const highScore = ref<number>(0)
	const timeLeftMilliseconds = ref<number>(gameDurationMilliseconds.value)
	const elapsedTimeMilliseconds = ref<number>(0)
	const countdownNumber = ref<number>(COUNTDOWN_START_NUMBER)
	const isNewRecord = ref<boolean>(false)
	const challengeTarget = ref<ChallengeTarget | null>(null)
	const tapBuckets = ref<number[]>([])

	let timerIntervalId: number | null = null
	let countdownIntervalId: number | null = null
	let roundStartTime = 0
	let roundEndTime = 0

	function loadHighScore() {
		highScore.value = Number(localStorage.getItem(storageKey.value)) || 0
	}

	watch(
		storageKey,
		() => {
			loadHighScore()
			if(gameState.value === 'start') {
				timeLeftMilliseconds.value = gameDurationMilliseconds.value
				elapsedTimeMilliseconds.value = 0
			}
		},
		{immediate: true}
	)

	const actualRoundSeconds = computed(() =>
		isUnlimited.value
			? Math.max(0.1, elapsedTimeMilliseconds.value / 1000)
			: settings.gameplay.playtime
	)

	const formattedTime = computed(() => {
		const displayMilliseconds = isUnlimited.value
			? elapsedTimeMilliseconds.value
			: Math.max(0, timeLeftMilliseconds.value)
		return (displayMilliseconds / 1000).toFixed(1)
	})

	const timerProgress = computed(() => {
		if(isUnlimited.value) return 1
		return Math.max(0, Math.min(1, timeLeftMilliseconds.value / gameDurationMilliseconds.value))
	})

	const isSuspectedBot = computed(() => {
		if(!settings.gameplay.antiCheat) return false
		return score.value / actualRoundSeconds.value > AUTO_CLICKER_TPS_THRESHOLD
	})

	const deliveryRank = computed<ScoreRank>(() => {
		const currentScore = score.value
		const target = challengeTarget.value?.score ?? DEFAULT_RECORD_TARGET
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
		challengeTarget.value = parseChallengeFromLocation()
	})

	function createInitialBuckets(): number[] {
		if(isUnlimited.value) return [0]
		const bucketCount = Math.max(
			2,
			Math.ceil(gameDurationMilliseconds.value / SPARKLINE_BUCKET_MILLISECONDS)
		)
		return Array(bucketCount).fill(0)
	}

	function clearTimers() {
		if(timerIntervalId !== null) {
			clearInterval(timerIntervalId)
			timerIntervalId = null
		}
		if(countdownIntervalId !== null) {
			clearInterval(countdownIntervalId)
			countdownIntervalId = null
		}
	}

	function cancelActiveRound() {
		clearTimers()
		gameState.value = 'start'
		timeLeftMilliseconds.value = gameDurationMilliseconds.value
		elapsedTimeMilliseconds.value = 0
	}

	function beginActivePlay() {
		gameState.value = 'playing'
		roundStartTime = performance.now()
		roundEndTime = roundStartTime + gameDurationMilliseconds.value

		timerIntervalId = window.setInterval(() => {
			const now = performance.now()
			elapsedTimeMilliseconds.value = now - roundStartTime

			if(isUnlimited.value) {
				const currentBucketIndex = Math.floor(
					elapsedTimeMilliseconds.value / SPARKLINE_BUCKET_MILLISECONDS
				)
				while(tapBuckets.value.length <= currentBucketIndex) {
					tapBuckets.value.push(0)
				}
			} else {
				const remaining = roundEndTime - now
				if(remaining <= 0) {
					finishRound()
				} else {
					timeLeftMilliseconds.value = remaining
				}
			}
		}, TIMER_TICK_MILLISECONDS)
	}

	function initiateRound() {
		clearTimers()
		score.value = 0
		timeLeftMilliseconds.value = gameDurationMilliseconds.value
		elapsedTimeMilliseconds.value = 0
		isNewRecord.value = false
		tapBuckets.value = createInitialBuckets()

		if(settings.interface.countdownPhase) {
			countdownNumber.value = COUNTDOWN_START_NUMBER
			gameState.value = 'countdown'
			if(settings.feedback.soundEffects) playCountdownBeep(false)

			countdownIntervalId = window.setInterval(() => {
				countdownNumber.value--
				if(countdownNumber.value > 0) {
					if(settings.feedback.soundEffects) playCountdownBeep(false)
				} else {
					if(countdownIntervalId !== null) {
						clearInterval(countdownIntervalId)
						countdownIntervalId = null
					}
					if(settings.feedback.soundEffects) playCountdownBeep(true)
					beginActivePlay()
				}
			}, COUNTDOWN_STEP_MILLISECONDS)
		} else {
			beginActivePlay()
		}
	}

	function registerTap(clientX?: number, clientY?: number) {
		if(gameState.value !== 'playing') return
		score.value++

		const elapsed = Math.max(0, performance.now() - roundStartTime)
		const bucketIndex = Math.floor(elapsed / SPARKLINE_BUCKET_MILLISECONDS)

		if(isUnlimited.value) {
			while(tapBuckets.value.length <= bucketIndex) {
				tapBuckets.value.push(0)
			}
			tapBuckets.value[bucketIndex]++
		} else {
			const clampedIndex = Math.min(tapBuckets.value.length - 1, bucketIndex)
			tapBuckets.value[clampedIndex]++
		}

		if(settings.feedback.soundEffects) playTapPop(score.value)

		if(settings.feedback.haptics && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
			navigator.vibrate(HAPTIC_PULSE_MILLISECONDS)
		}

		callbacks.onTapBurst(clientX, clientY)
	}

	function finishRound() {
		if(gameState.value !== 'playing') return
		elapsedTimeMilliseconds.value = Math.max(100, performance.now() - roundStartTime)
		clearTimers()
		timeLeftMilliseconds.value = 0
		gameState.value = 'finished'

		if(score.value > highScore.value && !isSuspectedBot.value) {
			highScore.value = score.value
			isNewRecord.value = true
			localStorage.setItem(storageKey.value, String(highScore.value))

			if(settings.feedback.soundEffects) playRecordFanfare()
			callbacks.onRecordBurst()
		}
	}

	onUnmounted(() => {
		clearTimers()
	})

	return {
		gameState,
		score,
		highScore,
		countdownNumber,
		isNewRecord,
		challengeTarget,
		tapBuckets,
		isUnlimited,
		actualRoundSeconds,
		formattedTime,
		timerProgress,
		isSuspectedBot,
		deliveryRank,
		initiateRound,
		registerTap,
		finishRound,
		cancelActiveRound,
	}
}
