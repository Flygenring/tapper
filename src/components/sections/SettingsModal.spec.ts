import {beforeEach, describe, expect, it} from 'vitest'
import {mount} from '@vue/test-utils'
import SettingsModal from './SettingsModal.vue'
import {useGameSettings} from '../../composables/useGameSettings'

describe('SettingsModal', () => {
	beforeEach(() => {
		localStorage.clear()
		const {resetSettings} = useGameSettings()
		resetSettings()
	})

	it('does not render modal content when isOpen is false', () => {
		const wrapper = mount(SettingsModal, {
			props: {isOpen: false},
			global: {stubs: {Teleport: true}},
		})

		expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
	})

	it('updates round duration, toggles settings, and resets defaults', async () => {
		const {settings} = useGameSettings()
		const wrapper = mount(SettingsModal, {
			props: {isOpen: true},
			global: {stubs: {Teleport: true}},
		})

		const unlimitedButton = wrapper
			.findAll('button[role="radio"]')
			.find((button) => button.text() === 'Unlimited')
		await unlimitedButton?.trigger('click')
		expect(settings.gameplay.playtime).toBe(-1)

		await wrapper.find('.btn-reset').trigger('click')
		expect(settings.gameplay.playtime).toBe(5)

		await wrapper.find('.modal-backdrop').trigger('click')
		expect(wrapper.emitted('close')).toHaveLength(1)
	})
})
