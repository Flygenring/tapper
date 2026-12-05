<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

interface Props {
  images: string[]
  count?: number
  size?: number
}

const props = withDefaults(defineProps<Props>(), {
  count: 8,
  size: 32,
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
  props.images.forEach((src) => {
    const img = new Image()
    img.src = src
    img.onload = () => {
      loadedImages.push(img)
    }
  })
}

function resizeCanvas() {
  if (!canvasRef.value) return
  canvasRef.value.width = window.innerWidth
  canvasRef.value.height = window.innerHeight
}

function burst(originX: number, originY: number) {
  if (loadedImages.length === 0) return

  for (let i = 0; i < props.count; i++) {
    const img = loadedImages[Math.floor(Math.random() * loadedImages.length)]
    // Shoot upward in a wide fan (-150deg to -30deg) or full 360 burst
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

  if (animationFrameId === null) {
    loop()
  }
}

function loop() {
  const canvas = canvasRef.value
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return

  ctx.clearRect(0, 0, canvas.width, canvas.height)

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]

    // Physics
    p.vy += 0.45 // gravity
    p.vx *= 0.98 // air resistance
    p.x += p.vx
    p.y += p.vy
    p.rotation += p.vRotation
    p.alpha -= 0.015

    if (p.alpha <= 0 || p.y > canvas.height + props.size) {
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

  if (particles.length > 0) {
    animationFrameId = requestAnimationFrame(loop)
  } else {
    animationFrameId = null
  }
}

onMounted(() => {
  preloadImages()
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCanvas)
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId)
  }
})

defineExpose({ burst })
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
