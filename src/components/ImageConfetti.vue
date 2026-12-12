<script setup lang="ts">
import {ref, watch, onMounted, onUnmounted} from 'vue'

interface Props {
	images: string[]
	count?: number
	size?: number
	maxParticles?: number
	launchSpeed?: number
	upwardLift?: number
	gravity?: number
	drag?: number
	fadeRate?: number
}

const props = withDefaults(defineProps<Props>(), {
	count: 5,
	size: 84,
	maxParticles: 200,
	launchSpeed: 7.5,
	upwardLift: 2.5,
	gravity: 0.16,
	drag: 0.985,
	fadeRate: 0.008,
})

interface Particle {
	x: number
	y: number
	vx: number
	vy: number
	rotation: number
	vRotation: number
	scale: number
	alpha: number
	img: HTMLImageElement
}

const canvasRef = ref<HTMLCanvasElement | null>(null)
const loadedImages: HTMLImageElement[] = []
const particles: Particle[] = []
let animationFrameId: number | null = null

function preloadImages() {
	loadedImages.length = 0
	props.images.forEach((src) => {
		const img = new Image()
		img.src = src
		img.onload = () => {
			loadedImages.push(img)
		}
	})
}

function resizeCanvas() {
	const canvas = canvasRef.value
	if(!canvas) return
	const dpr = window.devicePixelRatio || 1
	canvas.width = window.innerWidth * dpr
	canvas.height = window.innerHeight * dpr
	const ctx = canvas.getContext('2d')
	if(ctx) {
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
	}
}

function burst(originX: number, originY: number, customCount?: number) {
	if(loadedImages.length === 0) return
	const spawnCount = customCount ?? props.count

	for(let i = 0; i < spawnCount; i++) {
		// Recycle the oldest particle if cap is active
		if(props.maxParticles > 0 && particles.length >= props.maxParticles) {
			particles.shift()
		}

		const img = loadedImages[Math.floor(Math.random() * loadedImages.length)]
		const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4
		const speed = 6 + Math.random() * 10

		particles.push({
			x: originX,
			y: originY,
			vx: Math.cos(angle) * speed,
			vy: Math.sin(angle) * speed - 2,
			rotation: Math.random() * Math.PI * 2,
			vRotation: (Math.random() - 0.5) * 0.25,
			scale: 0.7 + Math.random() * 0.6,
			alpha: 1,
			img,
		})
	}

	if(animationFrameId === null) {
		loop()
	}
}

function loop() {
	const canvas = canvasRef.value
	const ctx = canvas?.getContext('2d')
	if(!canvas || !ctx) return

	const width = window.innerWidth
	const height = window.innerHeight
	ctx.clearRect(0, 0, width, height)

	for(let i = particles.length - 1; i >= 0; i--) {
		const p = particles[i]

		p.vy += 0.5
		p.vx *= 1
		p.x += p.vx
		p.y += p.vy
		p.rotation += p.vRotation
		p.alpha -= 0.015

		if(p.alpha <= 0 || p.y > height + props.size) {
			particles.splice(i, 1)
			continue
		}

		ctx.save()
		ctx.globalAlpha = Math.max(0, p.alpha)
		ctx.translate(p.x, p.y)
		ctx.rotate(p.rotation)
		const drawSize = props.size * p.scale
		ctx.drawImage(p.img, -drawSize / 2, -drawSize / 2, drawSize, drawSize)
		ctx.restore()
	}

	if(particles.length > 0) {
		animationFrameId = requestAnimationFrame(loop)
	} else {
		animationFrameId = null
	}
}

watch(() => props.images, preloadImages, {deep: true})

onMounted(() => {
	preloadImages()
	resizeCanvas()
	window.addEventListener('resize', resizeCanvas)
})

onUnmounted(() => {
	window.removeEventListener('resize', resizeCanvas)
	if(animationFrameId !== null) {
		cancelAnimationFrame(animationFrameId)
	}
})

defineExpose({burst})
</script>

<template>
	<canvas ref="canvasRef" class="confetti-canvas"></canvas>
</template>

<style scoped>
.confetti-canvas {
	position: fixed;
	inset: 0;
	width: 100%;
	height: 100%;
	pointer-events: none;
	z-index: 50;
}
</style>

