import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {mount} from '@vue/test-utils'
import App from './App.vue'
import {useGameSettings} from './composables/useGameSettings'

describe('App integration', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		localStorage.clear()
		const {resetSettings, settings} = useGameSettings()
		resetSettings()
		settings.interface.countdownPhase = false
		settings.feedback.soundEffects = false
		settings.feedback.haptics = false
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it('counts distinct multi-touch pointers once each and ignores duplicate pointerIds', async() => {
		const wrapper = mount(App)
		await wrapper.find('.btn-start').trigger('click')

		const tapButton = wrapper.find('.tap-circle-button')

		// First finger presses down
		await tapButton.trigger('pointerdown', {pointerId: 1, clientX: 100, clientY: 100})
		// Duplicate pointerdown with same pointerId must be ignored
		await tapButton.trigger('pointerdown', {pointerId: 1, clientX: 100, clientY: 100})
		// Second finger presses down simultaneously -> must register
		await tapButton.trigger('pointerdown', {pointerId: 2, clientX: 140, clientY: 120})

		expect(wrapper.find('.current-count').text()).toBe('2')

		// Releasing pointer 1 allows pointer 1 to tap again
		await tapButton.trigger('pointerup', {pointerId: 1})
		await tapButton.trigger('pointerdown', {pointerId: 1, clientX: 100, clientY: 100})
		expect(wrapper.find('.current-count').text()).toBe('3')

		wrapper.unmount()
	})

	it('respects screenWideTap setting when tapping outside the circle button', async() => {
		const {settings} = useGameSettings()
		settings.interface.screenWideTap = false

		const wrapper = mount(App)
		await wrapper.find('.btn-start').trigger('click')

		await wrapper.find('main').trigger('pointerdown', {pointerId: 1, clientX: 10, clientY: 10})
		expect(wrapper.find('.current-count').text()).toBe('0')

		settings.interface.screenWideTap = true
		await wrapper.find('main').trigger('pointerdown', {pointerId: 2, clientX: 10, clientY: 10})
		expect(wrapper.find('.current-count').text()).toBe('1')

		wrapper.unmount()
	})

	it('hides the challenge share button on results when challengeShare is false', async() => {
		const {settings} = useGameSettings()
		settings.interface.challengeShare = false
		settings.gameplay.playtime = 5

		const wrapper = mount(App)
		await wrapper.find('.btn-start').trigger('click')
		vi.advanceTimersByTime(5100)
		await wrapper.vm.$nextTick()

		expect(wrapper.find('.btn-share').exists()).toBe(false)

		settings.interface.challengeShare = true
		await wrapper.vm.$nextTick()
		expect(wrapper.find('.btn-share').exists()).toBe(true)

		wrapper.unmount()
	})

	it('displays the live sparkline during unlimited play and finishes manually', async() => {
		const {settings} = useGameSettings()
		settings.gameplay.playtime = -1
		settings.interface.tpsBreakdown = true

		const wrapper = mount(App)
		await wrapper.find('.btn-start').trigger('click')

		expect(wrapper.find('.tps-card').exists()).toBe(true)
		await wrapper.find('.tap-circle-button').trigger('pointerdown', {pointerId: 1})
		expect(wrapper.find('.current-count').text()).toBe('1')

		await wrapper.find('.btn-finish').trigger('click')
		expect(wrapper.find('.result-count').text()).toBe('1')

		wrapper.unmount()
	})

	it('applies custom dark-mode button CSS variables from the active preset theme', async () => {
		const {activePreset} = useGameSettings()
		const originalTheme = {...activePreset.value.theme}

		activePreset.value.theme = {
			backgroundColor: '#141418',
			accentColor: '#991b1b',
			buttonBackgroundColor: '#7f1d1d',
			buttonTextColor: '#fef2f2',
		}

		const wrapper = mount(App)
		const styleAttribute = wrapper.find('.app').attributes('style') || ''

		expect(styleAttribute).toContain('--bg-color: #141418')
		expect(styleAttribute).toContain('--btn-bg-color: #7f1d1d')
		expect(styleAttribute).toContain('--btn-text-color: #fef2f2')

		activePreset.value.theme = originalTheme
		wrapper.unmount()
	})
})
