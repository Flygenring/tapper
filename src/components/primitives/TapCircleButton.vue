<script lang="ts" setup>
import {ref} from 'vue'

defineProps<{
	label: string
	isPressed: boolean
}>()

const emit = defineEmits<{
	pointerDown: [event: PointerEvent]
	pointerUp: [event: PointerEvent]
}>()

const buttonRef = ref<HTMLButtonElement | null>(null)

function getCenterCoordinates(): {x: number; y: number} | null {
	if(!buttonRef.value) return null
	const rectangle = buttonRef.value.getBoundingClientRect()
	return {
		x: rectangle.left + rectangle.width / 2,
		y: rectangle.top + rectangle.height / 2,
	}
}

function containsTarget(target: EventTarget | null): boolean {
	return Boolean(buttonRef.value && target && buttonRef.value.contains(target as Node))
}

defineExpose({
	getCenterCoordinates,
	containsTarget,
})
</script>

<template>
	<button
		ref="buttonRef"
		:class="{ 'is-pressed': isPressed }"
		class="tap-circle-button"
		type="button"
		@pointercancel="emit('pointerUp', $event)"
		@pointerleave="emit('pointerUp', $event)"
		@pointerup="emit('pointerUp', $event)"
		@contextmenu.prevent
		@pointerdown.prevent="emit('pointerDown', $event)"
	>
		{{ label }}
	</button>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.tap-circle-button {
	cursor: pointer;
	-webkit-tap-highlight-color: transparent;
	touch-action: none;
	user-select: none;
	-webkit-user-select: none;
	-webkit-touch-callout: none;
	color: var(--btn-text-color, var(--accent-color, #009de0));
	background: var(--btn-bg-color, rgb(255, 255, 255));
	border: 2px solid rgba(255, 255, 255, 0.14);
	border-radius: 50%;
	width: 210px;
	height: 210px;
	font-size: 36px;
	font-weight: 700;
	box-shadow: rgba(0, 0, 0, 0.2) 0 8px 32px;
	transition: transform 80ms, opacity 80ms;
	position: relative;
	z-index: 10;
}

.tap-circle-button.is-pressed {
	opacity: 0.92;
	transform: scale(0.94);
}

@media (min-width: 480px) {
	.tap-circle-button {
		width: 246px;
		height: 246px;
	}
}
</style>
