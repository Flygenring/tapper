<script lang="ts" setup>
defineProps<{
	isChecked: boolean
	title: string
	description: string
}>()

const emit = defineEmits<{
	toggle: [checked: boolean]
}>()
</script>

<template>
	<label class="setting-row">
		<div class="setting-info">
			<span class="setting-title">{{ title }}</span>
			<span class="setting-description">{{ description }}</span>
		</div>
		<input
			:checked="isChecked"
			class="toggle-input"
			type="checkbox"
			@change="emit('toggle', ($event.target as HTMLInputElement).checked)"
		/>
		<span aria-hidden="true" class="toggle-track">
			<span class="toggle-thumb"></span>
		</span>
	</label>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.setting-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	cursor: pointer;
	user-select: none;
}

.setting-info {
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.setting-title {
	font-size: 14px;
	font-weight: 700;
	color: #18181b;
}

.setting-description {
	font-size: 12px;
	color: #71717a;
	line-height: 1.3;
}

.toggle-input {
	position: absolute;
	opacity: 0;
	width: 0;
	height: 0;
}

.toggle-track {
	flex-shrink: 0;
	width: 44px;
	height: 26px;
	background: #d4d4d8;
	border-radius: 999px;
	padding: 3px;
	transition: background 180ms ease;
	display: flex;
	align-items: center;
}

.toggle-thumb {
	width: 20px;
	height: 20px;
	background: #ffffff;
	border-radius: 50%;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
	transition: transform 180ms ease;
}

.toggle-input:checked + .toggle-track {
	background: var(--accent-color, rgb(0, 157, 224));
}

.toggle-input:checked + .toggle-track .toggle-thumb {
	transform: translateX(18px);
}
</style>
