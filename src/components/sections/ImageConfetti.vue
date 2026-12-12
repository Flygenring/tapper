<script lang="ts" setup>
import {computed, onMounted, onUnmounted, ref, watch} from 'vue'
import {DEFAULT_CONFETTI_CONFIGURATION} from '../../constants/physics'
import {
	preloadImageSources,
	spawnBurstParticles,
	stepAndRenderParticles,
} from '../../engines/confettiPhysics'
import type {ConfettiConfiguration, ConfettiParticle} from '../../types/physics'
import type {PresetConfetti} from '../../types/preset'

const props = defineProps<{
	images: string[]
	maxParticles: number
	presetConfetti?: PresetConfetti
}>()

const canvasRef = ref<HTMLCanvasElement | null>(null)
const particles: ConfettiParticle[] = []
let loadedImages: HTMLImageElement[] = []
let animationFrameId: number | null = null

const configuration = computed<ConfettiConfiguration>(() => ({
	...DEFAULT_CONFETTI_CONFIGURATION,
	...props.presetConfetti,
	maxParticles: props.maxParticles,
}))

function resizeCanvas() {
	const canvas = canvasRef.value
	if(!canvas) return

	const devicePixelRatio = window.devicePixelRatio || 1
	const viewport = window.visualViewport
	const width = viewport ? viewport.width : window.innerWidth
	const height = viewport ? viewport.height : window.innerHeight
	const offsetLeft = viewport ? viewport.offsetLeft : 0
	const offsetTop = viewport ? viewport.offsetTop : 0

	canvas.style.width = `${width}px`
	canvas.style.height = `${height}px`
	canvas.style.transform = `translate(${offsetLeft}px, ${offsetTop}px)`

	canvas.width = Math.round(width * devicePixelRatio)
	canvas.height = Math.round(height * devicePixelRatio)

	const context = canvas.getContext('2d')
	if(context) {
		context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
	}
}

function animationLoop() {
	const canvas = canvasRef.value
	const context = canvas?.getContext('2d')
	if(!canvas || !context) return

	const viewportWidth = window.visualViewport?.width ?? window.innerWidth
	const viewportHeight = window.visualViewport?.height ?? window.innerHeight

	stepAndRenderParticles(context, particles, viewportWidth, viewportHeight, configuration.value)

	if(particles.length > 0) {
		animationFrameId = requestAnimationFrame(animationLoop)
	} else {
		animationFrameId = null
	}
}

function burst(originX: number, originY: number, customCount?: number) {
	const count = customCount ?? configuration.value.count
	spawnBurstParticles(particles, loadedImages, originX, originY, count, configuration.value)

	if(animationFrameId === null && particles.length > 0) {
		animationFrameId = requestAnimationFrame(animationLoop)
	}
}

watch(
	() => props.images,
	async(sources) => {
		loadedImages = await preloadImageSources(sources)
	},
	{immediate: true}
)

onMounted(() => {
	resizeCanvas()
	window.addEventListener('resize', resizeCanvas)
	window.visualViewport?.addEventListener('resize', resizeCanvas)
	window.visualViewport?.addEventListener('scroll', resizeCanvas)
})

onUnmounted(() => {
	window.removeEventListener('resize', resizeCanvas)
	window.visualViewport?.removeEventListener('resize', resizeCanvas)
	window.visualViewport?.removeEventListener('scroll', resizeCanvas)
	if(animationFrameId !== null) {
		cancelAnimationFrame(animationFrameId)
	}
})

defineExpose({burst})
</script>

<template>
	<canvas ref="canvasRef" aria-hidden="true" class="confetti-canvas"></canvas>
</template>

<style scoped>
.confetti-canvas {
	position: fixed;
	top: 0;
	left: 0;
	pointer-events: none;
	z-index: 50;
}
</style>
