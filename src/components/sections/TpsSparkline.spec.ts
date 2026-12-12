import {describe, expect, it} from 'vitest'
import {mount} from '@vue/test-utils'
import TpsSparkline from './TpsSparkline.vue'

describe('TpsSparkline', () => {
	it('calculates average speed, peak 500ms burst speed, and axis labels accurately', () => {
		const wrapper = mount(TpsSparkline, {
			props: {
				buckets: [2, 5, 3, 2],
				playtime: 2,
				totalScore: 12,
			},
		})

		const text = wrapper.text()
		expect(text).toContain('6.0 taps/s')
		expect(text).toContain('10.0 taps/s')
		expect(text).toContain('0.0s')
		expect(text).toContain('1.0s')
		expect(text).toContain('2.0s')

		const polyline = wrapper.find('polyline')
		expect(polyline.exists()).toBe(true)
		expect(polyline.attributes('points')?.split(' ')).toHaveLength(4)
	})

	it('renders safely when given zero or one tap bucket', () => {
		const wrapper = mount(TpsSparkline, {
			props: {
				buckets: [],
				playtime: 0,
				totalScore: 0,
			},
		})

		expect(wrapper.text()).toContain('0.0 taps/s')
		const points = wrapper.find('polyline').attributes('points')?.split(' ')
		expect(points).toHaveLength(2)
	})
})
