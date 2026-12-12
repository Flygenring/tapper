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

	it('renders safely when given zero or one tap bucket without NaN coordinates', () => {
		const emptyWrapper = mount(TpsSparkline, {
			props: {
				buckets: new Array<number>(),
				playtime: 0,
				totalScore: 0,
			},
		})

		expect(emptyWrapper.text()).toContain('0.0 taps/s')
		const emptyPoints = emptyWrapper.find('polyline').attributes('points') || ''
		expect(emptyPoints).not.toContain('NaN')
		expect(emptyPoints.split(' ')).toHaveLength(2)

		const singleWrapper = mount(TpsSparkline, {
			props: {
				buckets: [4],
				playtime: 0.5,
				totalScore: 4,
			},
		})

		expect(singleWrapper.text()).toContain('8.0 taps/s')
		expect(singleWrapper.find('polyline').attributes('points')?.split(' ')).toHaveLength(2)
	})

	it('slices to a 30-second rolling window when isLive is enabled for long sessions', () => {
		// 80 buckets = 40 seconds of 500ms intervals
		const buckets = Array.from({length: 80}, (_, index) => (index < 20 ? 10 : 2))

		const liveWrapper = mount(TpsSparkline, {
			props: {
				buckets,
				playtime: 40,
				totalScore: 320,
				isLive: true,
			},
		})

		// Rolling 30-second window caps plotted points at 60 and shifts axis labels to 10.0s..40.0s
		const points = liveWrapper.find('polyline').attributes('points')?.split(' ')
		expect(points).toHaveLength(60)
		expect(liveWrapper.text()).toContain('10.0s')
		expect(liveWrapper.text()).toContain('25.0s')
		expect(liveWrapper.text()).toContain('40.0s')
		// Early 10-tap buckets fell off the 30s window, so live peak reflects recent 2-tap buckets (4.0 taps/s)
		expect(liveWrapper.text()).toContain('4.0 taps/s')
	})
})
