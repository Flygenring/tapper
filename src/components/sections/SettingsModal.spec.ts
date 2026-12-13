import {afterEach, beforeEach, describe, expect, it} from 'vitest'
import {mount} from '@vue/test-utils'
import SettingsModal from './SettingsModal.vue'
import {useGameSettings} from '../../composables/useGameSettings'
import {CONFETTI_FEEL_PROFILES} from '../../constants/physics'

describe('SettingsModal', () => {
	beforeEach(() => {
		localStorage.clear()
		const {resetSettings} = useGameSettings()
		resetSettings()
	})

	afterEach(() => {
		document.body.innerHTML = ''
	})

	it('does not render modal content when isOpen is false', () => {
		const wrapper = mount(SettingsModal, {
			props: {isOpen: false},
		})

		expect(document.body.querySelector('[role="dialog"]')).toBeNull()
		wrapper.unmount()
	})

	it('updates round duration, applies Confetti Feel profiles, and resets defaults', async () => {
		const {settings} = useGameSettings()
		const wrapper = mount(SettingsModal, {
			props: {isOpen: true},
		})

		const radioButtons = Array.from(document.body.querySelectorAll<HTMLButtonElement>('button[role="radio"]'))

		const unlimitedButton = radioButtons.find((button) => button.textContent === 'Unlimited')
		expect(unlimitedButton).toBeDefined()
		unlimitedButton!.click()
		await wrapper.vm.$nextTick()
		expect(settings.gameplay.playtime).toBe(-1)

		const bouncyButton = radioButtons.find((button) => button.textContent === 'Bouncy')
		expect(bouncyButton).toBeDefined()
		bouncyButton!.click()
		await wrapper.vm.$nextTick()
		const bouncyProfile = CONFETTI_FEEL_PROFILES.find((profile) => profile.id === 'bouncy')
		expect(settings.physics).toEqual(bouncyProfile?.physics)
		expect(bouncyButton!.getAttribute('aria-checked')).toBe('true')

		document.body.querySelector<HTMLButtonElement>('.btn-reset')!.click()
		await wrapper.vm.$nextTick()
		expect(settings.gameplay.playtime).toBe(5)
		expect(settings.physics.speed).toBe(5)

		document.body.querySelector<HTMLElement>('.modal-backdrop')!.click()
		await wrapper.vm.$nextTick()
		expect(wrapper.emitted('close')).toHaveLength(1)

		wrapper.unmount()
	})

	it('leaves all Confetti Feel pills unchecked when bespoke physics numbers are active', () => {
		const {settings} = useGameSettings()
		settings.physics.speed = 9

		const wrapper = mount(SettingsModal, {
			props: {isOpen: true},
		})

		const feelLabels = new Set(CONFETTI_FEEL_PROFILES.map((profile) => profile.label))
		const feelButtons = Array.from(document.body.querySelectorAll<HTMLButtonElement>('button[role="radio"]'))
			.filter((button) => feelLabels.has(button.textContent || ''))

		expect(feelButtons).toHaveLength(CONFETTI_FEEL_PROFILES.length)
		expect(feelButtons.every((button) => button.getAttribute('aria-checked') === 'false')).toBe(true)

		wrapper.unmount()
	})
})
