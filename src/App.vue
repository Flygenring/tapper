<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import ImageConfetti from './components/ImageConfetti.vue'

type GameState = 'start' | 'playing' | 'finished'

const GAME_DURATION_MS = 5000
const STORAGE_KEY = 'tapper-high-score'

// Replace or add your own local assets (e.g., '/burger.png', '/bag.png')
// Inline SVG data URIs are included below so it works out of the box
const CONFETTI_IMAGES = [
  'data:image/svg+xml;utf8,<svg xmlns="http://w3.org" viewBox="0 0 64 64"><text y="52" font-size="52">🍔</text></svg>',
  'data:image/svg+xml;utf8,<svg xmlns="http://w3.org" viewBox="0 0 64 64"><text y="52" font-size="52">🍕</text></svg>',
  'data:image/svg+xml;utf8,<svg xmlns="http://w3.org" viewBox="0 0 64 64"><text y="52" font-size="52">🛵</text></svg>',
  'data:image/svg+xml;utf8,<svg xmlns="http://w3.org" viewBox="0 0 64 64"><text y="52" font-size="52">🛍️</text></svg>',
]

const gameState = ref<GameState>('start')
const score = ref<number>(0)
const highScore = ref<number>(Number(localStorage.getItem(STORAGE_KEY)) || 0)
const timeLeftMs = ref<number>(GAME_DURATION_MS)
const isNewRecord = ref<boolean>(false)

const confettiRef = ref<InstanceType<typeof ImageConfetti> | null>(null)
const tapButtonRef = ref<HTMLButtonElement | null>(null)

let timerInterval: number | null = null
let endTime = 0

const formattedTime = computed(() => {
  return (Math.max(0, timeLeftMs.value) / 1000).toFixed(1)
})

function startGame() {
  score.value = 0
  timeLeftMs.value = GAME_DURATION_MS
  isNewRecord.value = false
  gameState.value = 'playing'
  endTime = performance.now() + GAME_DURATION_MS

  timerInterval = window.setInterval(() => {
    const remaining = endTime - performance.now()
    if (remaining <= 0) {
      finishGame()
    } else {
      timeLeftMs.value = remaining
    }
  }, 50)
}

function handleTap(event: PointerEvent) {
  if (gameState.value !== 'playing') return
  score.value++

  // Originate from the centre of the button
  if (tapButtonRef.value) {
    const rect = tapButtonRef.value.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    confettiRef.value?.burst(centerX, centerY)
  } else {
    confettiRef.value?.burst(event.clientX, event.clientY)
  }
}

function finishGame() {
  if (timerInterval !== null) {
    clearInterval(timerInterval)
    timerInterval = null
  }
  timeLeftMs.value = 0
  gameState.value = 'finished'

  if (score.value > highScore.value) {
    highScore.value = score.value
    isNewRecord.value = true
    localStorage.setItem(STORAGE_KEY, String(highScore.value))
  }
}

onUnmounted(() => {
  if (timerInterval !== null) {
    clearInterval(timerInterval)
  }
})
</script>

<template>
  <div class="app">
    <ImageConfetti ref="confettiRef" :images="CONFETTI_IMAGES" :count="6" :size="36" />

    <header>
      <div class="high-score">Best: {{ highScore }}</div>
    </header>

    <main>
      <!-- Start Screen -->
      <div v-if="gameState === 'start'" class="screen">
        <p class="tagline">How many times can you tap in 5 seconds?</p>
        <p class="tagline">Play the tapping game without having to overpay for dinner!</p>
        <button class="btn btn-start" @click="startGame">Start</button>
      </div>

      <!-- Active Game Screen -->
      <div v-else-if="gameState === 'playing'" class="screen">
        <div class="timer">{{ formattedTime }}</div>
        <div class="current-count">{{ score }}</div>
        <button
          ref="tapButtonRef"
          class="btn btn-tap"
          @pointerdown.prevent="handleTap"
        >
          TAP!
        </button>
      </div>

      <!-- Results Screen -->
      <div v-else class="screen">
        <div v-if="isNewRecord" class="badge">New Record!</div>
        <div class="result-count">{{ score }}</div>
        <p class="result-label">taps in 5 seconds</p>
        <div v-if="!isNewRecord" class="try-again-spacer"></div>
        <button class="btn btn-start" @click="startGame">Try Again</button>
      </div>
    </main>
  </div>
</template>

<style scoped>
.app {
  color: rgb(255, 255, 255);
  user-select: none;
  background: rgb(0, 157, 224);
  flex-direction: column;
  min-height: 100svh;
  display: flex;
}

header {
  justify-content: center;
  align-items: center;
  padding: 20px 24px;
  display: flex;
}

.high-score {
  background: rgba(0, 0, 0, 0.15);
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 14px;
  font-weight: 600;
}

main {
  flex: 1 1 0;
  justify-content: center;
  align-items: center;
  padding: 24px;
  display: flex;
}

.screen {
  flex-direction: column;
  align-items: center;
  gap: 32px;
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
  font-size: 96px;
  font-weight: 800;
  line-height: 1;
}

.try-again-spacer {
  height: 120px;
}

.result-label {
  opacity: 0.85;
  margin: -16px 0 0;
  font-size: 18px;
}

.badge {
  color: rgb(0, 157, 224);
  text-transform: uppercase;
  letter-spacing: 1px;
  background: rgb(255, 255, 255);
  border-radius: 999px;
  padding: 6px 16px;
  font-size: 14px;
  font-weight: 700;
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
  color: rgb(0, 157, 224);
  background: rgb(255, 255, 255);
  border-radius: 999px;
  padding: 18px 48px;
  font-size: 18px;
}

.btn-tap {
  touch-action: none;
  color: rgb(0, 157, 224);
  background: rgb(255, 255, 255);
  border-radius: 50%;
  width: 200px;
  height: 200px;
  font-size: 36px;
  box-shadow: rgba(0, 0, 0, 0.2) 0 8px 32px;
}

@media (min-width: 480px) {
  .btn-tap {
    width: 240px;
    height: 240px;
  }
}
</style>

