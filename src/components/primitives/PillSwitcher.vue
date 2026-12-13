<script lang="ts" setup>
export interface PillOption<ValueType extends number | string> {
	value: ValueType
	label: string
}

defineProps<{
	selectedValue: number | string
	title: string
	description: string
	options: ReadonlyArray<PillOption<number | string>>
}>()

const emit = defineEmits<{
	selectOption: [value: number | string]
}>()
</script>

<template>
	<div class="setting-row">
		<div class="setting-info">
			<span id="pill-switcher-label" class="setting-title">{{ title }}</span>
			<span class="setting-description">{{ description }}</span>
		</div>

		<div aria-labelledby="pill-switcher-label" class="pill-switcher" role="radiogroup">
			<button
				v-for="option in options"
				:key="option.value"
				:aria-checked="selectedValue === option.value"
				:class="{ 'is-active': selectedValue === option.value }"
				class="pill-option"
				role="radio"
				type="button"
				@click="emit('selectOption', option.value)"
			>
				{{ option.label }}
			</button>
		</div>
	</div>
</template>

<!--suppress CssUnresolvedCustomProperty -->
<style scoped>
.setting-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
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

.pill-switcher {
	flex-shrink: 0;
	display: inline-flex;
	background: #f4f4f5;
	padding: 3px;
	border-radius: 999px;
	gap: 2px;
}

.pill-option {
	border: none;
	background: transparent;
	min-width: 34px;
	padding: 5px 8px;
	border-radius: 999px;
	font-size: 12px;
	font-weight: 700;
	color: #71717a;
	cursor: pointer;
	transition: background-color 150ms ease, color 150ms ease, box-shadow 150ms ease;
}

.pill-option:hover:not(.is-active) {
	color: #18181b;
}

.pill-option.is-active {
	background: var(--accent-color, rgb(0, 157, 224));
	color: #ffffff;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.pill-option:focus-visible {
	outline: 2px solid var(--accent-color, rgb(0, 157, 224));
	outline-offset: 2px;
}
</style>
