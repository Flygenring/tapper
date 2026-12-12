export function useSoundEffects() {
	let audioContext: AudioContext | null = null
	let needsRebuild = false

	function createContext(): AudioContext | null {
		if(typeof window === 'undefined') return null
		const AudioContextConstructor =
			window.AudioContext ||
			(window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext

		if(!AudioContextConstructor) return null

		const context = new AudioContextConstructor()
		context.onstatechange = () => {
			if((context.state as string) === 'interrupted' || context.state === 'closed') {
				needsRebuild = true
			}
		}
		return context
	}

	if(typeof document !== 'undefined') {
		document.addEventListener('visibilitychange', () => {
			if(document.visibilityState === 'visible' && audioContext) {
				if((audioContext.state as string) === 'interrupted') {
					needsRebuild = true
				} else if(audioContext.state === 'suspended') {
					audioContext.resume().catch(() => {
						needsRebuild = true
					})
				}
			}
		})
	}

	function getContext(): AudioContext | null {
		if(typeof window === 'undefined') return null

		if(needsRebuild && audioContext) {
			audioContext.close().catch(() => {})
			audioContext = null
			needsRebuild = false
		}

		if(!audioContext) {
			audioContext = createContext()
		}

		if(audioContext && audioContext.state !== 'running') {
			audioContext.resume().catch(() => {
				needsRebuild = true
			})
		}

		return audioContext
	}

	function playTapPop(comboCount: number) {
		const context = getContext()
		if(!context) return

		const now = context.currentTime
		const oscillator = context.createOscillator()
		const gainNode = context.createGain()

		const clampedCount = Math.min(comboCount, 100)
		const baseFrequency = 260 + clampedCount * 5.5

		oscillator.type = 'sine'
		oscillator.frequency.setValueAtTime(baseFrequency, now)
		oscillator.frequency.exponentialRampToValueAtTime(baseFrequency * 1.45, now + 0.055)

		gainNode.gain.setValueAtTime(0.14, now)
		gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.06)

		oscillator.connect(gainNode)
		gainNode.connect(context.destination)

		oscillator.start(now)
		oscillator.stop(now + 0.065)
	}

	function playCountdownBeep(isGo: boolean) {
		const context = getContext()
		if(!context) return

		const now = context.currentTime
		const oscillator = context.createOscillator()
		const gainNode = context.createGain()

		oscillator.type = 'triangle'
		oscillator.frequency.setValueAtTime(isGo ? 880 : 440, now)

		gainNode.gain.setValueAtTime(0.18, now)
		gainNode.gain.exponentialRampToValueAtTime(0.001, now + (isGo ? 0.25 : 0.12))

		oscillator.connect(gainNode)
		gainNode.connect(context.destination)

		oscillator.start(now)
		oscillator.stop(now + (isGo ? 0.26 : 0.13))
	}

	function playRecordFanfare() {
		const context = getContext()
		if(!context) return

		const notes = [523.25, 659.25, 783.99, 1046.5]
		notes.forEach((frequency, index) => {
			const now = context.currentTime + index * 0.08
			const oscillator = context.createOscillator()
			const gainNode = context.createGain()

			oscillator.type = 'triangle'
			oscillator.frequency.setValueAtTime(frequency, now)

			gainNode.gain.setValueAtTime(0.15, now)
			gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.25)

			oscillator.connect(gainNode)
			gainNode.connect(context.destination)

			oscillator.start(now)
			oscillator.stop(now + 0.26)
		})
	}

	return {
		playTapPop,
		playCountdownBeep,
		playRecordFanfare,
	}
}
