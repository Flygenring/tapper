import {
	BASE_TAP_FREQUENCY_HERTZ,
	COUNTDOWN_BEEP_FREQUENCY_HERTZ,
	COUNTDOWN_GAIN_LEVEL,
	COUNTDOWN_GO_FREQUENCY_HERTZ,
	RECORD_FANFARE_GAIN_LEVEL,
	RECORD_FANFARE_NOTES_HERTZ,
	RECORD_FANFARE_STEP_SECONDS,
	TAP_COMBO_CAP,
	TAP_DURATION_SECONDS,
	TAP_FREQUENCY_STEP_HERTZ,
	TAP_GAIN_LEVEL,
	TAP_PITCH_MULTIPLIER,
} from '../constants/audio'

export class SoundEngine {
	private audioContext: AudioContext | null = null
	private needsRebuild = false

	constructor() {
		if(typeof document !== 'undefined') {
			document.addEventListener('visibilitychange', this.handleVisibilityChange)
		}
	}

	private handleVisibilityChange = () => {
		if(document.visibilityState === 'visible' && this.audioContext) {
			if((this.audioContext.state as string) === 'interrupted') {
				this.needsRebuild = true
			} else if(this.audioContext.state === 'suspended') {
				this.audioContext.resume().catch(() => {
					this.needsRebuild = true
				})
			}
		}
	}

	private createContext(): AudioContext | null {
		if(typeof window === 'undefined') return null

		const AudioContextConstructor =
			window.AudioContext ||
			(window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext

		if(!AudioContextConstructor) return null

		const context = new AudioContextConstructor()
		context.onstatechange = () => {
			if((context.state as string) === 'interrupted' || context.state === 'closed') {
				this.needsRebuild = true
			}
		}
		return context
	}

	private getContext(): AudioContext | null {
		if(typeof window === 'undefined') return null

		if(this.needsRebuild && this.audioContext) {
			this.audioContext.close().catch(() => {})
			this.audioContext = null
			this.needsRebuild = false
		}

		if(!this.audioContext) {
			this.audioContext = this.createContext()
		}

		if(this.audioContext && this.audioContext.state !== 'running') {
			this.audioContext.resume().catch(() => {
				this.needsRebuild = true
			})
		}

		return this.audioContext
	}

	playTapPop(comboCount: number): void {
		const context = this.getContext()
		if(!context) return

		const now = context.currentTime
		const oscillator = context.createOscillator()
		const gainNode = context.createGain()

		const clampedCount = Math.min(comboCount, TAP_COMBO_CAP)
		const baseFrequency = BASE_TAP_FREQUENCY_HERTZ + clampedCount * TAP_FREQUENCY_STEP_HERTZ

		oscillator.type = 'sine'
		oscillator.frequency.setValueAtTime(baseFrequency, now)
		oscillator.frequency.exponentialRampToValueAtTime(
			baseFrequency * TAP_PITCH_MULTIPLIER,
			now + 0.055
		)

		gainNode.gain.setValueAtTime(TAP_GAIN_LEVEL, now)
		gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.06)

		oscillator.connect(gainNode)
		gainNode.connect(context.destination)

		oscillator.start(now)
		oscillator.stop(now + TAP_DURATION_SECONDS)
	}

	playCountdownBeep(isGo: boolean): void {
		const context = this.getContext()
		if(!context) return

		const now = context.currentTime
		const oscillator = context.createOscillator()
		const gainNode = context.createGain()

		oscillator.type = 'triangle'
		oscillator.frequency.setValueAtTime(
			isGo ? COUNTDOWN_GO_FREQUENCY_HERTZ : COUNTDOWN_BEEP_FREQUENCY_HERTZ,
			now
		)

		gainNode.gain.setValueAtTime(COUNTDOWN_GAIN_LEVEL, now)
		gainNode.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.25 : 0.12))

		oscillator.connect(gainNode)
		gainNode.connect(context.destination)

		oscillator.start(now)
		oscillator.stop(now + (isGo ? 0.26 : 0.13))
	}

	playRecordFanfare(): void {
		const context = this.getContext()
		if(!context) return

		RECORD_FANFARE_NOTES_HERTZ.forEach((frequency, index) => {
			const now = context.currentTime + index * RECORD_FANFARE_STEP_SECONDS
			const oscillator = context.createOscillator()
			const gainNode = context.createGain()

			oscillator.type = 'triangle'
			oscillator.frequency.setValueAtTime(frequency, now)

			gainNode.gain.setValueAtTime(RECORD_FANFARE_GAIN_LEVEL, now)
			gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.25)

			oscillator.connect(gainNode)
			gainNode.connect(context.destination)

			oscillator.start(now)
			oscillator.stop(now + 0.26)
		})
	}
}
