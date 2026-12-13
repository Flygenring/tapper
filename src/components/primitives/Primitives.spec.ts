import {describe, expect, it} from 'vitest'
import {mount} from '@vue/test-utils'
import {PROGRESS_RING_RADIUS} from '../../constants/physics'
import PillSwitcher from './PillSwitcher.vue'
import ProgressRing from './ProgressRing.vue'
import ToggleSwitch from './ToggleSwitch.vue'

describe('Primitive controls', () => {
	const circumference = 2 * Math.PI * PROGRESS_RING_RADIUS

	it('clamps ProgressRing dashoffset cleanly between 0 and 1', () => {
		const fullWrapper = mount(ProgressRing, {props: {progress: 1.5}})
		const fullOffset = Number(fullWrapper.find('.progress-ring-foreground').attributes('stroke-dashoffset'))
		expect(fullOffset).toBeCloseTo(0, 3)

		const emptyWrapper = mount(ProgressRing, {props: {progress: -0.4}})
		const emptyOffset = Number(emptyWrapper.find('.progress-ring-foreground').attributes('stroke-dashoffset'))
		expect(emptyOffset).toBeCloseTo(circumference, 3)
	})

	it('renders PillSwitcher options and emits selected value on click', async () => {
		const wrapper = mount(PillSwitcher, {
			props: {
				selectedValue: 5,
				title: 'Duration',
				description: 'Pick duration',
				options: [
					{value: 5, label: '5s'},
					{value: -1, label: 'Unlimited'}
				],
			},
		})

		const buttons = wrapper.findAll('button[role="radio"]')
		expect(buttons).toHaveLength(2)
		expect(buttons[0].attributes('aria-checked')).toBe('true')
		expect(buttons[1].attributes('aria-checked')).toBe('false')

		await buttons[1].trigger('click')
		expect(wrapper.emitted('selectOption')?.[0]).toEqual(Array.of(-1))
	})

	it('renders ToggleSwitch state and emits boolean updates on change', async () => {
		const wrapper = mount(ToggleSwitch, {
			props: {
				isChecked: true,
				title: 'Haptics',
				description: 'Vibration feedback',
			},
		})

		const checkbox = wrapper.find('input[type="checkbox"]')
		expect((checkbox.element as HTMLInputElement).checked).toBe(true)

		await checkbox.setValue(false)
		expect(wrapper.emitted('toggle')?.[0]).toEqual(Array.of(false))
	})
})
